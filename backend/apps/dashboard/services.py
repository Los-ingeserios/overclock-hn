from datetime import datetime
from django.db.models import Sum, Count, F, ExpressionWrapper, DurationField
from django.utils import timezone
from apps.facturacion.models import Factura, DetalleFactura
from apps.gestion_empresarial.models import Cliente
from apps.pedidos.models import Pedido, Envio
from apps.inventario.models import Producto
from apps.compras.models import Compra
from django.core.exceptions import ValidationError
from apps.pedidos.models import Pedido 


def obtener_ventas_impuestos_por_dia(anio=None, mes=None, dia=None):
    fecha_actual = timezone.now()
    anio = anio or fecha_actual.year
    mes = mes or fecha_actual.month
    dia = dia or fecha_actual.day

    try:
        fecha_dia = datetime(anio, mes, dia)
        facturas_dia = Factura.objects.filter(fecha_emision__date=fecha_dia).aggregate(ventas_dia=Sum('total'), isv_dia=Sum('monto_isv'))
    except ValueError:
        raise ValidationError("Fecha invalida.")
  
    return {
        "ventas_dia": facturas_dia['ventas_dia'] or 0.00,
        "isv_dia": facturas_dia['isv_dia'] or 0.00
    }


def obtener_ventas_impuestos_por_mes(anio=None, mes=None):
    
    fecha_actual = timezone.now()
    anio = anio or fecha_actual.year
    mes = mes or fecha_actual.month

    try:
        datetime(anio, mes, 1) 
        facturas_mes = Factura.objects.filter(fecha_emision__year=anio, fecha_emision__month=mes).aggregate(ventas_mes=Sum('total'), impuestos_mes=Sum('monto_isv'))

    except ValueError:
        raise ValidationError("Fecha invalida.")

    return {
        "ventas_mes": facturas_mes['ventas_mes'] or 0.00,
        "impuestos_mes": facturas_mes['impuestos_mes'] or 0.00
    }


def obtener_estado_pedidos():

    pedidos = Pedido.objects.values('estado').annotate(total=Sum('total'))
    estado_pedidos = {}
    for estado in Pedido.EstadoPedido.choices:
        estado_pedidos[estado[0]] = Pedido.objects.filter(estado=estado[0]).aggregate(total=Sum('total'))['total'] or 0.00
    
    return estado_pedidos


def obtener_productos_agotados():
    productos_agotados = Producto.objects.filter(stock=0, estado=True)
    return {
        "total": productos_agotados.count(),
        "nombres": list(productos_agotados.values_list('modelo', flat=True))
    }

def obtener_clientes_registrados():
    total_clientes = Cliente.objects.filter(estado=True).count()
    total_clientes_inactivos = Cliente.objects.filter(estado=False).count()
    total_clientes_activos = total_clientes - total_clientes_inactivos

    return {
        "total_clientes_registrados": total_clientes,
        "total_clientes_inactivos": total_clientes_inactivos,
        "total_clientes_activos": total_clientes_activos
    }
def obtener_clientes_registrados_desde_fecha(fecha_inicio):

    fecha_actual = timezone.now()

    if fecha_inicio > fecha_actual:
        raise ValidationError("La fecha de inicio no puede ser mayor que la fecha actual.")

    queryset = Cliente.objects.filter(fecha_registro__gte=fecha_inicio,fecha_registro__lte=fecha_actual).order_by('-fecha_registro') 

    total_clientes = queryset.count()
    
    detalle_clientes = list(queryset.values('dni','primer_nombre','primer_apellido','correo', 'telefono','fecha_registro'))

    return {
        "total_clientes_rango": total_clientes,
        "clientes": detalle_clientes
    }


def obtener_top_productos_mas_vendidos(limite=10):
    resultado = DetalleFactura.objects.values(producto_id=F('id_producto'),modelo_producto=F('id_producto__modelo'),categoria_id=F('id_producto__id_categoria'),nombre_categoria=F('id_producto__id_categoria__nombre')).annotate(cantidades_vendidas=Sum('cantidad'),ganancias_totales=Sum('subtotal')).order_by('-cantidades_vendidas')[:limite]
    return list(resultado)

def obtener_clientes_top(limite=5):
    resultado = Factura.objects.values(cliente_id=F('id_cliente'),nombre_cliente=F('id_cliente__primer_nombre'),apellido_cliente=F('id_cliente__primer_apellido'),razon_social=F('id_cliente__razon_social')).annotate(gasto_total=Sum('total')).order_by('-gasto_total' )[:limite] 
    return list(resultado)

def obtener_ventas_por_sucursal():
    return list(Factura.objects.values(sucursal_id=F('id_sucursal'),rtn_sucursal=F('id_sucursal__rtn')).annotate(total_ventas=Sum('total'), total_facturas=Count('id_factura')))


def obtener_ventas_por_vendedor():
    return list(Factura.objects.values(vendedor_id=F('id_vendedor'),nombre_vendedor=F('id_vendedor__primer_nombre'),apellido_vendedor=F('id_vendedor__primer_apellido')).annotate(total_ventas=Sum('total'), total_facturas=Count('id_factura')))

def obtener_tiempos_completacion_pedidos():

    pedidos_completados = Pedido.objects.filter(fecha_completacion__isnull=False,fecha_emision__isnull=False).annotate(tiempo_entrega=ExpressionWrapper(F('fecha_completacion') - F('fecha_emision'),output_field=DurationField())).values('id_pedido', 'fecha_emision', 'fecha_completacion', 'tiempo_entrega').order_by('-fecha_completacion')[:50]
    return list(pedidos_completados)

def obtener_alertas_stock_bajo(limite_stock=5):

    return list(Producto.objects.filter(stock__gt=0, stock__lte=limite_stock, estado=True).values('id_producto', 'codigo_sku', 'modelo', 'stock', 'precio_venta').order_by('stock'))


def obtener_historial_compras_proveedores():
    return list(Compra.objects.select_related('id_proveedor').values('id_compra', 'numero_compra', 'fecha_compra', 'subtotal', 'monto_isv', 'total',nombre_proveedor=F('id_proveedor__nombre'),rtn_proveedor=F('id_proveedor__rtn')).order_by('-fecha_compra')[:50])