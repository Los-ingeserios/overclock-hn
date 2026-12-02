# apps/checkout/money.py
from decimal import Decimal, ROUND_HALF_UP

DINERO_QUANT = Decimal("0.0001")
TASA_QUANT = Decimal("0.01")
ISV_PORCENTAJE = Decimal("0.15")
CERO = Decimal("0.0000")


def redondear_monto(valor: Decimal) -> Decimal:
    return valor.quantize(DINERO_QUANT, rounding=ROUND_HALF_UP)


def porcentaje_a_tasa(porcentaje: Decimal) -> Decimal:
    porcentaje = Decimal(porcentaje)
    if porcentaje <= 0 or porcentaje >= 100:
        raise ValueError(f"El porcentaje de descuento {porcentaje} debe ser mayor que 0 y menor que 100.")

    tasa = porcentaje / Decimal("100")
    tasa_redondeada = tasa.quantize(TASA_QUANT, rounding=ROUND_HALF_UP)
    if tasa_redondeada != tasa:
        raise ValueError(
            f"El porcentaje de descuento {porcentaje} no es representable con 2 decimales en la tasa."
        )
    return tasa_redondeada