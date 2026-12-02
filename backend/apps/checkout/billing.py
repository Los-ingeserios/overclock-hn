import re

from django.conf import settings
from django.utils import timezone

from apps.facturacion.models import ComprobanteFiscal, DetalleFactura, Factura

from .exceptions import ComprobanteFiscalError


def _partir_correlativo(correlativo: str) -> tuple[str, str] | None:
    """'000-001-01-00000008' -> ('000-001-01-', '00000008')"""
    match = re.match(r"^(.*?)(\d+)$", correlativo)
    return (match.group(1), match.group(2)) if match else None


def _siguiente_numero_factura(comprobante: ComprobanteFiscal) -> str | None:

    minimo = _partir_correlativo(comprobante.correlativo_minimo)
    maximo = _partir_correlativo(comprobante.correlativo_maximo)
    if minimo is None or maximo is None or minimo[0] != maximo[0]:
        return None

    prefijo, num_min = minimo
    limite = int(maximo[1])

    ultima = (
        Factura.objects.filter(id_comprobante_fiscal=comprobante)
        .order_by("-numero_factura")
        .values_list("numero_factura", flat=True)
        .first()
    )

    if ultima is None:
        siguiente = int(num_min)
    else:
        partes = _partir_correlativo(ultima)
        if partes is None or partes[0] != prefijo:
            return None
        siguiente = int(partes[1]) + 1

    if siguiente > limite:
        return None

    return f"{prefijo}{siguiente:0{len(num_min)}d}"


def _obtener_cai() -> str:
    cai = getattr(settings, "SAR_CAI_ACTIVO", "")
    if not isinstance(cai, str) or len(cai) != 37:
        raise ComprobanteFiscalError(
            "No hay un CAI válido de 37 caracteres configurado.",
            code="cai_no_configurado",
        )
    return cai


def _tomar_comprobante_con_espacio() -> tuple[ComprobanteFiscal, str]:
    hoy = timezone.localdate()

    # Se bloquean todos los vigentes, siempre en el mismo orden (evita deadlocks).
    comprobantes = list(
        ComprobanteFiscal.objects.select_for_update()
        .filter(fecha_limite__gte=hoy)
        .order_by("fecha_limite", "id_comprobante_fiscal")
    )

    if not comprobantes:
        raise ComprobanteFiscalError(
            "No existe un comprobante fiscal vigente.",
            code="comprobante_fiscal_no_disponible",
        )

    for comprobante in comprobantes:
        numero = _siguiente_numero_factura(comprobante)
        if numero is not None:
            return comprobante, numero

    raise ComprobanteFiscalError(
        "Todos los comprobantes fiscales vigentes agotaron su rango de correlativos.",
        code="comprobante_fiscal_no_disponible",
    )


def emitir_factura_y_detalles(
    cliente,
    sucursal,
    vendedor,
    calculo: dict,
) -> tuple[Factura, list[DetalleFactura]]:
    cai = _obtener_cai()  # falla rápido, antes de bloquear nada
    comprobante, numero_factura = _tomar_comprobante_con_espacio()

    factura = Factura.objects.create(
        id_comprobante_fiscal=comprobante,
        cai=cai,
        id_sucursal=sucursal,
        id_vendedor=vendedor,
        id_cliente=cliente,
        numero_factura=numero_factura,
        importe_exonerado=calculo["importe_exonerado"],
        importe_exento=calculo["importe_exento"],
        importe_gravado=calculo["importe_gravado"],
        descuentos=calculo["descuentos"],
        subtotal=calculo["subtotal"],
        isv=calculo["isv"],
        monto_isv=calculo["monto_isv"],
        total=calculo["total"],
    )

    detalles = DetalleFactura.objects.bulk_create([
        DetalleFactura(
            id_factura=factura,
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

    return factura, detalles