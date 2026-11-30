from decimal import Decimal, ROUND_HALF_UP

DINERO_QUANT = Decimal("0.0001")
ISV_PORCENTAJE = Decimal("0.15")
CERO = Decimal("0.0000")


def redondear_monto(valor: Decimal) -> Decimal:
    return valor.quantize(DINERO_QUANT, rounding=ROUND_HALF_UP)