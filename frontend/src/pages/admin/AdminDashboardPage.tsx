import {
	AlertTriangle,
	Award,
	Building2,
	Calendar,
	DollarSign,
	Loader2,
	RefreshCw,
	ShoppingBag,
	TrendingUp,
	UserCheck,
	Users,
} from "lucide-react";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";

export function AdminDashboardPage() {
	const { data, loading, error, recargar } = useAdminDashboard();

	if (loading) {
		return (
			<div className="flex flex-col items-center justify-center min-h-[60vh] text-brand-muted gap-3">
				<Loader2 className="w-9 h-9 text-brand-primary animate-spin" />
				<p className="text-sm font-medium">Cargando métricas del Dashboard Gerencial...</p>
			</div>
		);
	}

	if (error || !data) {
		return (
			<div className="max-w-xl mx-auto my-12 p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-center space-y-4">
				<AlertTriangle size={32} className="mx-auto text-red-400" />
				<h2 className="text-lg font-bold text-red-200">Error al cargar el Dashboard</h2>
				<p className="text-xs text-red-300">{error || "No se obtuvieron datos del servidor."}</p>
				<button
					type="button"
					onClick={recargar}
					className="inline-flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-xs font-semibold rounded-full transition-colors cursor-pointer"
				>
					<RefreshCw size={14} /> Reintentar
				</button>
			</div>
		);
	}

	const {
		ventas_dia,
		ventas_mes,
		estado_pedidos,
		productos_mas_vendidos,
		clientes_top,
		ventas_por_sucursal,
		ventas_por_vendedor,
		alertas_stock_bajo,
		historial_compras_proveedores,
	} = data;

	return (
		<section className="max-w-300 mx-auto px-5 py-8 space-y-8">
			{/* Encabezado */}
			<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<TrendingUp size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Centro de Control</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Dashboard Gerencial</h1>
					<p className="text-brand-muted text-sm mt-1">
						Resumen ejecutivo de ingresos, comportamiento de inventario, rendimiento por sucursal y clientes clave.
					</p>
				</div>

				<button
					type="button"
					onClick={recargar}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary transition-colors cursor-pointer"
				>
					<RefreshCw size={14} />
					<span>Actualizar Datos</span>
				</button>
			</div>

			{/* 1. CARDS DE MÉTRICAS PRINCIPALES (KPIs) */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
				{/* Ventas del Día */}
				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-3">
					<div className="flex items-center justify-between text-brand-muted">
						<span className="text-xs font-semibold uppercase tracking-wider">Ventas de Hoy</span>
						<div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
							<DollarSign size={18} />
						</div>
					</div>
					<div>
						<div className="text-2xl font-extrabold text-brand-white font-mono">
							L. {Number(ventas_dia?.ventas_dia || 0).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
						</div>
						<p className="text-xs text-brand-muted mt-1">
							ISV Recaudado: <span className="text-emerald-400 font-mono">L. {Number(ventas_dia?.isv_dia || 0).toFixed(2)}</span>
						</p>
					</div>
				</div>

				{/* Ventas del Mes */}
				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-3">
					<div className="flex items-center justify-between text-brand-muted">
						<span className="text-xs font-semibold uppercase tracking-wider">Ventas del Mes</span>
						<div className="p-2 rounded-xl bg-brand-primary/10 text-brand-primary">
							<Calendar size={18} />
						</div>
					</div>
					<div>
						<div className="text-2xl font-extrabold text-brand-white font-mono">
							L. {Number(ventas_mes?.ventas_mes || 0).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
						</div>
						<p className="text-xs text-brand-muted mt-1">
							Impuestos Acumulados: <span className="text-brand-primary font-mono">L. {Number(ventas_mes?.impuestos_mes || 0).toFixed(2)}</span>
						</p>
					</div>
				</div>

				{/* Alertas de Stock Bajo */}
				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-3">
					<div className="flex items-center justify-between text-brand-muted">
						<span className="text-xs font-semibold uppercase tracking-wider">Alertas Inventario</span>
						<div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
							<AlertTriangle size={18} />
						</div>
					</div>
					<div>
						<div className="text-2xl font-extrabold text-brand-white">
							{alertas_stock_bajo?.length || 0} productos
						</div>
						<p className="text-xs text-amber-400 mt-1 flex items-center gap-1">
							<span>Stock en nivel crítico (&le; 5 uds.)</span>
						</p>
					</div>
				</div>

				{/* Compras a Proveedores */}
				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-3">
					<div className="flex items-center justify-between text-brand-muted">
						<span className="text-xs font-semibold uppercase tracking-wider">Órdenes a Proveedores</span>
						<div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
							<ShoppingBag size={18} />
						</div>
					</div>
					<div>
						<div className="text-2xl font-extrabold text-brand-white">
							{historial_compras_proveedores?.length || 0} órdenes
						</div>
						<p className="text-xs text-brand-muted mt-1">
							Historial reciente registrado
						</p>
					</div>
				</div>
			</div>

			{/* 2. ESTADO DE PEDIDOS */}
			{estado_pedidos && Object.keys(estado_pedidos).length > 0 && (
				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-3">
					<span className="block text-xs font-semibold uppercase tracking-wider text-brand-primary">
						Resumen de Pedidos por Estado
					</span>
					<div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
						{Object.entries(estado_pedidos).map(([estado, total]) => (
							<div key={estado} className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3 text-center">
								<span className="block text-[11px] font-semibold text-brand-muted uppercase">{estado}</span>
								<span className="text-base font-bold font-mono text-brand-white mt-1 block">
									L. {Number(total || 0).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
								</span>
							</div>
						))}
					</div>
				</div>
			)}

			{/* 3. SECCIÓN SECUNDARIA (TOP PRODUCTOS & TOP CLIENTES) */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
				{/* Productos Más Vendidos */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<Award size={18} className="text-brand-primary" /> Top Productos Más Vendidos
						</h2>
						<span className="text-xs text-brand-muted">Unidades y Ganancias</span>
					</div>

					<div className="overflow-x-auto">
						<table className="w-full text-left text-xs">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider">
									<th className="py-2.5 px-3">Modelo</th>
									<th className="py-2.5 px-3">Categoría</th>
									<th className="py-2.5 px-3 text-center">Vendidos</th>
									<th className="py-2.5 px-3 text-right">Ganancia Total</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/40">
								{productos_mas_vendidos && productos_mas_vendidos.length > 0 ? (
									productos_mas_vendidos.map((prod, idx) => (
										<tr key={idx} className="hover:bg-brand-bg/40 transition-colors">
											<td className="py-3 px-3 font-semibold text-brand-white">
												{prod.modelo_producto}
											</td>
											<td className="py-3 px-3 text-brand-muted">{prod.nombre_categoria}</td>
											<td className="py-3 px-3 text-center font-bold text-brand-primary">
												{prod.cantidades_vendidas}
											</td>
											<td className="py-3 px-3 text-right font-mono text-emerald-400 font-semibold">
												L. {Number(prod.ganancias_totales).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
											</td>
										</tr>
									))
								) : (
									<tr>
										<td colSpan={4} className="py-8 text-center text-brand-muted">
											Sin datos de ventas registradas.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>

				{/* Clientes Top */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<Users size={18} className="text-brand-primary" /> Clientes Clave
						</h2>
						<span className="text-xs text-brand-muted">Mayor Gasto</span>
					</div>

					<div className="overflow-x-auto">
						<table className="w-full text-left text-xs">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider">
									<th className="py-2.5 px-3">Cliente</th>
									<th className="py-2.5 px-3 text-right">Gasto Acumulado</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/40">
								{clientes_top && clientes_top.length > 0 ? (
									clientes_top.map((cli, idx) => (
										<tr key={idx} className="hover:bg-brand-bg/40 transition-colors">
											<td className="py-3 px-3 font-semibold text-brand-white">
												{cli.razon_social || `${cli.nombre_cliente} ${cli.apellido_cliente}`}
											</td>
											<td className="py-3 px-3 text-right font-mono text-brand-primary font-bold">
												L. {Number(cli.gasto_total).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
											</td>
										</tr>
									))
								) : (
									<tr>
										<td colSpan={2} className="py-8 text-center text-brand-muted">
											Sin registros de clientes destacados.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>
			</div>

			{/* 4. SECCIÓN DE RENDIMIENTO (SUCURSALES & VENDEDORES) */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
				{/* Ventas por Sucursal */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
						<Building2 size={18} className="text-brand-primary" /> Rendimiento por Sucursal
					</h2>
					<div className="overflow-x-auto">
						<table className="w-full text-left text-xs">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider">
									<th className="py-2.5 px-3">Sucursal (RTN)</th>
									<th className="py-2.5 px-3 text-center">Facturas</th>
									<th className="py-2.5 px-3 text-right">Total Ventas</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/40">
								{ventas_por_sucursal && ventas_por_sucursal.length > 0 ? (
									ventas_por_sucursal.map((suc, idx) => (
										<tr key={idx} className="hover:bg-brand-bg/40 transition-colors">
											<td className="py-3 px-3 font-semibold text-brand-white">
												RTN: {suc.rtn_sucursal} (ID #{suc.sucursal_id})
											</td>
											<td className="py-3 px-3 text-center font-semibold text-brand-muted">
												{suc.total_facturas}
											</td>
											<td className="py-3 px-3 text-right font-mono text-brand-primary font-bold">
												L. {Number(suc.total_ventas).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
											</td>
										</tr>
									))
								) : (
									<tr>
										<td colSpan={3} className="py-8 text-center text-brand-muted">
											Sin datos de sucursales.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>

				{/* Ventas por Vendedor */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
						<UserCheck size={18} className="text-brand-primary" /> Rendimiento por Vendedor
					</h2>
					<div className="overflow-x-auto">
						<table className="w-full text-left text-xs">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider">
									<th className="py-2.5 px-3">Vendedor</th>
									<th className="py-2.5 px-3 text-center">Facturas</th>
									<th className="py-2.5 px-3 text-right">Total Ventas</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/40">
								{ventas_por_vendedor && ventas_por_vendedor.length > 0 ? (
									ventas_por_vendedor.map((vend, idx) => (
										<tr key={idx} className="hover:bg-brand-bg/40 transition-colors">
											<td className="py-3 px-3 font-semibold text-brand-white">
												{vend.nombre_vendedor} {vend.apellido_vendedor}
											</td>
											<td className="py-3 px-3 text-center font-semibold text-brand-muted">
												{vend.total_facturas}
											</td>
											<td className="py-3 px-3 text-right font-mono text-brand-primary font-bold">
												L. {Number(vend.total_ventas).toLocaleString("es-HN", { minimumFractionDigits: 2 })}
											</td>
										</tr>
									))
								) : (
									<tr>
										<td colSpan={3} className="py-8 text-center text-brand-muted">
											Sin datos de vendedores.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>
			</div>

			{/* 5. TABLA DE ALERTAS DE STOCK BAJO */}
			<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
						<AlertTriangle size={18} className="text-amber-400" /> Productos con Stock Crítico
					</h2>
					<span className="text-xs text-amber-400 font-semibold">Requiere Reabastecimiento</span>
				</div>

				<div className="overflow-x-auto">
					<table className="w-full text-left text-xs">
						<thead>
							<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider">
								<th className="py-2.5 px-3">SKU</th>
								<th className="py-2.5 px-3">Modelo</th>
								<th className="py-2.5 px-3 text-center">Stock Actual</th>
								<th className="py-2.5 px-3 text-right">Precio Venta</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-brand-divider/40">
							{alertas_stock_bajo && alertas_stock_bajo.length > 0 ? (
								alertas_stock_bajo.map((item) => (
									<tr key={item.id_producto} className="hover:bg-brand-bg/40 transition-colors">
										<td className="py-3 px-3 font-mono text-brand-muted">{item.codigo_sku}</td>
										<td className="py-3 px-3 font-semibold text-brand-white">{item.modelo}</td>
										<td className="py-3 px-3 text-center">
											<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
												{item.stock} uds.
											</span>
										</td>
										<td className="py-3 px-3 text-right font-mono text-brand-white font-medium">
											L. {Number(item.precio_venta).toFixed(2)}
										</td>
									</tr>
								))
							) : (
								<tr>
									<td colSpan={4} className="py-8 text-center text-brand-muted">
										No hay productos con stock crítico en este momento.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</section>
	);
}