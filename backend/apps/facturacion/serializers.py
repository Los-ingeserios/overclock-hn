from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.facturacion.models import (
    ComprobanteFiscal,
    DetalleFactura,
    Factura,
)


def _join_non_empty(*parts) -> str:
    return " ".join(str(p).strip() for p in parts if p and str(p).strip())


# -- SERIALIZERS USADOS PARA LA ADMINISTRACION --
class ComprobanteFiscalSerializer(serializers.ModelSerializer):
    class Meta:
        model = ComprobanteFiscal
        fields = [
            "id_comprobante_fiscal",
            "correlativo_minimo",
            "correlativo_maximo",
            "fecha_limite",
        ]
        read_only_fields = ["id_comprobante_fiscal"]

    def validate_fecha_limite(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "La fecha límite del comprobante fiscal no puede estar vencida."
            )
        return value

    def validate(self, attrs):
        minimo = attrs.get(
            "correlativo_minimo",
            self.instance.correlativo_minimo if self.instance else None,
        )
        maximo = attrs.get(
            "correlativo_maximo",
            self.instance.correlativo_maximo if self.instance else None,
        )
        if minimo and maximo and minimo > maximo:
            raise serializers.ValidationError(
                "El correlativo mínimo no puede ser mayor que el correlativo máximo."
            )
        return attrs


class DetalleFacturaSerializer(serializers.ModelSerializer):
    producto_modelo = serializers.SerializerMethodField(read_only=True)
    producto_sku = serializers.SerializerMethodField(read_only=True)
    promocion_nombre = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = DetalleFactura
        fields = [
            "id_detalle_factura",
            "id_producto",
            "producto_sku",
            "producto_modelo",
            "id_promocion",
            "promocion_nombre",
            "precio_venta",
            "cantidad",
            "subtotal",
            "descuento",
            "monto_descuento",
            "subtotal_descuento",
        ]
        read_only_fields = [
            "id_detalle_factura",
            "producto_sku",
            "producto_modelo",
            "promocion_nombre",
        ]

    def get_producto_modelo(self, obj):
        return getattr(obj.id_producto, "modelo", None)

    def get_producto_sku(self, obj):
        return getattr(obj.id_producto, "codigo_sku", None)

    def get_promocion_nombre(self, obj):
        if not obj.id_promocion:
            return None
        return getattr(obj.id_promocion, "nombre", None) or getattr(
            obj.id_promocion, "descripcion", None
        )

    def validate(self, attrs):
        subtotal = attrs.get(
            "subtotal",
            self.instance.subtotal if self.instance else None,
        )
        monto_descuento = attrs.get(
            "monto_descuento",
            self.instance.monto_descuento if self.instance else None,
        )
        subtotal_descuento = attrs.get(
            "subtotal_descuento",
            self.instance.subtotal_descuento if self.instance else None,
        )

        if subtotal is not None and monto_descuento is not None and monto_descuento > subtotal:
            raise serializers.ValidationError(
                {"monto_descuento": "El monto de descuento no puede superar el subtotal."}
            )

        if subtotal_descuento is not None and subtotal_descuento < 0:
            raise serializers.ValidationError(
                {"subtotal_descuento": "El subtotal con descuento no puede ser negativo."}
            )

        return attrs


class FacturaSerializer(serializers.ModelSerializer):
    detalles_facturas = DetalleFacturaSerializer(many=True, allow_empty=False)
    comprobante_fiscal_info = serializers.SerializerMethodField(read_only=True)
    sucursal_info = serializers.SerializerMethodField(read_only=True)
    vendedor_info = serializers.SerializerMethodField(read_only=True)
    cliente_info = serializers.SerializerMethodField(read_only=True)

    estado_factura = serializers.SerializerMethodField(read_only=True) 
    def get_estado_factura(self, obj):
        pedido = obj.pedidos.first()
        if pedido and pedido.estado == "Cancelado":
           return "Anulada" 
        return "Emitida"

    def get_comprobante_fiscal_info(self, obj):
        comp = obj.id_comprobante_fiscal
        if not comp:
            return None
        return {
            "id_comprobante_fiscal": comp.id_comprobante_fiscal,
            "correlativo_minimo": comp.correlativo_minimo,
            "correlativo_maximo": comp.correlativo_maximo,
            "fecha_limite": comp.fecha_limite,
        }

    def get_sucursal_info(self, obj):
        suc = obj.id_sucursal
        if not suc:
            return None
        direccion_obj = getattr(suc, "id_direccion", None)
        ciudad_obj = getattr(direccion_obj, "id_ciudad", None) if direccion_obj else None
        direccion_texto = _join_non_empty(
            getattr(direccion_obj, "calle", None),
            getattr(ciudad_obj, "nombre", None),
        )
        return {
            "id_sucursal": suc.id_sucursal,
            "rtn": getattr(suc, "rtn", None),
            "telefono": getattr(suc, "telefono", None),
            "correo": getattr(suc, "correo", None),
            "direccion": direccion_texto or None,
        }

    def get_vendedor_info(self, obj):
        vend = obj.id_vendedor
        if not vend:
            return None
        nombre_completo = _join_non_empty(
            getattr(vend, "primer_nombre", None),
            getattr(vend, "segundo_nombre", None),
            getattr(vend, "primer_apellido", None),
            getattr(vend, "segundo_apellido", None),
        )
        return {
            "id_vendedor": vend.id_vendedor,
            "nombre_completo": nombre_completo or f"Vendedor #{vend.id_vendedor}",
            "correo": getattr(vend, "correo", None),
        }

    def get_cliente_info(self, obj):
        cli = obj.id_cliente
        if not cli:
            return None
        nombre_completo = _join_non_empty(
            getattr(cli, "primer_nombre", None),
            getattr(cli, "segundo_nombre", None),
            getattr(cli, "primer_apellido", None),
            getattr(cli, "segundo_apellido", None),
        )
        return {
            "id_cliente": cli.id_cliente,
            "nombre_completo": nombre_completo or f"Cliente #{cli.id_cliente}",
            "razon_social": getattr(cli, "razon_social", None),
            "dni": getattr(cli, "dni", None),
            "rtn": getattr(cli, "rtn", None),
            "telefono": getattr(cli, "telefono", None),
            "correo": getattr(cli, "correo", None),
        }

    def create(self, validated_data):
        detalles_facturas_data = validated_data.pop("detalles_facturas")

        with transaction.atomic():
            factura = Factura.objects.create(**validated_data)

            for dtd in detalles_facturas_data:
                DetalleFactura.objects.create(id_factura=factura, **dtd)

            return factura

    class Meta:
        model = Factura
        fields = [
            "id_factura",
            "id_comprobante_fiscal",
            "comprobante_fiscal_info",
            "cai",
            "id_sucursal",
            "sucursal_info",
            "id_vendedor",
            "vendedor_info",
            "id_cliente",
            "cliente_info",
            "numero_factura",
            "fecha_emision",
            "importe_exonerado",
            "importe_exento",
            "importe_gravado",
            "descuentos",
            "subtotal",
            "isv",
            "monto_isv",
            "total",
            "detalles_facturas",
            "estado_factura",
        ]
        read_only_fields = [
            "id_factura",
            "fecha_emision",
            "comprobante_fiscal_info",
            "sucursal_info",
            "vendedor_info",
            "cliente_info",
        ]

    def validate_cai(self, value):
        if len(value) != 37:
            raise serializers.ValidationError(
                "El CAI debe tener exactamente 37 caracteres."
            )
        return value

    def validate(self, attrs):
        comprobante = attrs.get(
            "id_comprobante_fiscal",
            self.instance.id_comprobante_fiscal if self.instance else None,
        )
        if comprobante and comprobante.fecha_limite < timezone.localdate():
            raise serializers.ValidationError(
                {"id_comprobante_fiscal": "El comprobante fiscal asociado está vencido."}
            )
        return attrs