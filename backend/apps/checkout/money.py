# apps/checkout/money.py
from decimal import Decimal, ROUND_HALF_UP

DINERO_QUANT = Decimal("0.0001")
TASA_QUANT = Decimal("0.01")
ISV_PORCENTAJE = Decimal("0.15")
CERO = Decimal("0.0000")


def redondear_monto(valor: Decimal) -> Decimal:
    return valor.quantize(DINERO_QUANT, rounding=ROUND_HALF_UP)


def normalizar_tasa(valor: Decimal) -> Decimal:
    tasa = Decimal(valor)
    if tasa <= 0 or tasa >= 100:
        raise ValueError(
            f"El porcentaje de descuento {tasa} debe ser mayor que 0 y menor que 100."
        )

    # Acepta tanto escala porcentual
    if tasa >= 1:
        tasa = tasa / Decimal("100")

    tasa_redondeada = tasa.quantize(TASA_QUANT, rounding=ROUND_HALF_UP)
    if tasa_redondeada <= 0 or tasa_redondeada >= 1:
        raise ValueError(
            f"La tasa de descuento normalizada ({tasa_redondeada}) debe estar entre 0.01 y 0.99."
        )
    return tasa_redondeada