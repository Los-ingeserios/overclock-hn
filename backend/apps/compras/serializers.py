from django.db import transaction
from rest_framework import serializers
from apps.compras.models import Compra, DetallesCompra

# -- SERIALIZERS USADOS PARA LA ADMINISTRACION --
class DetalleCompraSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallesCompra
        fields = [
            "id_producto",
            "cantidad",
            "precio_compra",
            "subtotal",
        ]

    def validate(self, attrs):
        instance = self.instance

        precio_compra = attrs.get(
            "precio_compra",
            instance.precio_compra if instance else None
        )

        subtotal = attrs.get(
            "subtotal",
            instance.subtotal if instance else None
        )

        if subtotal and precio_compra > subtotal:
            raise serializers.ValidationError(
                {"subtotal": "El precio de compra no puede ser mayor que el subtotal"}
            )
        
        return attrs

class CompraSerializer(serializers.ModelSerializer):
    detalles_compras = DetalleCompraSerializer(many=True)

    def create(self, validated_data):
        detalles_compras_data = validated_data.pop('detalles_compras')

        with transaction.atomic():
            compra = Compra.objects.create(**validated_data)

            for dc_data in detalles_compras_data:
                DetallesCompra.objects.create(id_compra=compra, **dc_data)

                producto = dc_data['id_producto']
                producto.stock += dc_data['cantidad']
                producto.save()

        return compra

    class Meta:
        model = Compra
        fields = [
            "id_compra",
            "id_proveedor",
            "numero_compra",
            "fecha_compra",
            "subtotal",
            "isv",
            "monto_isv",
            "total",
            "detalles_compras",
        ]
        read_only_fields = ["id_compra", "fecha_compra"]

    def validate(self, attrs):
        instance = self.instance

        subtotal = attrs.get(
            "subtotal",
            instance.subtotal if instance else None
        )

        monto_isv = attrs.get(
            "monto_isv",
            instance.monto_isv if instance else None
        )

        if monto_isv and monto_isv > subtotal:
            raise serializers.ValidationError(
                {"monto_isv": "El monto_isv no puede ser mayor que el subtotal ni un valor negativo"}
            )

        total = attrs.get(
            "total",
            instance.total if instance else None
        )

        if total and (subtotal > total or monto_isv > total):
            raise serializers.ValidationError(
                {"total": "El subtotal, monto_isv no pueden superar al total"}
            )

        return attrs
