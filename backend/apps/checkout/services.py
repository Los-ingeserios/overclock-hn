from django.db import transaction

from .billing import emitir_factura_y_detalles
from .inventory import bloquear_y_validar_productos, descontar_stock_productos
from .orders import crear_pedido_y_detalles
from .payments import registrar_pago
from .pricing import calcular_totales_y_promociones
from .shipping import registrar_envio_si_aplica
from .validators import validar_checkout


class CheckoutService:
    @staticmethod
    def ejecutar(user, data: dict) -> dict:
        with transaction.atomic():
            ctx = validar_checkout(user, data)

            productos = bloquear_y_validar_productos(data["items"])
            calculo = calcular_totales_y_promociones(productos)

            factura, detalles_factura = emitir_factura_y_detalles(
                cliente=ctx.cliente,
                sucursal=ctx.sucursal,
                vendedor=ctx.vendedor,
                calculo=calculo,
            )

            descontar_stock_productos(productos)

            pedido, detalles_pedido = crear_pedido_y_detalles(
                factura=factura,
                calculo=calculo,
                entrega_domicilio=data["entrega_domicilio"],
            )

            pago, detalle_pago_tarjeta = registrar_pago(
                factura=factura,
                metodo_pago=ctx.metodo_pago,
                tarjeta=ctx.tarjeta,
            )

            envio = registrar_envio_si_aplica(
                pedido=pedido,
                direccion_cliente=ctx.direccion_cliente,
                entrega_domicilio=data["entrega_domicilio"],
                observaciones=data.get("observaciones_envio"),
            )

        return {
            "factura": factura,
            "detalles_factura": detalles_factura,
            "pedido": pedido,
            "detalles_pedido": detalles_pedido,
            "pago": pago,
            "detalle_pago_tarjeta": detalle_pago_tarjeta,
            "envio": envio,
        }