# apps/checkout/orders.py
from apps.facturacion.models import Factura
from apps.pedidos.models import DetallePedido, Pedido


def crear_pedido_y_detalles(
    factura: Factura,
    calculo: dict,
    entrega_domicilio: bool,
) -> tuple[Pedido, list[DetallePedido]]:
    pedido = Pedido.objects.create(
        id_factura=factura,
        importe_exonerado=calculo["importe_exonerado"],
        importe_exento=calculo["importe_exento"],
        importe_gravado=calculo["importe_gravado"],
        descuentos=calculo["descuentos"],
        subtotal=calculo["subtotal"],
        isv=calculo["isv"],
        monto_isv=calculo["monto_isv"],
        total=calculo["total"],
        entrega_domicilio=entrega_domicilio,
        estado=Pedido.EstadoPedido.PENDIENTE,
    )

    detalles = DetallePedido.objects.bulk_create([
        DetallePedido(
            id_pedido=pedido,
            id_producto=linea["producto"],
            id_promocion_id=linea["id_promocion"],
            precio_venta=linea["precio_venta"],
            cantidad=linea["cantidad"],
            subtotal=linea["subtotal"],
            descuento=linea["descuento"],
            monto_descuento=linea["monto_descuento"],
            subtotal_descuento=linea["subtotal_descuento"],
        )
        for linea in calculo["lineas"]
    ])

    return pedido, detalles