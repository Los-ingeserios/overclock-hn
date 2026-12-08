from datetime import timezone as dt_timezone
from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.pedidos.models import (
    DetallePedido,
    EmpresaRepartidora,
    Envio,
    Pedido,
    Repartidor,
)
from core.validators import validar_telefono

TOLERANCIA_DECIMAL = Decimal("0.0001")


def _to_aware_utc(dt):
    if dt is None:
        return None
    if timezone.is_naive(dt):
        return timezone.make_aware(dt, dt_timezone.utc)
    return dt


# -- SERIALIZERS PARA USO DE ADMINISTRADOR --
class EmpresaRepartidoraSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmpresaRepartidora
        fields = [
            "id_empresa",
            "id_direccion",
            "rtn",
            "nombre",
            "correo",
            "telefono",
            "fecha_registro",
            "estado",
        ]
        read_only_fields = ["id_empresa"]

    def validate_telefono(self, value):
        return validar_telefono(value)

    def validate_fecha_registro(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "La fecha de registro no puede ser posterior a la fecha actual."
            )
        return value


class RepartidorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Repartidor
        fields = [
            "id_repartidor",
            "id_empresa",
            "dni",
            "primer_nombre",
            "segundo_nombre",
            "primer_apellido",
            "segundo_apellido",
            "fecha_nacimiento",
            "telefono",
            "estado",
        ]
        read_only_fields = ["id_repartidor"]

    def validate_telefono(self, value):
        return validar_telefono(value)

    def validate_fecha_nacimiento(self, value):
        hoy = timezone.localdate()
        edad = hoy.year - value.year - (
            (hoy.month, hoy.day) < (value.month, value.day)
        )
        if edad < 18:
            raise serializers.ValidationError(
                "El repartidor debe tener al menos 18 años."
            )
        return value


class DetallePedidoSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallePedido
        fields = [
            "id_producto",
            "id_promocion",
            "precio_venta",
            "cantidad",
            "subtotal",
            "descuento",
            "monto_descuento",
            "subtotal_descuento",
        ]

    def validate(self, attrs):
        instance = self.instance

        subtotal = attrs.get("subtotal", instance.subtotal if instance else None)
        monto_descuento = attrs.get(
            "monto_descuento", instance.monto_descuento if instance else None
        )
        subtotal_descuento = attrs.get(
            "subtotal_descuento", instance.subtotal_descuento if instance else None
        )
        promocion = attrs.get(
            "id_promocion", instance.id_promocion if instance else None
        )

        if (
            subtotal is not None
            and monto_descuento is not None
            and monto_descuento > subtotal
        ):
            raise serializers.ValidationError(
                {
                    "monto_descuento": (
                        "El monto de descuento no puede ser mayor que el subtotal."
                    )
                }
            )

        if (
            subtotal is not None
            and monto_descuento is not None
            and subtotal_descuento is not None
        ):
            subtotal_esperado = subtotal - monto_descuento
            if abs(subtotal_descuento - subtotal_esperado) > TOLERANCIA_DECIMAL:
                raise serializers.ValidationError(
                    {
                        "subtotal_descuento": (
                            "subtotal_descuento debe ser igual a subtotal - monto_descuento."
                        )
                    }
                )

        if promocion is not None and hasattr(promocion, "estado") and not promocion.estado:
            raise serializers.ValidationError(
                {"id_promocion": "La promoción seleccionada no está activa."}
            )

        return attrs


def _validar_fechas_y_estado_pedido(instance, attrs):
    fecha_emision = _to_aware_utc(
        attrs.get("fecha_emision", instance.fecha_emision if instance else None)
    )
    fecha_completacion = _to_aware_utc(
        attrs.get("fecha_completacion", instance.fecha_completacion if instance else None)
    )

    if fecha_emision and fecha_completacion and fecha_completacion < fecha_emision:
        raise serializers.ValidationError(
            {
                "fecha_completacion": (
                    "La fecha de completación no puede ser anterior a la fecha de emisión."
                )
            }
        )

    estado = attrs.get(
        "estado",
        instance.estado if instance else Pedido.EstadoPedido.PENDIENTE,
    )
    if estado == Pedido.EstadoPedido.COMPLETADO and not fecha_completacion:
        raise serializers.ValidationError(
            {
                "fecha_completacion": (
                    "Debe indicar fecha_completacion cuando el pedido está Completado."
                )
            }
        )


# -- SERIALIZER PARA PEDIDOS EN PANEL ADMINISTRATIVO --
class PedidoSerializer(serializers.ModelSerializer):
    detalles_pedidos = DetallePedidoSerializer(many=True, allow_empty=False)

    def create(self, validated_data):
        detalles_pedidos_data = validated_data.pop("detalles_pedidos")

        with transaction.atomic():
            pedido = Pedido.objects.create(**validated_data)
            DetallePedido.objects.bulk_create(
                [DetallePedido(id_pedido=pedido, **dt_data) for dt_data in detalles_pedidos_data]
            )

        return pedido

    class Meta:
        model = Pedido
        fields = [
            "id_pedido",
            "id_factura",
            "fecha_emision",
            "fecha_completacion",
            "importe_exonerado",
            "importe_exento",
            "importe_gravado",
            "descuentos",
            "subtotal",
            "isv",
            "monto_isv",
            "total",
            "entrega_domicilio",
            "estado",
            "detalles_pedidos",
        ]
        read_only_fields = ["id_pedido", "fecha_emision"]

    def validate(self, attrs):
        _validar_fechas_y_estado_pedido(self.instance, attrs)

        subtotal = attrs.get("subtotal", self.instance.subtotal if self.instance else None)
        descuentos = attrs.get(
            "descuentos",
            self.instance.descuentos if self.instance else Decimal("0.0000"),
        )
        if subtotal is not None and descuentos is not None and descuentos > subtotal:
            raise serializers.ValidationError(
                {"descuentos": "El monto de descuentos no puede superar el subtotal."}
            )

        return attrs


class PedidoUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pedido
        fields = [
            "id_pedido",
            "id_factura",
            "fecha_emision",
            "fecha_completacion",
            "entrega_domicilio",
            "estado",
        ]
        read_only_fields = ["id_pedido", "id_factura", "fecha_emision"]

    def validate(self, attrs):
        _validar_fechas_y_estado_pedido(self.instance, attrs)
        return attrs


class EnvioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Envio
        fields = [
            "id_envio",
            "id_pedido",
            "id_repartidor",
            "id_direccion",
            "numero_guia",
            "observaciones",
            "estado",
        ]
        read_only_fields = ["id_envio"]

    def validate(self, attrs):
        instance = self.instance

        pedido = attrs.get("id_pedido", instance.id_pedido if instance else None)
        repartidor = attrs.get(
            "id_repartidor", instance.id_repartidor if instance else None
        )
        numero_guia = attrs.get(
            "numero_guia", instance.numero_guia if instance else None
        )
        estado = attrs.get("estado", instance.estado if instance else None)

        if pedido is not None and not pedido.entrega_domicilio:
            raise serializers.ValidationError(
                {
                    "id_pedido": (
                        "No se puede crear o asociar un envío a un pedido sin entrega a domicilio."
                    )
                }
            )

        if (
            estado == Envio.EstadoEnvio.ENTREGADO
            and pedido is not None
            and pedido.estado != Pedido.EstadoPedido.COMPLETADO
        ):
            raise serializers.ValidationError(
                {
                    "estado": (
                        "El estado del envío no puede ser Entregado mientras el pedido no esté Completado."
                    )
                }
            )

        if repartidor is not None and hasattr(repartidor, "estado") and not repartidor.estado:
            raise serializers.ValidationError(
                {"id_repartidor": "El repartidor seleccionado no está activo."}
            )

        if numero_guia is not None:
            guia_limpia = numero_guia.strip()
            if not guia_limpia:
                raise serializers.ValidationError(
                    {"numero_guia": "El número de guía no puede estar vacío."}
                )
            attrs["numero_guia"] = guia_limpia

        return attrs


class EnvioUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Envio
        fields = [
            "id_envio",
            "id_pedido",
            "id_repartidor",
            "observaciones",
            "estado",
        ]
        read_only_fields = ["id_envio", "id_pedido"]

    def validate(self, attrs):
        instance = self.instance

        repartidor = attrs.get(
            "id_repartidor", instance.id_repartidor if instance else None
        )
        estado = attrs.get("estado", instance.estado if instance else None)
        pedido = attrs.get("id_pedido", instance.id_pedido if instance else None)

        if repartidor is not None and hasattr(repartidor, "estado") and not repartidor.estado:
            raise serializers.ValidationError(
                {"id_repartidor": "El repartidor seleccionado no está activo."}
            )

        if (
            estado == Envio.EstadoEnvio.ENTREGADO
            and pedido is not None
            and pedido.estado != Pedido.EstadoPedido.COMPLETADO
        ):
            raise serializers.ValidationError(
                {
                    "estado": (
                        "El estado del envío no puede ser Entregado mientras el pedido no esté Completado."
                    )
                }
            )
        return attrs


# SERIALIZERS BASICOS SOLO PARA MOSTRAR DATOS
class EnvioHistorialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Envio
        fields = [
            "id_repartidor",
            "id_direccion",
            "numero_guia",
            "observaciones",
            "estado",
        ]
        read_only_fields = fields


class PedidoHistorialSerializer(serializers.ModelSerializer):
    envios = EnvioHistorialSerializer(many=True, read_only=True)

    class Meta:
        model = Pedido
        fields = [
            "id_pedido",
            "id_factura",
            "fecha_emision",
            "fecha_completacion",
            "importe_exonerado",
            "importe_exento",
            "importe_gravado",
            "descuentos",
            "subtotal",
            "isv",
            "monto_isv",
            "total",
            "entrega_domicilio",
            "estado",
            "envios",
        ]
        read_only_fields = fields