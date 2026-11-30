from rest_framework import serializers

from apps.facturacion.models import DetalleFactura, Factura
from apps.pagos.models import DetallesPagoTarjeta, MetodoPago, Pago
from apps.pedidos.models import DetallePedido, Envio, Pedido


class CheckoutItemSerializer(serializers.Serializer):
    id_producto = serializers.IntegerField(min_value=1)
    cantidad = serializers.IntegerField(min_value=1)


class CheckoutItemsListSerializer(serializers.ListSerializer):
    child = CheckoutItemSerializer()
    allow_empty = False

    def validate(self, attrs):
        seen_ids = set()
        duplicated_ids = set()

        for item in attrs:
            product_id = item["id_producto"]
            if product_id in seen_ids:
                duplicated_ids.add(product_id)
            seen_ids.add(product_id)

        if duplicated_ids:
            ids_str = ", ".join(str(pid) for pid in sorted(duplicated_ids))
            raise serializers.ValidationError(
                f"No se permiten productos duplicados en el carrito (id_producto repetidos: {ids_str})."
            )

        return attrs


class CheckoutRequestSerializer(serializers.Serializer):
    items = CheckoutItemsListSerializer()
    entrega_domicilio = serializers.BooleanField(default=False)
    id_direccion = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    observaciones_envio = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    id_repartidor = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    id_metodo_pago = serializers.IntegerField(min_value=1)
    id_tarjeta = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    codigo_autorizacion = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    id_sucursal = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    id_vendedor = serializers.IntegerField(min_value=1, required=False, allow_null=True)

    def validate(self, attrs):
        entrega_domicilio = attrs.get("entrega_domicilio", False)
        id_direccion = attrs.get("id_direccion")
        id_metodo_pago = attrs["id_metodo_pago"]
        id_tarjeta = attrs.get("id_tarjeta")

        if entrega_domicilio and not id_direccion:
            raise serializers.ValidationError({
                "id_direccion": "Este campo es obligatorio cuando se selecciona entrega a domicilio."
            })

        metodo_pago = MetodoPago.objects.filter(pk=id_metodo_pago).first()
        if not metodo_pago:
            raise serializers.ValidationError({
                "id_metodo_pago": "El método de pago seleccionado no existe."
            })

        if metodo_pago.pago_con_tarjeta and not id_tarjeta:
            raise serializers.ValidationError({
                "id_tarjeta": "Este campo es obligatorio para el método de pago seleccionado."
            })

        return attrs


class DetalleFacturaResponseSerializer(serializers.ModelSerializer):
    id_producto = serializers.IntegerField(source="id_producto_id", read_only=True)
    id_promocion = serializers.IntegerField(source="id_promocion_id", read_only=True, allow_null=True)

    class Meta:
        model = DetalleFactura
        fields = [
            "id_detalles_factura",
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

    class Meta:
        model = Factura
        fields = [
            "id_factura",
            "id_cliente",
            "id_sucursal",
            "id_vendedor",
            "numero_factura",
            "cai",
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
    nombre_producto = serializers.CharField(source="id_producto.nombre", read_only=True)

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