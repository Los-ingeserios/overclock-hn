from rest_framework import serializers

from apps.facturacion.models import DetalleFactura, Factura
from apps.pagos.models import DetallesPagoTarjeta, Pago
from apps.pedidos.models import DetallePedido, Envio, Pedido

MAX_ITEMS_CARRITO = 50

class CheckoutItemSerializer(serializers.Serializer):
    id_producto = serializers.IntegerField(min_value=1)
    cantidad = serializers.IntegerField(min_value=1)


class CheckoutRequestSerializer(serializers.Serializer):
    items = CheckoutItemSerializer(many=True, allow_empty=False, max_length=MAX_ITEMS_CARRITO)
    entrega_domicilio = serializers.BooleanField(default=False)
    id_direccion_envio = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    observaciones_envio = serializers.CharField(
        max_length=500, required=False, allow_blank=True, allow_null=True
    )
    id_metodo_pago = serializers.IntegerField(min_value=1)
    id_tarjeta = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    id_sucursal = serializers.IntegerField(min_value=1, required=False, allow_null=True)

    def validate_items(self, items):
        ids = [item["id_producto"] for item in items]
        duplicados = sorted({pid for pid in ids if ids.count(pid) > 1})
        if duplicados:
            raise serializers.ValidationError(
                "No se permiten productos duplicados en el carrito "
                f"(id_producto repetidos: {', '.join(map(str, duplicados))})."
            )
        return items

class DetalleFacturaResponseSerializer(serializers.ModelSerializer):
    id_producto = serializers.IntegerField(source="id_producto_id", read_only=True)
    id_promocion = serializers.IntegerField(source="id_promocion_id", read_only=True, allow_null=True)

    class Meta:
        model = DetalleFactura
        fields = [
            "id_detalle_factura",
            "id_producto",
            "id_promocion",
            "precio_venta",
            "cantidad",
            "subtotal",
            "descuento",
            "monto_descuento",
            "subtotal_descuento",
        ]


class FacturaResponseSerializer(serializers.ModelSerializer):
    id_cliente = serializers.IntegerField(source="id_cliente_id", read_only=True)
    id_sucursal = serializers.IntegerField(source="id_sucursal_id", read_only=True, allow_null=True)
    id_vendedor = serializers.IntegerField(source="id_vendedor_id", read_only=True, allow_null=True)
    fecha_limite_emision = serializers.DateField(
        source="id_comprobante_fiscal.fecha_limite", read_only=True, allow_null=True
    )

    class Meta:
        model = Factura
        fields = [
            "id_factura",
            "id_cliente",
            "id_sucursal",
            "id_vendedor",
            "numero_factura",
            "cai",
            "fecha_limite_emision",
            "fecha_emision",
            "importe_exonerado",
            "importe_exento",
            "importe_gravado",
            "descuentos",
            "subtotal",
            "isv",
            "monto_isv",
            "total",
        ]


class DetallePedidoResponseSerializer(serializers.ModelSerializer):
    id_producto = serializers.IntegerField(source="id_producto_id", read_only=True)
    id_promocion = serializers.IntegerField(source="id_promocion_id", read_only=True, allow_null=True)
    nombre_producto = serializers.CharField(source="id_producto.modelo", read_only=True)

    class Meta:
        model = DetallePedido
        fields = [
            "id_detalles_pedido",
            "id_producto",
            "nombre_producto",
            "id_promocion",
            "precio_venta",
            "cantidad",
            "subtotal",
            "descuento",
            "monto_descuento",
            "subtotal_descuento",
        ]


class PedidoResponseSerializer(serializers.ModelSerializer):
    id_factura = serializers.IntegerField(source="id_factura_id", read_only=True)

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
        ]


class DetallesPagoTarjetaResponseSerializer(serializers.ModelSerializer):
    id_tarjeta = serializers.IntegerField(source="id_tarjeta_id", read_only=True)
    tipo_tarjeta = serializers.CharField(source="id_tarjeta.tipo_tarjeta", read_only=True)

    class Meta:
        model = DetallesPagoTarjeta
        fields = [
            "id_detalles_pagos_tarjetas",
            "id_tarjeta",
            "tipo_tarjeta",
            "codigo_autorizacion",
        ]


class PagoResponseSerializer(serializers.ModelSerializer):
    id_metodo_pago = serializers.IntegerField(source="id_metodo_pago_id", read_only=True)
    metodo_pago = serializers.CharField(source="id_metodo_pago.nombre", read_only=True)
    id_factura = serializers.IntegerField(source="id_factura_id", read_only=True, allow_null=True)

    class Meta:
        model = Pago
        fields = [
            "id_pago",
            "id_metodo_pago",
            "metodo_pago",
            "id_factura",
            "codigo_pago",
            "fecha_emision",
            "monto_pagado",
            "estado",
        ]


class EnvioResponseSerializer(serializers.ModelSerializer):
    id_pedido = serializers.IntegerField(source="id_pedido_id", read_only=True)
    id_repartidor = serializers.IntegerField(source="id_repartidor_id", read_only=True)
    id_direccion = serializers.IntegerField(source="id_direccion_id", read_only=True)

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


class CheckoutResponseSerializer(serializers.Serializer):
    factura = FacturaResponseSerializer()
    detalles_factura = DetalleFacturaResponseSerializer(many=True)
    pedido = PedidoResponseSerializer()
    detalles_pedido = DetallePedidoResponseSerializer(many=True)
    pago = PagoResponseSerializer()
    detalle_pago_tarjeta = DetallesPagoTarjetaResponseSerializer(allow_null=True)
    envio = EnvioResponseSerializer(allow_null=True)