from rest_framework import serializers
from apps.inventario.models import Producto
from django.db.models import F


def bloquear_y_validar_productos(items: list[dict]) -> dict[int, tuple[Producto, int]]:
    cantidades_por_id = {
        item["id_producto"]: item["cantidad"]
        for item in items
    }
    ids_ordenados = sorted(cantidades_por_id.keys())

    productos_bloqueados = list(
        Producto.objects.filter(id_producto__in=ids_ordenados)
        .order_by("id_producto")
        .select_for_update()
    )

    productos_por_id = {p.id_producto: p for p in productos_bloqueados}

    ids_faltantes = [pid for pid in ids_ordenados if pid not in productos_por_id]
    if ids_faltantes:
        faltantes_str = ", ".join(str(pid) for pid in ids_faltantes)
        raise serializers.ValidationError({
            "items": f"No existen productos con estos IDs: {faltantes_str}."
        })

    resultado_validado: dict[int, tuple[Producto, int]] = {}
    for pid in ids_ordenados:
        producto = productos_por_id[pid]
        cantidad_solicitada = cantidades_por_id[pid]

        if not producto.estado:
            raise serializers.ValidationError({
                "items": f"El producto '{producto.modelo}' (ID {pid}) está inactivo y no disponible para compra."
            })

        if producto.stock < cantidad_solicitada:
            raise serializers.ValidationError({
                "items": (
                    f"Stock insuficiente para '{producto.modelo}' (ID {pid}): "
                    f"solicitado {cantidad_solicitada}, disponible {producto.stock}."
                )
            })

        resultado_validado[pid] = (producto, cantidad_solicitada)

    return resultado_validado

def descontar_stock_productos(
    productos_validados: dict[int, tuple[Producto, int]],
) -> list[Producto]:
    productos_actualizados: list[Producto] = []

    for _, (producto, cantidad) in productos_validados.items():
        producto.stock = F("stock") - cantidad
        producto.save(update_fields=["stock"])
        producto.refresh_from_db(fields=["stock"])
        productos_actualizados.append(producto)

    return productos_actualizados