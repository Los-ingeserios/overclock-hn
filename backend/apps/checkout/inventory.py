from apps.inventario.models import Producto

from .exceptions import CheckoutError, StockInsuficienteError


def bloquear_y_validar_productos(items: list[dict]) -> dict[int, tuple[Producto, int]]:
    cantidades_por_id = {item["id_producto"]: item["cantidad"] for item in items}
    ids_ordenados = sorted(cantidades_por_id)

    productos_por_id = {
        p.id_producto: p
        for p in Producto.objects.filter(id_producto__in=ids_ordenados)
        .order_by("id_producto")
        .select_for_update()
    }

    faltantes = [pid for pid in ids_ordenados if pid not in productos_por_id]
    if faltantes:
        raise CheckoutError(
            [f"No existe el producto con ID {pid}." for pid in faltantes],
            field="items",
            code="producto_no_encontrado",
            extra={"detalles": [{"id_producto": pid} for pid in faltantes]},
        )

    inactivos = [pid for pid in ids_ordenados if not productos_por_id[pid].estado]
    if inactivos:
        raise CheckoutError(
            [
                f"El producto '{productos_por_id[pid].modelo}' (ID {pid}) "
                "no está disponible para compra."
                for pid in inactivos
            ],
            field="items",
            code="producto_inactivo",
            extra={"detalles": [{"id_producto": pid} for pid in inactivos]},
        )

    sin_stock = [
        pid for pid in ids_ordenados
        if productos_por_id[pid].stock < cantidades_por_id[pid]
    ]
    if sin_stock:
        raise StockInsuficienteError(
            [
                f"Stock insuficiente para '{productos_por_id[pid].modelo}' (ID {pid}): "
                f"solicitado {cantidades_por_id[pid]}, disponible {productos_por_id[pid].stock}."
                for pid in sin_stock
            ],
            field="items",
            extra={
                "detalles": [
                    {
                        "id_producto": pid,
                        "solicitado": cantidades_por_id[pid],
                        "disponible": productos_por_id[pid].stock,
                    }
                    for pid in sin_stock
                ]
            },
        )

    return {pid: (productos_por_id[pid], cantidades_por_id[pid]) for pid in ids_ordenados}


def descontar_stock_productos(
    productos_validados: dict[int, tuple[Producto, int]],
) -> list[Producto]:
    productos_actualizados: list[Producto] = []

    for producto, cantidad in productos_validados.values():
        producto.stock -= cantidad
        producto.save(update_fields=["stock"])
        productos_actualizados.append(producto)

    return productos_actualizados