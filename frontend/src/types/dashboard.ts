export interface VentasDia {
	ventas_dia: number;
	isv_dia: number;
}

export interface VentasMes {
	ventas_mes: number;
	impuestos_mes: number;
}

export interface EstadoPedidos {
	[estado: string]: number;
}

export interface ProductoMasVendido {
	producto_id: number;
	modelo_producto: string;
	categoria_id: number;
	nombre_categoria: string;
	cantidades_vendidas: number;
	ganancias_totales: number;
}

export interface ClienteTop {
	cliente_id: number;
	nombre_cliente: string;
	apellido_cliente: string;
	razon_social: string | null;
	gasto_total: number;
}

export interface VentaSucursal {
	sucursal_id: number;
	rtn_sucursal: string;
	total_ventas: number;
	total_facturas: number;
}

export interface VentaVendedor {
	vendedor_id: number;
	nombre_vendedor: string;
	apellido_vendedor: string;
	total_ventas: number;
	total_facturas: number;
}

export interface AlertaStockBajo {
	id_producto: number;
	codigo_sku: string;
	modelo: string;
	stock: number;
	precio_venta: string | number;
}

export interface HistorialCompraProveedor {
	id_compra: number;
	numero_compra: string;
	fecha_compra: string;
	subtotal: string | number;
	monto_isv: string | number;
	total: string | number;
	nombre_proveedor: string;
	rtn_proveedor: string;
}

export interface DashboardData {
	ventas_dia: VentasDia;
	ventas_mes: VentasMes;
	estado_pedidos: EstadoPedidos;
	productos_mas_vendidos: ProductoMasVendido[];
	clientes_top: ClienteTop[];
	ventas_por_sucursal: VentaSucursal[];
	ventas_por_vendedor: VentaVendedor[];
	alertas_stock_bajo: AlertaStockBajo[];
	historial_compras_proveedores: HistorialCompraProveedor[];
}

export interface DashboardApiResponse {
	status: string;
	data: DashboardData;
}

export interface DashboardFilters {
	anio: number;
	mes: number;
	dia: number;
}
