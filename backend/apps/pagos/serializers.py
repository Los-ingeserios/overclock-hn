from rest_framework import serializers
from django.utils import timezone

from apps.pagos.models import Tarjeta, MetodoPago, Pago, DetallesPagoTarjeta

class TarjetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tarjeta
        fields = ["id_tarjeta", "id_cliente", "nombre_titular", "numero_tarjeta", "fecha_vencimiento", "cvv", "tipo_tarjeta"]
        read_only_fields = ["id_tarjeta"]

    def validate_fecha_vencimiento(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "La tarjeta se encuentra vencida"
            )
        return value

    def validate(self, attrs):
        instance = self.instance

        cliente = attrs.get(
            "id_cliente",
            instance.id_cliente if instance else None
        )

        nombre_titular = attrs.get(
            "nombre_titular",
            instance.nombre_titular if instance else None
        )

        if cliente and (cliente.primer_nombre not in nombre_titular or cliente.primer_apellido not in nombre_titular):
            raise serializers.ValidationError(
                {"error": "El nombre del cliente no corresponde con el nombre del titular"}
            )
        return attrs

class MetodosPagoSerializer(serializers.ModelSerializer):  
    class Meta:
        model = MetodoPago
        fields = ["id_metodo_pago", "nombre", "descripcion", "condicion_pago", "numero_referencia", "pago_con_tarjeta"]

class PagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pago
        fields = ["id_pago", "id_metodo_pago", "codigo_pago", "fecha_emision", "monto_pagado", "estado"]
        read_only_fields = ["fecha_emision"]

class DetallesPagosTarjetasSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallesPagoTarjeta
        fields = ["id_detalles_pagos_tarjetas", "id_pago", "id_tarjeta", "codigo_autorizacion"]