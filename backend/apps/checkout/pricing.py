from decimal import Decimal

from django.db.models import Q
from django.utils import timezone

from apps.inventario.models import Producto, PromocionProducto

from .exceptions import CheckoutError
from .money import CERO, ISV_PORCENTAJE, normalizar_tasa, redondear_monto

def _mejores_promociones(productos_validados: dict[int, tuple[Producto, int]]) -> dict[int, tuple]:
    """Devuelve {id_producto: (promocion, tasa)} con la mejor promo aplicable por producto."""
    hoy = timezone.localdate()

    promociones_prod = (
        PromocionProducto.objects.select_related("id_promocion")
        .filter(
            id_producto__in=list(productos_validados),
            id_promocion__estado=True,
            id_promocion__fecha_inicio__lte=hoy,
        )
        .filter(
            Q(id_promocion__fecha_vencimiento__isnull=True)
            | Q(id_promocion__fecha_vencimiento__gte=hoy)
        )
        .exclude(rol_producto=PromocionProducto.REQUERIDO)
        .order_by("id_promocion_id")
    )

    mejores: dict[int, tuple] = {}
    for pp in promociones_prod:
        promo = pp.id_promocion
        if promo is None:
            continue

        _, cantidad_en_carrito = productos_validados[pp.id_producto_id]
        if cantidad_en_carrito < promo.cantidad_requerida:
            continue

        if promo.porcentaje_descuento == 0:
            continue

        try:
            tasa = normalizar_tasa(promo.porcentaje_descuento)
        except ValueError as exc:
            raise CheckoutError(
                f"La promoción #{promo.pk} tiene un porcentaje inválido: {exc}",
                field="items",
                code="promocion_invalida",
                extra={"detalles": [{"id_promocion": promo.pk, "id_producto": pp.id_producto_id}]},
            ) from exc

        actual = mejores.get(pp.id_producto_id)
        if actual is None or tasa > actual[1]:
            mejores[pp.id_producto_id] = (promo, tasa)

    return mejores


def calcular_totales_y_promociones(
    productos_validados: dict[int, tuple[Producto, int]],
) -> dict:
    mejores = _mejores_promociones(productos_validados)

    lineas = []
    subtotal_general = CERO
    descuentos_general = CERO
    importe_gravado_general = CERO

    for pid, (producto, cantidad) in productos_validados.items():
        precio_venta = redondear_monto(Decimal(producto.precio_venta))
        if precio_venta <= 0:
            raise CheckoutError(
                f"El producto '{producto.modelo}' (ID {pid}) no tiene un precio de venta válido.",
                field="items",
                code="producto_sin_precio",
            )

        subtotal_linea = redondear_monto(precio_venta * Decimal(cantidad))

        promo, tasa = mejores.get(pid, (None, Decimal("0.00")))
        monto_descuento = redondear_monto(subtotal_linea * tasa)
        subtotal_descuento = redondear_monto(subtotal_linea - monto_descuento)

        lineas.append({
            "producto": producto,
            "id_producto": pid,
            "id_promocion": promo.pk if promo else None,
            "cantidad": cantidad,
            "precio_venta": precio_venta,
            "subtotal": subtotal_linea,
            "descuento": tasa,
            "monto_descuento": monto_descuento,
            "subtotal_descuento": subtotal_descuento,
        })

        subtotal_general += subtotal_linea
        descuentos_general += monto_descuento
        importe_gravado_general += subtotal_descuento

    monto_isv = redondear_monto(importe_gravado_general * ISV_PORCENTAJE)
    total = redondear_monto(importe_gravado_general + monto_isv)

    if total <= CERO:
        raise CheckoutError(
            "El total de la compra debe ser mayor a cero.",
            field="items",
            code="total_invalido",
        )

    return {
        "lineas": lineas,
        "importe_exonerado": CERO,
        "importe_exento": CERO,
        "importe_gravado": importe_gravado_general,
        "descuentos": descuentos_general,
        "subtotal": subtotal_general,
        "isv": ISV_PORCENTAJE,
        "monto_isv": monto_isv,
        "total": total,
    }