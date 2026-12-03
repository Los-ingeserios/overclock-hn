from decimal import Decimal

from django.db import transaction
from django.db.models import F
from rest_framework import serializers

from apps.compras.models import Compra, DetallesCompra
from apps.inventario.models import Producto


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
            "precio_compra", instance.precio_compra if instance else None
        )
        subtotal = attrs.get("subtotal", instance.subtotal if instance else None)

        if subtotal is not None and subtotal <= Decimal("0"):
            raise serializers.ValidationError(
                {"subtotal": "El subtotal debe ser mayor que cero."}
            )

        if (
            subtotal is not None
            and precio_compra is not None
            and precio_compra > subtotal
        ):
            raise serializers.ValidationError(
                {"subtotal": "El precio de compra no puede ser mayor que el subtotal."}
            )

        return attrs


class CompraSerializer(serializers.ModelSerializer):
    detalles_compras = DetalleCompraSerializer(many=True, allow_empty=False)

    def create(self, validated_data):
        detalles_compras_data = validated_data.pop("detalles_compras")

        with transaction.atomic():
            compra = Compra.objects.create(**validated_data)

            for dc_data in detalles_compras_data:
                DetallesCompra.objects.create(id_compra=compra, **dc_data)
                Producto.objects.filter(pk=dc_data["id_producto"].pk).update(
                    stock=F("stock") + dc_data["cantidad"]
                )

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

        subtotal = attrs.get("subtotal", instance.subtotal if instance else None)
        monto_isv = attrs.get("monto_isv", instance.monto_isv if instance else None)
        total = attrs.get("total", instance.total if instance else None)

        if subtotal is not None and subtotal <= Decimal("0"):
            raise serializers.ValidationError(
                {"subtotal": "El subtotal debe ser mayor que cero."}
            )

        if monto_isv is not None and monto_isv < Decimal("0"):
            raise serializers.ValidationError(
                {"monto_isv": "El monto de ISV no puede ser negativo."}
            )

        if subtotal is not None and monto_isv is not None and monto_isv > subtotal:
            raise serializers.ValidationError(
                {"monto_isv": "El monto de ISV no puede ser mayor que el subtotal."}
            )

        if total is not None and (
            (subtotal is not None and subtotal > total)
            or (monto_isv is not None and monto_isv > total)
        ):
            raise serializers.ValidationError(
                {"total": "El subtotal y el monto de ISV no pueden superar al total."}
            )

        return attrs