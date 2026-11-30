from decimal import Decimal, ROUND_HALF_UP

from apps.facturacion.models import Factura
from apps.pedidos.models import DetallePedido, Pedido

DOS_DECIMALES = Decimal("0.01")


def _redondear_tasa(valor: Decimal) -> Decimal:
    return valor.quantize(DOS_DECIMALES, rounding=ROUND_HALF_UP)


def crear_pedido_y_detalles(
    factura: Factura,
    calculo: dict,
    data: dict,
) -> tuple[Pedido, list[DetallePedido]]:
    entrega_domicilio = bool(data.get("entrega_domicilio", False))

    pedido = Pedido.objects.create(
        id_factura=factura,
        importe_exonerado=calculo["importe_exonerado"],
        importe_exento=calculo["importe_exento"],
        importe_gravado=calculo["importe_gravado"],
        descuentos=calculo["descuentos"],
        subtotal=calculo["subtotal"],
        isv=_redondear_tasa(calculo["isv"]),
        monto_isv=calculo["monto_isv"],
        total=calculo["total"],
        entrega_domicilio=entrega_domicilio,
        estado=Pedido.EstadoPedido.PENDIENTE,
    )

    detalles_pedido = [
        DetallePedido.objects.create(
            id_pedido=pedido,
            id_producto=linea["producto"],
            id_promocion_id=linea["id_promocion"],
            precio_venta=linea["precio_venta"],
            cantidad=linea["cantidad"],
            subtotal=linea["subtotal"],
            descuento=_redondear_tasa(linea["descuento"]),
            monto_descuento=linea["monto_descuento"],
            subtotal_descuento=linea["subtotal_descuento"],
        )
        for linea in calculo["lineas"]
    ]

    return pedido, detalles_pedido