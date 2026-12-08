from rest_framework import serializers


# --- Serializers de Query Params ---

class VentasMesQuerySerializer(serializers.Serializer):
    anio = serializers.IntegerField(required=False, min_value=2000, max_value=2100)
    mes = serializers.IntegerField(required=False, min_value=1, max_value=12)


class VentasDiaQuerySerializer(VentasMesQuerySerializer):
    dia = serializers.IntegerField(required=False, min_value=1, max_value=31)


class ClientesDesdeFechaQuerySerializer(serializers.Serializer):
    fecha_inicio = serializers.DateField(required=False)


class LimiteQuerySerializer(serializers.Serializer):
    limite = serializers.IntegerField(required=False, min_value=1, max_value=100)


class StockBajoQuerySerializer(serializers.Serializer):
    limite_stock = serializers.IntegerField(required=False, min_value=1, max_value=1000)


# --- Serializers de Datos ---

class VentasDiaSerializer(serializers.Serializer):
    ventas_dia = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    isv_dia = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)


class VentasMesSerializer(serializers.Serializer):
    ventas_mes = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    impuestos_mes = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)


class ProductosAgotadosSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    nombres = serializers.ListField(child=serializers.CharField())


class ClientesRegistradosSerializer(serializers.Serializer):
    total_clientes_registrados = serializers.IntegerField()
    total_clientes_activos = serializers.IntegerField()
    total_clientes_inactivos = serializers.IntegerField()


class ClienteRegistradoItemSerializer(serializers.Serializer):
    dni = serializers.CharField()
    primer_nombre = serializers.CharField()
    primer_apellido = serializers.CharField()
    correo = serializers.EmailField()
    telefono = serializers.CharField()
    fecha_registro = serializers.DateTimeField()


class ClientesDesdeFechaSerializer(serializers.Serializer):
    total_clientes_rango = serializers.IntegerField()
    clientes = ClienteRegistradoItemSerializer(many=True)


class ProductoMasVendidoSerializer(serializers.Serializer):
    producto_id = serializers.IntegerField()
    modelo_producto = serializers.CharField()
    categoria_id = serializers.IntegerField(allow_null=True)
    nombre_categoria = serializers.CharField(allow_null=True)
    cantidades_vendidas = serializers.IntegerField()
    ganancias_totales = serializers.DecimalField(
        max_digits=19, decimal_places=2, coerce_to_string=False
    )


class ClienteTopSerializer(serializers.Serializer):
    cliente_id = serializers.IntegerField()
    nombre_cliente = serializers.CharField()
    apellido_cliente = serializers.CharField()
    razon_social = serializers.CharField(allow_null=True)
    gasto_total = serializers.DecimalField(
        max_digits=19, decimal_places=2, coerce_to_string=False
    )


class VentaSucursalSerializer(serializers.Serializer):
    sucursal_id = serializers.IntegerField()
    rtn_sucursal = serializers.CharField()
    total_ventas = serializers.DecimalField(
        max_digits=19, decimal_places=2, coerce_to_string=False
    )
    total_facturas = serializers.IntegerField()


class VentaVendedorSerializer(serializers.Serializer):
    vendedor_id = serializers.IntegerField()
    nombre_vendedor = serializers.CharField()
    apellido_vendedor = serializers.CharField()
    total_ventas = serializers.DecimalField(
        max_digits=19, decimal_places=2, coerce_to_string=False
    )
    total_facturas = serializers.IntegerField()


class AlertaStockBajoSerializer(serializers.Serializer):
    id_producto = serializers.IntegerField()
    codigo_sku = serializers.CharField()
    modelo = serializers.CharField()
    stock = serializers.IntegerField()
    precio_venta = serializers.DecimalField(
        max_digits=19, decimal_places=2, coerce_to_string=False
    )


class HistorialCompraProveedorSerializer(serializers.Serializer):
    id_compra = serializers.IntegerField()
    numero_compra = serializers.CharField()
    fecha_compra = serializers.DateTimeField()
    subtotal = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    monto_isv = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    total = serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    nombre_proveedor = serializers.CharField()
    rtn_proveedor = serializers.CharField()


class DashboardGeneralDataSerializer(serializers.Serializer):
    ventas_dia = VentasDiaSerializer()
    ventas_mes = VentasMesSerializer()
    estado_pedidos = serializers.DictField(
        child=serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    )
    productos_mas_vendidos = ProductoMasVendidoSerializer(many=True)
    clientes_top = ClienteTopSerializer(many=True)
    ventas_por_sucursal = VentaSucursalSerializer(many=True)
    ventas_por_vendedor = VentaVendedorSerializer(many=True)
    alertas_stock_bajo = AlertaStockBajoSerializer(many=True)
    historial_compras_proveedores = HistorialCompraProveedorSerializer(many=True)


# --- Envoltorios de Respuesta (para Swagger / contrato API) ---

class DashboardGeneralResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = DashboardGeneralDataSerializer()


class VentasDiaResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = VentasDiaSerializer()


class VentasMesResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = VentasMesSerializer()


class EstadoPedidosResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = serializers.DictField(
        child=serializers.DecimalField(max_digits=19, decimal_places=2, coerce_to_string=False)
    )


class ProductosAgotadosResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = ProductosAgotadosSerializer()


class ClientesRegistradosResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = ClientesRegistradosSerializer()


class ClientesDesdeFechaResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = ClientesDesdeFechaSerializer()


class ProductosMasVendidosResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = ProductoMasVendidoSerializer(many=True)


class ClientesTopResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = ClienteTopSerializer(many=True)


class VentasPorSucursalResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = VentaSucursalSerializer(many=True)


class VentasPorVendedorResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = VentaVendedorSerializer(many=True)


class AlertasStockBajoResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = AlertaStockBajoSerializer(many=True)


class HistorialComprasProveedoresResponseSerializer(serializers.Serializer):
    status = serializers.CharField(default="success")
    data = HistorialCompraProveedorSerializer(many=True)