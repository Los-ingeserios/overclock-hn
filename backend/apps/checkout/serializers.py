from rest_framework import serializers


class CheckoutItemSerializer(serializers.Serializer):
    id_producto = serializers.IntegerField(min_value=1)
    cantidad = serializers.IntegerField(min_value=1)

# Serializer para asegurar que no haya productos duplicados en la lista de items del checkout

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

from apps.pagos.models import MetodoPago

# Serializer para el endpoint de checkout, que valida los datos enviados por el cliente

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
    id_metodo_pago = serializers.IntegerField(min_value=1)
    id_tarjeta = serializers.IntegerField(min_value=1, required=False, allow_null=True)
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

        attrs["_metodo_pago_obj"] = metodo_pago
        return attrs

# Serializer para la respuesta del endpoint de checkout, que devuelve la informacion de la factura, pedido, pago y envio si aplica

class CheckoutFacturaResponseSerializer(serializers.Serializer):
    id_factura = serializers.IntegerField()
    numero_factura = serializers.CharField()
    cai = serializers.CharField(allow_null=True)
    fecha_emision = serializers.DateTimeField()
    subtotal = serializers.DecimalField(max_digits=19, decimal_places=4)
    descuentos = serializers.DecimalField(max_digits=19, decimal_places=4)
    monto_isv = serializers.DecimalField(max_digits=19, decimal_places=4)
    total = serializers.DecimalField(max_digits=19, decimal_places=4)


class CheckoutPedidoDetalleResponseSerializer(serializers.Serializer):
    id_producto = serializers.IntegerField()
    nombre_producto = serializers.CharField(required=False, allow_null=True)
    cantidad = serializers.IntegerField()
    precio_unitario = serializers.DecimalField(max_digits=19, decimal_places=4, required=False)
    subtotal = serializers.DecimalField(max_digits=19, decimal_places=4)


class CheckoutPedidoResponseSerializer(serializers.Serializer):
    id_pedido = serializers.IntegerField()
    estado = serializers.CharField()
    entrega_domicilio = serializers.BooleanField()
    total = serializers.DecimalField(max_digits=19, decimal_places=4)
    detalles = CheckoutPedidoDetalleResponseSerializer(many=True)


class CheckoutPagoResponseSerializer(serializers.Serializer):
    id_pago = serializers.IntegerField()
    codigo_pago = serializers.CharField()
    metodo_pago = serializers.CharField()
    monto_pagado = serializers.DecimalField(max_digits=19, decimal_places=4)
    estado = serializers.CharField()


class CheckoutEnvioResponseSerializer(serializers.Serializer):
    id_envio = serializers.IntegerField()
    numero_guia = serializers.CharField()
    estado = serializers.CharField()
    id_direccion = serializers.IntegerField()


class CheckoutResponseSerializer(serializers.Serializer):
    factura = CheckoutFacturaResponseSerializer()
    pedido = CheckoutPedidoResponseSerializer()
    pago = CheckoutPagoResponseSerializer()
    envio = CheckoutEnvioResponseSerializer(allow_null=True)