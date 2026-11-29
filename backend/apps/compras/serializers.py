from rest_framework import serializers

from apps.compras.models import Compra, DetallesCompra

class CompraSerializer(serializers.ModelSerializer):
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
        ]
        read_only_fields = ["id_compra", "fecha_compra"]

    def validate(self, attrs):
        instance = self.instance

        subtotal = attrs.get(
            "subtotal",
            instance.subtotal if instance else None
        )

        if subtotal and subtotal < 0:
            raise serializers.ValidationError(
                {"subtotal": "El subtotal no puede ser negativo"}
            )

        monto_isv = attrs.get(
            "monto_isv",
            instance.monto_isv if instance else None
        )

        if monto_isv and (monto_isv > subtotal or monto_isv < 0):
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

        if total and total < 0:
            raise serializers.ValidationError(
                {"total": "El total no puede ser negativo"}
            )

        return attrs

class DetalleCompraSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetallesCompra
        fields = [
            "id_detalles_compras",
            "id_compra",
            "id_producto",
            "cantidad",
            "precio_compra",
            "subtotal",
        ]
        read_only_fields = ["id_detalles_compras"]

    def validate(self, attrs):
        instance = self.instance

        cantidad = attrs.get(
            "cantidad",
            instance.cantidad if instance else None
        )

        if cantidad and cantidad < 0:
            raise serializers.ValidationError(
                {"cantidad": "La cantidad no puede ser negativa"}
            )

        precio_compra = attrs.get(
            "precio_compra",
            instance.precio_compra if instance else None
        )

        if precio_compra and precio_compra < 0:
            raise serializers.ValidationError(
                {"precio_compra": "El precio de compra no puede ser negativo"}
            )

        subtotal = attrs.get(
            "subtotal",
            instance.subtotal if instance else None
        )

        if subtotal and precio_compra > subtotal:
            raise serializers.ValidationError(
                {"subtotal": "El precio de compra no puede ser mayor que el subtotal"}
            )

        if subtotal and subtotal < 0:
            raise serializers.ValidationError(
                {"subtotal": "El subtotal no puede ser negativo"}
            )

        return attrs
