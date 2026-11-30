from decimal import Decimal, ROUND_HALF_UP
import re
from django.conf import settings
from django.utils import timezone
from rest_framework import serializers

from apps.facturacion.models import ComprobanteFiscal, DetalleFactura, Factura
from apps.gestion_empresarial.models import Sucursal, Vendedor

DOS_DECIMALES = Decimal("0.01")


def _redondear_tasa(valor: Decimal) -> Decimal:
    return valor.quantize(DOS_DECIMALES, rounding=ROUND_HALF_UP)


def _resolver_sucursal_y_vendedor(data: dict) -> tuple[Sucursal | None, Vendedor | None]:
    id_sucursal = data.get("id_sucursal")
    id_vendedor = data.get("id_vendedor")

    sucursal = None
    if id_sucursal is not None:
        sucursal = Sucursal.objects.filter(pk=id_sucursal, estado=True).first()
        if sucursal is None:
            raise serializers.ValidationError({
                "id_sucursal": "La sucursal indicada no existe o no está activa."
            })

    vendedor = None
    if id_vendedor is not None:
        vendedor = Vendedor.objects.filter(pk=id_vendedor, estado=True).first()
        if vendedor is None:
            raise serializers.ValidationError({
                "id_vendedor": "El vendedor indicado no existe o no está activo."
            })

    return sucursal, vendedor


def _siguiente_numero_factura(comprobante: ComprobanteFiscal) -> str:
    ultima_factura = (
        Factura.objects.filter(id_comprobante_fiscal=comprobante)
        .order_by("-id_factura")
        .first()
    )

    if ultima_factura is None:
        siguiente = comprobante.correlativo_minimo
    else:
        actual = ultima_factura.numero_factura
        match = re.search(r"(\d+)$", actual)
        if not match:
            raise serializers.ValidationError({
                "comprobante_fiscal": "No se puede incrementar el correlativo de la última factura."
            })

        correlativo_num = int(match.group(1)) + 1
        ancho = len(match.group(1))
        prefijo = actual[: match.start(1)]
        siguiente = f"{prefijo}{correlativo_num:0{ancho}d}"

    match_actual = re.search(r"(\d+)$", siguiente)
    match_max = re.search(r"(\d+)$", comprobante.correlativo_maximo)

    if (
        match_actual
        and match_max
        and siguiente[: match_actual.start(1)] == comprobante.correlativo_maximo[: match_max.start(1)]
    ):
        if int(match_actual.group(1)) > int(match_max.group(1)):
            raise serializers.ValidationError({
                "comprobante_fiscal": "El correlativo excedió el correlativo máximo autorizado."
            })
    elif siguiente > comprobante.correlativo_maximo:
        raise serializers.ValidationError({
            "comprobante_fiscal": "El correlativo excedió el correlativo máximo autorizado."
        })

    return siguiente


def _obtener_cai_vigente(comprobante: ComprobanteFiscal) -> str:
    cai = getattr(comprobante, "cai", None) or getattr(settings, "SAR_CAI_ACTIVO", "")
    if not isinstance(cai, str) or len(cai) != 37:
        raise serializers.ValidationError({
            "cai": "No hay un CAI válido de 37 caracteres configurado para el comprobante fiscal."
        })
    return cai


def emitir_factura_y_detalles(
    cliente,
    calculo: dict,
    data: dict,
) -> tuple[Factura, list[DetalleFactura]]:
    hoy = timezone.localdate()

    comprobante = (
        ComprobanteFiscal.objects.select_for_update()
        .filter(fecha_limite__gte=hoy)
        .order_by("id_comprobante_fiscal")
        .first()
    )

    if comprobante is None:
        raise serializers.ValidationError({
            "comprobante_fiscal": "No existe un comprobante fiscal vigente."
        })

    if comprobante.correlativo_minimo > comprobante.correlativo_maximo:
        raise serializers.ValidationError({
            "comprobante_fiscal": "El rango de correlativos del comprobante fiscal es inválido."
        })

    sucursal, vendedor = _resolver_sucursal_y_vendedor(data)
    numero_factura = _siguiente_numero_factura(comprobante)
    cai = _obtener_cai_vigente(comprobante)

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
        isv=_redondear_tasa(calculo["isv"]),
        monto_isv=calculo["monto_isv"],
        total=calculo["total"],
    )

    detalles = [
        DetalleFactura.objects.create(
            id_factura=factura,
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

    return factura, detalles