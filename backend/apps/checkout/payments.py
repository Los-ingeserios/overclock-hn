# apps/checkout/payments.py
import secrets
from dataclasses import dataclass
from decimal import Decimal

from apps.facturacion.models import Factura
from apps.pagos.models import DetallesPagoTarjeta, MetodoPago, Pago, Tarjeta

from .exceptions import CheckoutError


@dataclass(frozen=True)
class ResultadoCobro:
    aprobado: bool
    codigo_autorizacion: str | None = None


def _generar_codigo(prefijo: str, longitud_total: int) -> str:
    cuerpo = secrets.token_hex(longitud_total).upper()
    return f"{prefijo}{cuerpo}"[:longitud_total]


def _calcular_monto_a_pagar(factura: Factura, metodo_pago: MetodoPago) -> Decimal:
    return factura.total


def _estado_inicial(metodo_pago: MetodoPago) -> str:
    return Pago.COMPLETADO if metodo_pago.pago_con_tarjeta else Pago.PENDIENTE


def _procesar_cobro_tarjeta(tarjeta: Tarjeta, monto: Decimal) -> ResultadoCobro:
    return ResultadoCobro(
        aprobado=True,
        codigo_autorizacion=_generar_codigo("AUT-", 20),
    )


def registrar_pago(
    factura: Factura,
    metodo_pago: MetodoPago,
    tarjeta: Tarjeta | None,
) -> tuple[Pago, DetallesPagoTarjeta | None]:
    monto = _calcular_monto_a_pagar(factura, metodo_pago)

    cobro: ResultadoCobro | None = None
    if metodo_pago.pago_con_tarjeta:
        if tarjeta is None:
            raise CheckoutError(
                "Se requiere una tarjeta válida para procesar este pago.",
                field="id_tarjeta",
                code="tarjeta_requerida",
            )
        cobro = _procesar_cobro_tarjeta(tarjeta, monto)
        if not cobro.aprobado:
            raise CheckoutError(
                "El pago con tarjeta fue rechazado.",
                field="id_tarjeta",
                code="pago_rechazado",
            )

    pago = Pago.objects.create(
        id_factura=factura,
        id_metodo_pago=metodo_pago,
        codigo_pago=_generar_codigo("PAG-", 20),
        monto_pagado=monto,
        estado=_estado_inicial(metodo_pago),
    )

    detalle_tarjeta = None
    if cobro is not None:
        detalle_tarjeta = DetallesPagoTarjeta.objects.create(
            id_pago=pago,
            id_tarjeta=tarjeta,
            codigo_autorizacion=cobro.codigo_autorizacion,
        )

    return pago, detalle_tarjeta