import {
	Banknote,
	CheckCircle2,
	Clock,
	CreditCard,
	DollarSign,
	Eye,
	FileText,
	RefreshCw,
	Search,
	ShieldCheck,
	X,
	XCircle,
} from "lucide-react";
import { CrudAlerts } from "../../components/admin/CrudAlerts";
import { CrudPagination } from "../../components/admin/CrudPagination";
import { useAdminPayments } from "../../hooks/useAdminPayments";

export function AdminPaymentsPage() {
	const {
		filtered,
		estadoFilter,
		setEstadoFilter,
		ESTADOS_PAGO,
		selectedPayment,
		setSelectedPayment,
		stats,
		getMetodoPagoLabel,
		metodoPagoMap,
		search,
		setSearch,
		page,
		setPage,
		hasNext,
		hasPrevious,
		loading,
		error,
		successMsg,
		clearMessages,
		recargar,
	} = useAdminPayments();

	const getEstadoBadge = (estado: string) => {
		switch (estado) {
			case "Completado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 whitespace-nowrap">
						<CheckCircle2 size={13} />
						Completado
					</span>
				);
			case "Pendiente":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 whitespace-nowrap">
						<Clock size={13} />
						Pendiente
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 border border-red-500/30 text-red-400 whitespace-nowrap">
						<XCircle size={13} />
						Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted whitespace-nowrap">
						{estado}
					</span>
				);
		}
	};

	const formatLempiras = (val: number | string) => {
		const num = Number(val) || 0;
		return `L. ${num.toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
	};

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<Banknote size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">
							Panel Administrativo - Ventas
						</span>
						<span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-surface border border-brand-divider text-brand-muted">
							Solo auditoría
						</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Historial de Pagos</h1>
					<p className="text-brand-muted text-sm mt-1">
						Auditoría de transacciones recibidas, autorizaciones de tarjetas y estados de pago.
					</p>
				</div>

				<button
					type="button"
					onClick={recargar}
					disabled={loading}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
				>
					<RefreshCw size={14} className={loading ? "animate-spin" : ""} />
					Recargar
				</button>
			</div>

			{/* Tarjetas KPI de Resumen */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
						<DollarSign size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Total Recaudado</p>
						<p className="text-xl font-bold text-brand-white">
							{formatLempiras(stats.totalMontoCompletado)}
						</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shrink-0">
						<Banknote size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Pagos Completados</p>
						<p className="text-xl font-bold text-brand-white">{stats.completados}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
						<Clock size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Pendientes</p>
						<p className="text-xl font-bold text-brand-white">{stats.pendientes}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 shrink-0">
						<XCircle size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Cancelados</p>
						<p className="text-xl font-bold text-brand-white">{stats.cancelados}</p>
					</div>
				</div>
			</div>

			{/* Alert de Errores / Éxito */}
			<CrudAlerts error={error} successMsg={successMsg} onClear={clearMessages} />

			{/* Tarjeta Principal: Filtros y Tabla (Estilo unificado con Pedidos y Envíos) */}
			<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 shadow-xl">
				{/* Controles de Búsqueda y Filtro por Estado */}
				<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
					<div className="relative flex-1">
						<Search
							size={16}
							className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted pointer-events-none"
						/>
						<input
							type="text"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Buscar por código de pago, factura, estado o monto..."
							className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-9 py-2 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
						/>
						{search && (
							<button
								type="button"
								onClick={() => setSearch("")}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-white p-0.5 rounded-full transition-colors cursor-pointer"
								title="Limpiar búsqueda"
							>
								<X size={14} />
							</button>
						)}
					</div>

					<div className="flex items-center gap-2">
						<select
							value={estadoFilter}
							onChange={(e) => setEstadoFilter(e.target.value)}
							className="bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors cursor-pointer"
						>
							<option value="TODOS">Todos los estados</option>
							{ESTADOS_PAGO.map((est) => (
								<option key={est} value={est}>
									{est}
								</option>
							))}
						</select>
					</div>
				</div>

				{/* Tabla de Resultados */}
				{loading ? (
					<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
						<RefreshCw size={28} className="animate-spin text-brand-primary" />
						<p className="text-sm">Cargando registros de pagos...</p>
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted text-xs uppercase tracking-wider">
									<th className="py-3 px-3">Código Pago</th>
									<th className="py-3 px-3">Factura</th>
									<th className="py-3 px-3">Método de Pago</th>
									<th className="py-3 px-3">Fecha Emisión</th>
									<th className="py-3 px-3">Monto Pagado</th>
									<th className="py-3 px-3">Estado</th>
									<th className="py-3 px-3 text-right">Acciones</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/50">
								{filtered.length === 0 ? (
									<tr>
										<td colSpan={7} className="py-12 text-center text-brand-muted">
											{search || estadoFilter !== "TODOS"
												? "No se encontraron pagos con los filtros aplicados."
												: "No hay registros de pagos disponibles."}
										</td>
									</tr>
								) : (
									filtered.map((item) => {
										const metodoInfo = metodoPagoMap.get(item.id_metodo_pago);
										return (
											<tr
												key={item.id_pago}
												className="hover:bg-brand-surface/50 transition-colors"
											>
												<td className="py-3 px-3 font-mono font-medium text-brand-white whitespace-nowrap">
													{item.codigo_pago}
												</td>
												<td className="py-3 px-3 whitespace-nowrap">
													<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-brand-surface border border-brand-divider text-brand-white font-mono">
														<FileText size={12} className="text-brand-primary" />
														Factura #{item.id_factura}
													</span>
												</td>
												<td className="py-3 px-3 whitespace-nowrap">
													<div className="flex items-center gap-2">
														<span className="text-brand-white font-medium">
															{getMetodoPagoLabel(item.id_metodo_pago)}
														</span>
														{metodoInfo?.pago_con_tarjeta && (
															<span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-primary/10 border border-brand-primary/30 text-brand-primary">
																Tarjeta
															</span>
														)}
													</div>
												</td>
												<td className="py-3 px-3 text-brand-muted whitespace-nowrap text-xs">
													{new Date(item.fecha_emision).toLocaleDateString("es-HN", {
														day: "2-digit",
														month: "short",
														year: "numeric",
														hour: "2-digit",
														minute: "2-digit",
													})}
												</td>
												<td className="py-3 px-3 font-semibold text-brand-white whitespace-nowrap">
													{formatLempiras(item.monto_pagado)}
												</td>
												<td className="py-3 px-3 whitespace-nowrap">
													{getEstadoBadge(item.estado)}
												</td>
												<td className="py-3 px-3 text-right whitespace-nowrap">
													<button
														type="button"
														onClick={() => setSelectedPayment(item)}
														className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs hover:border-brand-primary transition-colors cursor-pointer"
														title="Ver detalles del pago"
													>
														<Eye size={14} /> Inspeccionar
													</button>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>
				)}

				{/* Paginación integrada en la tarjeta */}
				<CrudPagination
					page={page}
					hasPrevious={hasPrevious}
					hasNext={hasNext}
					loading={loading}
					onPrevious={() => setPage((p) => Math.max(1, p - 1))}
					onNext={() => setPage((p) => p + 1)}
				/>
			</div>

			{/* Modal de Detalle de Pago */}
			{selectedPayment && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
					<div className="bg-brand-surface border border-brand-divider rounded-2xl max-w-lg w-full p-6 shadow-2xl relative overflow-hidden">
						<div className="flex items-center justify-between pb-4 border-b border-brand-divider">
							<div className="flex items-center gap-2.5">
								<div className="p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20">
									<Banknote size={20} />
								</div>
								<div>
									<h3 className="text-lg font-bold text-brand-white">
										Detalle de Pago #{selectedPayment.id_pago}
									</h3>
									<p className="text-xs text-brand-muted font-mono">
										{selectedPayment.codigo_pago}
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={() => setSelectedPayment(null)}
								className="text-brand-muted hover:text-brand-white p-1 rounded-lg hover:bg-brand-glass transition-colors cursor-pointer"
							>
								<X size={18} />
							</button>
						</div>

						<div className="py-5 space-y-4">
							<div className="grid grid-cols-2 gap-3 bg-brand-bg/50 p-3.5 rounded-xl border border-brand-glass">
								<div>
									<span className="text-xs text-brand-muted block">Monto Total</span>
									<span className="text-lg font-bold text-brand-white">
										{formatLempiras(selectedPayment.monto_pagado)}
									</span>
								</div>
								<div>
									<span className="text-xs text-brand-muted block">Estado Transacción</span>
									<div className="mt-1">{getEstadoBadge(selectedPayment.estado)}</div>
								</div>
							</div>

							<div className="space-y-2.5 text-sm">
								<div className="flex justify-between py-1.5 border-b border-brand-divider/40">
									<span className="text-brand-muted">Factura Asociada:</span>
									<span className="font-mono font-medium text-brand-white">
										Factura #{selectedPayment.id_factura}
									</span>
								</div>
								<div className="flex justify-between py-1.5 border-b border-brand-divider/40">
									<span className="text-brand-muted">Método de Pago:</span>
									<span className="font-medium text-brand-white">
										{getMetodoPagoLabel(selectedPayment.id_metodo_pago)}
									</span>
								</div>
								<div className="flex justify-between py-1.5 border-b border-brand-divider/40">
									<span className="text-brand-muted">Fecha de Registro:</span>
									<span className="text-brand-white text-xs">
										{new Date(selectedPayment.fecha_emision).toLocaleString("es-HN")}
									</span>
								</div>
							</div>

							{/* Detalles de Tarjeta (si aplica) */}
							{selectedPayment.detalles_pagos_tarjetas &&
							selectedPayment.detalles_pagos_tarjetas.length > 0 ? (
								<div className="mt-4 pt-4 border-t border-brand-divider">
									<h4 className="text-xs font-semibold uppercase tracking-wider text-brand-primary flex items-center gap-1.5 mb-3">
										<CreditCard size={14} /> Autorización de Tarjeta
									</h4>
									<div className="space-y-2">
										{selectedPayment.detalles_pagos_tarjetas.map((det, idx) => (
											<div
												key={det.id_detalles_pagos_tarjetas || idx}
												className="bg-brand-bg border border-brand-glass rounded-xl p-3 flex items-center justify-between"
											>
												<div className="flex items-center gap-2">
													<ShieldCheck size={16} className="text-emerald-400" />
													<span className="text-xs text-brand-muted">
														Cód. Autorización:
													</span>
												</div>
												<span className="font-mono font-semibold text-brand-white text-sm">
													{det.codigo_autorizacion}
												</span>
											</div>
										))}
									</div>
								</div>
							) : null}
						</div>

						<div className="pt-4 border-t border-brand-divider flex justify-end">
							<button
								type="button"
								onClick={() => setSelectedPayment(null)}
								className="px-4 py-2 rounded-xl bg-brand-surface border border-brand-divider text-xs text-brand-white hover:border-brand-primary transition-colors cursor-pointer"
							>
								Cerrar
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
