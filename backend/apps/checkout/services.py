from django.db import transaction

from .billing import emitir_factura_y_detalles
from .inventory import descontar_stock_productos, obtener_y_bloquear_productos
from .orders import crear_pedido_y_detalles
from .payments import registrar_pago
from .pricing import calcular_totales_checkout
from .shipping import registrar_envio_si_aplica
from .validators import resolver_cliente_y_direccion


class CheckoutService:
    @staticmethod
    def ejecutar(data: dict) -> dict:
        with transaction.atomic():
            cliente, direccion_cliente = resolver_cliente_y_direccion(data)

            productos_bloqueados = obtener_y_bloquear_productos(data["items"])
            calculo = calcular_totales_checkout(productos_bloqueados, data["items"])

            factura, detalles_factura = emitir_factura_y_detalles(
                cliente=cliente,
                calculo=calculo,
                data=data,
            )

            productos_actualizados = descontar_stock_productos(productos_bloqueados)

            pedido, detalles_pedido = crear_pedido_y_detalles(
                factura=factura,
                calculo=calculo,
                data=data,
            )

            pago, detalle_pago_tarjeta = registrar_pago(
                cliente=cliente,
                factura=factura,
                data=data,
            )

            envio = registrar_envio_si_aplica(
                pedido=pedido,
                direccion_cliente=direccion_cliente,
                data=data,
            )

        return {
            "cliente": cliente,
            "direccion_cliente": direccion_cliente,
            "calculo": calculo,
            "factura": factura,
            "detalles_factura": detalles_factura,
            "productos_actualizados": productos_actualizados,
            "pedido": pedido,
            "detalles_pedido": detalles_pedido,
            "pago": pago,
            "detalle_pago_tarjeta": detalle_pago_tarjeta,
            "envio": envio,
        }