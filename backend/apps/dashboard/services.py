from datetime import date, datetime, timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.db.models import Count, DurationField, ExpressionWrapper, F, Q, Sum
from django.utils import timezone

from apps.compras.models import Compra
from apps.facturacion.models import DetalleFactura, Factura
from apps.gestion_empresarial.models import Cliente
from apps.inventario.models import Producto
from apps.pedidos.models import Pedido


def obtener_ventas_impuestos_por_dia(anio=None, mes=None, dia=None):
    hoy = timezone.localdate()
    anio = anio or hoy.year
    mes = mes or hoy.month
    dia = dia or hoy.day

    try:
        fecha_dia = date(anio, mes, dia)
    except ValueError:
        raise ValidationError("Fecha inválida.")

    facturas_dia = Factura.objects.filter(fecha_emision__date=fecha_dia).aggregate(
        ventas_dia=Sum("total"),
        isv_dia=Sum("monto_isv"),
    )

    return {
        "ventas_dia": facturas_dia["ventas_dia"] or Decimal("0.00"),
        "isv_dia": facturas_dia["isv_dia"] or Decimal("0.00"),
    }


def obtener_ventas_impuestos_por_mes(anio=None, mes=None):
    hoy = timezone.localdate()
    anio = anio or hoy.year
    mes = mes or hoy.month

    try:
        date(anio, mes, 1)
    except ValueError:
        raise ValidationError("Fecha inválida.")

    facturas_mes = Factura.objects.filter(
        fecha_emision__year=anio,
        fecha_emision__month=mes,
    ).aggregate(
        ventas_mes=Sum("total"),
        impuestos_mes=Sum("monto_isv"),
    )

    return {
        "ventas_mes": facturas_mes["ventas_mes"] or Decimal("0.00"),
        "impuestos_mes": facturas_mes["impuestos_mes"] or Decimal("0.00"),
    }


def obtener_estado_pedidos():
    choices = Pedido._meta.get_field("estado").choices or []
    estado_pedidos = {choice[0]: Decimal("0.00") for choice in choices}

    agregados = Pedido.objects.values("estado").annotate(total=Sum("total"))
    for row in agregados:
        estado_pedidos[row["estado"]] = row["total"] or Decimal("0.00")

    return estado_pedidos


def obtener_productos_agotados():
    nombres = list(
        Producto.objects.filter(stock=0, estado=True)
        .order_by("modelo")
        .values_list("modelo", flat=True)
    )
    return {
        "total": len(nombres),
        "nombres": nombres,
    }


def obtener_clientes_registrados():
    return Cliente.objects.aggregate(
        total_clientes_registrados=Count("id_cliente"),
        total_clientes_activos=Count("id_cliente", filter=Q(estado=True)),
        total_clientes_inactivos=Count("id_cliente", filter=Q(estado=False)),
    )


def obtener_clientes_registrados_desde_fecha(fecha_inicio=None):
    hoy = timezone.localdate()
    if fecha_inicio is None:
        fecha_inicio = hoy - timedelta(days=30)
    elif isinstance(fecha_inicio, datetime):
        fecha_inicio = fecha_inicio.date()

    if fecha_inicio > hoy:
        raise ValidationError("La fecha de inicio no puede ser mayor que la fecha actual.")

    queryset = Cliente.objects.filter(
        fecha_registro__date__gte=fecha_inicio,
        fecha_registro__date__lte=hoy,
    ).order_by("-fecha_registro")

    detalle_clientes = list(
        queryset.values(
            "dni",
            "primer_nombre",
            "primer_apellido",
            "correo",
            "telefono",
            "fecha_registro",
        )
    )

    return {
        "total_clientes_rango": len(detalle_clientes),
        "clientes": detalle_clientes,
    }


def obtener_top_productos_mas_vendidos(limite=10):
    resultado = (
        DetalleFactura.objects.values(
            producto_id=F("id_producto"),
            modelo_producto=F("id_producto__modelo"),
            categoria_id=F("id_producto__id_categoria"),
            nombre_categoria=F("id_producto__id_categoria__nombre"),
        )
        .annotate(
            cantidades_vendidas=Sum("cantidad"),
            ganancias_totales=Sum("subtotal"),
        )
        .order_by("-cantidades_vendidas")[:limite]
    )
    return list(resultado)


def obtener_clientes_top(limite=5):
    resultado = (
        Factura.objects.values(
            cliente_id=F("id_cliente"),
            nombre_cliente=F("id_cliente__primer_nombre"),
            apellido_cliente=F("id_cliente__primer_apellido"),
            razon_social=F("id_cliente__razon_social"),
        )
        .annotate(gasto_total=Sum("total"))
        .order_by("-gasto_total")[:limite]
    )
    return list(resultado)


def obtener_ventas_por_sucursal():
    return list(
        Factura.objects.filter(id_sucursal__isnull=False)
        .values(
            sucursal_id=F("id_sucursal"),
            rtn_sucursal=F("id_sucursal__rtn"),
        )
        .annotate(
            total_ventas=Sum("total"),
            total_facturas=Count("id_factura"),
        )
        .order_by("-total_ventas")
    )

def obtener_ventas_por_vendedor():
    return list(
        Factura.objects.filter(id_vendedor__isnull=False)
        .values(
            vendedor_id=F("id_vendedor"),
            nombre_vendedor=F("id_vendedor__primer_nombre"),
            apellido_vendedor=F("id_vendedor__primer_apellido"),
        )
        .annotate(
            total_ventas=Sum("total"),
            total_facturas=Count("id_factura"),
        )
        .order_by("-total_ventas")
    )


def obtener_tiempos_completacion_pedidos():
    pedidos_completados = (
        Pedido.objects.filter(
            fecha_completacion__isnull=False,
            fecha_emision__isnull=False,
        )
        .annotate(
            tiempo_entrega=ExpressionWrapper(
                F("fecha_completacion") - F("fecha_emision"),
                output_field=DurationField(),
            )
        )
        .values("id_pedido", "fecha_emision", "fecha_completacion", "tiempo_entrega")
        .order_by("-fecha_completacion")[:50]
    )
    return list(pedidos_completados)


def obtener_alertas_stock_bajo(limite_stock=5):
    return list(
        Producto.objects.filter(
            stock__gt=0,
            stock__lte=limite_stock,
            estado=True,
        )
        .values("id_producto", "codigo_sku", "modelo", "stock", "precio_venta")
        .order_by("stock", "modelo")
    )


def obtener_historial_compras_proveedores():
    return list(
        Compra.objects.values(
            "id_compra",
            "numero_compra",
            "fecha_compra",
            "subtotal",
            "monto_isv",
            "total",
            nombre_proveedor=F("id_proveedor__nombre"),
            rtn_proveedor=F("id_proveedor__rtn"),
        ).order_by("-fecha_compra")[:50]
    )