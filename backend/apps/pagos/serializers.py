from rest_framework import serializers
from django.utils import timezone
from django.db import transaction

from apps.pagos.models import (
    Tarjeta, 
    MetodoPago, 
    Pago, 
    DetallesPagoTarjeta
)

# -- ADMINISTRADORES Y CLIENTES --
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
            "tipo_tarjeta"
        ]
        # El campo id_cliente lo obtiene del usuario autenticado
        read_only_fields = ["id_tarjeta", "id_cliente"]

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
        fields = [
            "id_metodo_pago",
            "nombre", 
            "descripcion", 
            "condicion_pago", 
            "numero_referencia", 
            "pago_con_tarjeta"
        ]
        read_only_fields = ["id_metodo_pago"]

# -- SOLO ADMINISTRADORES, INSERTA DESDE PAGOS --
class DetallesPagosTarjetasSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallesPagoTarjeta
        fields = [
            "id_tarjeta", 
            "codigo_autorizacion"
        ]

# Este serializer esta destinado a visualizar los pagos generados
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
