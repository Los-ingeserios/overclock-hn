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
    if tasa <= 0 or tasa >= 1:
        raise ValueError(
            f"La tasa de descuento {tasa} debe ser mayor que 0 y menor que 1 (0.15 = 15%)."
        )

    tasa_redondeada = tasa.quantize(TASA_QUANT, rounding=ROUND_HALF_UP)
    if tasa_redondeada != tasa:
        raise ValueError(f"La tasa de descuento {tasa} no es representable con 2 decimales.")
    return tasa_redondeada