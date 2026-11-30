from decimal import Decimal
from django.db.models import Q
from django.utils import timezone

from apps.inventario.models import Producto, PromocionProducto
from .money import CERO, ISV_PORCENTAJE, redondear_monto


def calcular_totales_y_promociones(
    productos_validados: dict[int, tuple[Producto, int]],
) -> dict:
    hoy = timezone.localdate()
    ids_productos = list(productos_validados.keys())

    promociones_prod = (
        PromocionProducto.objects.select_related("id_promocion")
        .filter(
            id_producto__in=ids_productos,
            id_promocion__estado=True,
            id_promocion__fecha_inicio__lte=hoy,
        )
        .filter(
            Q(id_promocion__fecha_vencimiento__isnull=True)
            | Q(id_promocion__fecha_vencimiento__gte=hoy)
        )
    )

    mejor_promo_por_producto = {}
    for pp in promociones_prod:
        promo = pp.id_promocion
        if promo is None or pp.rol_producto == PromocionProducto.BENEFICIO:
            continue

        _, cantidad_en_carrito = productos_validados.get(pp.id_producto_id, (None, 0))
        if cantidad_en_carrito < promo.cantidad_requerida:
            continue

        actual = mejor_promo_por_producto.get(pp.id_producto_id)
        if actual is None or promo.porcentaje_descuento > actual.porcentaje_descuento:
            mejor_promo_por_producto[pp.id_producto_id] = promo

    lineas = []
    subtotal_general = CERO
    descuentos_general = CERO
    importe_gravado_general = CERO

    for pid, (producto, cantidad) in productos_validados.items():
        precio_venta = redondear_monto(Decimal(producto.precio_venta))
        cantidad_dec = Decimal(cantidad)
        subtotal_linea = redondear_monto(precio_venta * cantidad_dec)

        promo = mejor_promo_por_producto.get(pid)
        if promo is not None:
            descuento_rate = redondear_monto(
                Decimal(promo.porcentaje_descuento) / Decimal("100")
            )
            descuento_rate = max(Decimal("0.00"), min(Decimal("1.00"), descuento_rate))
            id_promocion = promo.pk
        else:
            descuento_rate = Decimal("0.00")
            id_promocion = None

        monto_descuento = redondear_monto(subtotal_linea * descuento_rate)
        monto_descuento = min(monto_descuento, subtotal_linea)
        subtotal_descuento = redondear_monto(subtotal_linea - monto_descuento)

        lineas.append({
            "producto": producto,
            "id_producto": pid,
            "id_promocion": id_promocion,
            "cantidad": cantidad,
            "precio_venta": precio_venta,
            "subtotal": subtotal_linea,
            "descuento": descuento_rate,
            "monto_descuento": monto_descuento,
            "subtotal_descuento": subtotal_descuento,
        })

        subtotal_general = redondear_monto(subtotal_general + subtotal_linea)
        descuentos_general = redondear_monto(descuentos_general + monto_descuento)
        importe_gravado_general = redondear_monto(importe_gravado_general + subtotal_descuento)

    importe_exonerado = CERO
    importe_exento = CERO
    monto_isv = redondear_monto(importe_gravado_general * ISV_PORCENTAJE)
    total = redondear_monto(importe_gravado_general + monto_isv)

    return {
        "lineas": lineas,
        "importe_exonerado": importe_exonerado,
        "importe_exento": importe_exento,
        "importe_gravado": importe_gravado_general,
        "descuentos": descuentos_general,
        "subtotal": subtotal_general,
        "isv": ISV_PORCENTAJE,
        "monto_isv": monto_isv,
        "total": total,
    }