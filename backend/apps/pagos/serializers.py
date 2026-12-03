from django.utils import timezone
from rest_framework import serializers

from apps.pagos.models import (
    DetallesPagoTarjeta,
    MetodoPago,
    Pago,
    Tarjeta,
)

class TarjetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarjeta
        fields = [
            "id_tarjeta",
            "id_cliente",
            "nombre_titular",
            "numero_tarjeta",
            "fecha_vencimiento",
            "cvv",
            "tipo_tarjeta",
        ]
        read_only_fields = ["id_tarjeta", "id_cliente"]
        # Proteget cvv
        extra_kwargs = {
            "cvv": {"write_only": True},
        }

    def validate_numero_tarjeta(self, value):
        digits = "".join(ch for ch in value if ch.isdigit())
        if not (13 <= len(digits) <= 19):
            raise serializers.ValidationError(
                "El número de tarjeta debe contener entre 13 y 19 dígitos."
            )
        return digits

    def validate_cvv(self, value):
        clean = value.strip()
        if not clean.isdigit() or len(clean) not in (3, 4):
            raise serializers.ValidationError(
                "El CVV debe contener 3 o 4 dígitos numéricos."
            )
        return clean

    def validate_fecha_vencimiento(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("La tarjeta se encuentra vencida.")
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        cliente = getattr(self.instance, "id_cliente", None)
        if cliente is None and request and request.user.is_authenticated:
            cliente = getattr(request.user, "cliente", None)

        nombre_titular = (
            attrs.get("nombre_titular")
            or getattr(self.instance, "nombre_titular", "")
            or ""
        ).lower()

        if cliente and nombre_titular:
            if (
                cliente.primer_nombre.lower() not in nombre_titular
                or cliente.primer_apellido.lower() not in nombre_titular
            ):
                raise serializers.ValidationError(
                    {
                        "nombre_titular": (
                            "El nombre del titular debe incluir el primer nombre "
                            "y primer apellido del cliente."
                        )
                    }
                )
        return attrs

class MetodosPagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = MetodoPago
        fields = [
            "id_metodo_pago",
            "nombre",
            "descripcion",
            "condicion_pago",
            "numero_referencia",
            "pago_con_tarjeta",
        ]
        read_only_fields = ["id_metodo_pago"]

class DetallesPagosTarjetasSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallesPagoTarjeta
        fields = [
            "id_tarjeta",
            "codigo_autorizacion",
        ]

class PagoSerializer(serializers.ModelSerializer):
    detalles_pagos_tarjetas = DetallesPagosTarjetasSerializer(many=True, read_only=True)

    class Meta:
        model = Pago
        fields = [
            "id_pago",
            "id_factura",
            "id_metodo_pago",
            "codigo_pago",
            "fecha_emision",
            "monto_pagado",
            "estado",
            "detalles_pagos_tarjetas",
        ]
        read_only_fields = fields