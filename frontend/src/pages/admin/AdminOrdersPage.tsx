import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Clock,
	FileText,
	Info,
	Loader2,
	Pencil,
	RefreshCw,
	Search,
	ShoppingBag,
	Truck,
	X,
	XCircle,
} from "lucide-react";
import { useAdminOrders } from "../../hooks/useAdminOrders";

export function AdminOrdersPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		estadoForm,
		entregaForm,
		onSubmit,
		selectedOrder,
		invoiceItems,
		getInvoiceLabel,
		getInvoiceParts,
		estadoFilter,
		setEstadoFilter,
		ESTADOS_PEDIDO,
		stats,
		search,
		setSearch,
		editingId,
		page,
		setPage,
		hasNext,
		hasPrevious,
		loading,
		error,
		successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		recargar,
		filtered,
	} = useAdminOrders();

	const getEstadoBadge = (estado: string) => {
		switch (estado) {
			case "Pendiente":
				return (
					<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 whitespace-nowrap shrink-0">
						<Clock size={12} />
						Pendiente
					</span>
				);
			case "Atrasado":
				return (
					<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-500/10 border border-red-500/30 text-red-400 whitespace-nowrap shrink-0">
						<AlertCircle size={12} />
						Atrasado
					</span>
				);
			case "Completado":
				return (
					<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 whitespace-nowrap shrink-0">
						<CheckCircle2 size={12} />
						Completado
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted whitespace-nowrap shrink-0">
						<XCircle size={12} />
						Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted whitespace-nowrap shrink-0">
						{estado}
					</span>
				);
		}
	};

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado Principal */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<ShoppingBag size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">
							Panel Administrativo - Ventas
						</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Gestión de Pedidos</h1>
					<p className="text-brand-muted text-sm mt-1">
						Monitorea las órdenes de compra generadas desde la tienda web, audita productos y actualiza el estado de procesamiento.
					</p>
				</div>

				<button
					type="button"
					onClick={recargar}
					disabled={loading}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary transition-colors disabled:opacity-50 cursor-pointer"
				>
					<RefreshCw size={14} className={loading ? "animate-spin" : ""} />
					<span>Actualizar</span>
				</button>
			</div>

			{/* Tarjetas KPI de Resumen */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shrink-0">
						<ShoppingBag size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Pedidos Totales</p>
						<p className="text-xl font-bold text-brand-white">{stats.total}</p>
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
						<AlertCircle size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Atrasados</p>
						<p className="text-xl font-bold text-brand-white">{stats.atrasados}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
						<CheckCircle2 size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Completados</p>
						<p className="text-xl font-bold text-brand-white">{stats.completados}</p>
					</div>
				</div>
			</div>

			{/* Alertas de Feedback */}
			{error && (
				<div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3 text-sm text-red-300">
					<div className="flex items-center gap-2.5">
						<AlertCircle size={18} className="shrink-0 text-red-400" />
						<span>{error}</span>
					</div>
					<button
						type="button"
						onClick={clearMessages}
						className="text-red-300/80 hover:text-red-200 cursor-pointer"
					>
						<X size={16} />
					</button>
				</div>
			)}

			{successMsg && (
				<div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-sm text-emerald-300">
					<div className="flex items-center gap-2.5">
						<CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
						<span>{successMsg}</span>
					</div>
					<button
						type="button"
						onClick={clearMessages}
						className="text-emerald-300/80 hover:text-emerald-200 cursor-pointer"
					>
						<X size={16} />
					</button>
				</div>
			)}

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
			
				<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 shadow-xl space-y-5">
					{editingId && selectedOrder ? (
						<>
							<div className="flex items-center justify-between border-b border-brand-divider pb-4">
								<div>
									<h2 className="text-lg font-semibold text-brand-white flex items-center gap-2">
										<Pencil size={18} className="text-brand-primary" />
										Editar Pedido #{selectedOrder.id_pedido}
									</h2>
									<p className="text-xs text-brand-muted mt-0.5 break-all">
										{getInvoiceLabel(selectedOrder.id_factura)}
									</p>
								</div>
								<button
									type="button"
									onClick={resetForm}
									className="text-brand-muted hover:text-brand-white cursor-pointer p-1"
									title="Cerrar edición"
								>
									<X size={18} />
								</button>
							</div>

						
							<form onSubmit={onSubmit} className="space-y-4" noValidate>
								<div>
									<label
										htmlFor="pedido-estado"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Estado del Pedido *
									</label>
									<select
										id="pedido-estado"
										disabled={isSubmitting}
										{...register("estado")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors cursor-pointer disabled:opacity-60"
									>
										{ESTADOS_PEDIDO.map((est) => (
											<option key={est} value={est}>
												{est}
											</option>
										))}
									</select>
									{fieldErrors.estado && (
										<p className="text-xs text-red-400 mt-1.5">
											{fieldErrors.estado.message}
										</p>
									)}
								</div>

								<div>
									<label
										htmlFor="pedido-fecha-c"
										className="block text-xs font-medium text-brand-white mb-1"
									>
										Fecha completación {estadoForm === "Completado" ? "*" : "(Solo si está Completado)"}
									</label>
									<input
										id="pedido-fecha-c"
										type="date"
										disabled={isSubmitting || estadoForm !== "Completado"}
										{...register("fecha_completacion")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-40"
									/>
									{fieldErrors.fecha_completacion && (
										<p className="text-xs text-red-400 mt-1.5">
											{fieldErrors.fecha_completacion.message}
										</p>
									)}
								</div>

								<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
									<div>
										<p className="text-sm font-medium text-brand-white flex items-center gap-1.5">
											<Truck size={15} className="text-brand-primary" /> Entrega a Domicilio
										</p>
										<p className="text-xs text-brand-muted">
											{entregaForm ? "Requiere envío asignado" : "Entrega presencial/retiro"}
										</p>
									</div>
									<label className="inline-flex items-center cursor-pointer">
										<input
											type="checkbox"
											disabled={isSubmitting}
											{...register("entrega_domicilio")}
											className="sr-only peer"
										/>
										<div className="relative w-11 h-6 bg-brand-surface rounded-full peer peer-checked:bg-brand-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-brand-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
									</label>
								</div>

								<div className="pt-2 flex items-center gap-2">
									<button
										type="submit"
										disabled={isSubmitting}
										className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-4 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
									>
										{isSubmitting ? (
											<Loader2 size={16} className="animate-spin" />
										) : (
											<Pencil size={16} />
										)}
										<span>Guardar Cambios</span>
									</button>
									<button
										type="button"
										onClick={resetForm}
										disabled={isSubmitting}
										className="px-3.5 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
									>
										Cancelar
									</button>
								</div>
							</form>

							<div className="pt-4 border-t border-brand-divider space-y-4">
								<h3 className="text-xs font-semibold uppercase tracking-wider text-brand-primary flex items-center gap-1.5">
									<FileText size={15} /> Detalle del Pedido y Productos
								</h3>

								<div className="bg-brand-bg/50 border border-brand-glass rounded-xl p-3.5 text-xs space-y-1.5 font-mono">
									<div className="flex justify-between text-brand-muted">
										<span>Fecha emisión:</span>
										<span className="text-brand-white font-sans">
											{selectedOrder.fecha_emision ? selectedOrder.fecha_emision.split("T")[0] : "-"}
										</span>
									</div>
									<div className="flex justify-between text-brand-muted">
										<span>Subtotal:</span>
										<span className="text-brand-white">L. {Number(selectedOrder.subtotal).toFixed(2)}</span>
									</div>
									{Number(selectedOrder.descuentos) > 0 && (
										<div className="flex justify-between text-amber-400">
											<span>Descuentos:</span>
											<span>- L. {Number(selectedOrder.descuentos).toFixed(2)}</span>
										</div>
									)}
									<div className="flex justify-between text-brand-muted">
										<span>Monto ISV (15%):</span>
										<span className="text-brand-white">L. {Number(selectedOrder.monto_isv).toFixed(2)}</span>
									</div>
									<div className="flex justify-between text-sm font-bold text-brand-primary pt-1.5 border-t border-brand-divider">
										<span>Total Final:</span>
										<span>L. {Number(selectedOrder.total).toFixed(2)}</span>
									</div>
								</div>

							
								<div>
									<p className="text-xs font-medium text-brand-muted mb-2">
										Productos incluidos en el pedido ({invoiceItems.length}):
									</p>
									{invoiceItems.length > 0 ? (
										<div className="space-y-2 max-h-48 overflow-y-auto pr-1">
											{invoiceItems.map((item, idx) => (
												<div
													key={`${item.id_producto}-${idx}`}
													className="bg-brand-bg/40 border border-brand-glass rounded-xl p-2.5 text-xs flex items-center justify-between gap-2"
												>
													<div className="truncate flex-1">
														<p className="font-medium text-brand-white truncate">
															{item.producto_nombre}
														</p>
														<p className="text-[11px] text-brand-muted">
															{item.cantidad} x L. {item.precio_unitario.toFixed(2)}
															{item.monto_descuento > 0 && (
																<span className="text-amber-400 ml-1">
																	(-L. {item.monto_descuento.toFixed(2)})
																</span>
															)}
														</p>
													</div>
													<span className="font-mono font-semibold text-brand-primary shrink-0">
														L. {item.subtotal_final.toFixed(2)}
													</span>
												</div>
											))}
										</div>
									) : (
										<p className="text-xs text-brand-muted italic py-2 text-center bg-brand-bg/20 rounded-xl">
											No hay productos registrados en este pedido.
										</p>
									)}
								</div>
							</div>
						</>
					) : (
						<div className="py-12 px-4 text-center text-brand-muted space-y-3">
							<div className="p-4 rounded-2xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 w-16 h-16 mx-auto flex items-center justify-center">
								<Info size={32} />
							</div>
							<h3 className="text-base font-semibold text-brand-white">
								Gestión y Auditoría de Pedidos
							</h3>
							<p className="text-xs text-brand-muted leading-relaxed max-w-xs mx-auto">
								Los pedidos se crean automáticamente cuando los clientes completan su orden en la tienda web.
							</p>
							<div className="pt-2 text-xs text-brand-primary bg-brand-bg/40 p-3 rounded-xl border border-brand-glass flex items-start gap-2 text-left">
								<Pencil size={15} className="shrink-0 mt-0.5 text-brand-primary" />
								<span>
									Haz clic en el botón de <strong>Editar</strong> de cualquier pedido en la tabla para actualizar su estado o revisar su desglose de productos.
								</span>
							</div>
						</div>
					)}
				</div>

				{/* Tabla Principal de Pedidos */}
				<div className="lg:col-span-8 bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 shadow-xl">
				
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
								placeholder="Buscar por ID, factura, cliente, estado o total..."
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
								{ESTADOS_PEDIDO.map((est) => (
									<option key={est} value={est}>
										{est}
									</option>
								))}
							</select>
						</div>
					</div>

					{/* Tabla de Resultados */}
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted text-[11px] uppercase tracking-wider">
									<th className="py-3 px-2">ID / Factura</th>
									<th className="py-3 px-2">Fechas</th>
									<th className="py-3 px-2">Total</th>
									<th className="py-3 px-2">Envío</th>
									<th className="py-3 px-2">Estado</th>
									<th className="py-3 px-2 text-right">Editar</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/50">
								{loading ? (
									<tr>
										<td colSpan={6} className="py-12 text-center text-brand-muted">
											<div className="inline-flex items-center gap-2">
												<Loader2 size={18} className="animate-spin text-brand-primary" />
												<span>Cargando pedidos...</span>
											</div>
										</td>
									</tr>
								) : filtered.length === 0 ? (
									<tr>
										<td colSpan={6} className="py-12 text-center text-brand-muted">
											<ShoppingBag size={32} className="mx-auto mb-2 opacity-50" />
											<p>No se encontraron pedidos.</p>
										</td>
									</tr>
								) : (
									filtered.map((item) => {
										const invoiceInfo = getInvoiceParts(item.id_factura);
										const numeroCorto = invoiceInfo.numero.replace(/^Factura\s*#?/i, "");

										return (
											<tr
												key={item.id_pedido}
												className="hover:bg-brand-glass/30 transition-colors group"
											>
												{/* ID Pedido y Número de Factura */}
												<td className="py-3 px-2">
													<span className="font-mono font-semibold text-xs text-brand-white block">
														Pedido #{item.id_pedido}
													</span>
													<span
														className="font-mono text-[11px] text-brand-muted block whitespace-nowrap"
														title={invoiceInfo.numero}
													>
														{numeroCorto}
													</span>
													{invoiceInfo.cliente && (
														<span className="text-[11px] text-brand-muted/80 block truncate max-w-36">
															{invoiceInfo.cliente}
														</span>
													)}
												</td>

												{/* Fechas */}
												<td className="py-3 px-2 text-[11px] whitespace-nowrap">
													<span className="text-brand-white block" title="Fecha de emisión">
														Emi: {item.fecha_emision ? item.fecha_emision.split("T")[0] : "-"}
													</span>
													{item.fecha_completacion && (
														<span className="text-emerald-400 block" title="Fecha de completación">
															Com: {item.fecha_completacion.split("T")[0]}
														</span>
													)}
												</td>

												{/* Total */}
												<td className="py-3 px-2 whitespace-nowrap">
													<span className="font-mono font-bold text-xs text-brand-primary block">
														L. {Number(item.total).toFixed(2)}
													</span>
													{Number(item.descuentos) > 0 && (
														<span className="text-[10px] text-amber-400 block">
															-L. {Number(item.descuentos).toFixed(2)}
														</span>
													)}
												</td>

											
												<td className="py-3 px-2 whitespace-nowrap">
													{item.entrega_domicilio ? (
														<span className="inline-flex items-center gap-1 text-[11px] text-blue-400 font-medium px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
															<Truck size={12} /> Domicilio
														</span>
													) : (
														<span className="text-[11px] text-brand-muted">Retiro</span>
													)}
												</td>

											
												<td className="py-3 px-2">{getEstadoBadge(item.estado)}</td>

												
												<td className="py-3 px-2 text-right">
													<div className="flex items-center justify-end">
														<button
															type="button"
															onClick={() => handleEdit(item)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
															title="Editar estado e inspeccionar pedido"
														>
															<Pencil size={15} />
														</button>
													</div>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>

					{/* Paginación */}
					<div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-brand-divider text-xs text-brand-muted">
						<span>
							Página <strong className="text-brand-white">{page}</strong>
						</span>

						<div className="flex items-center gap-2">
							<button
								type="button"
								disabled={!hasPrevious || loading}
								onClick={() => setPage((p) => Math.max(1, p - 1))}
								className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
							>
								<ChevronLeft size={14} /> Anterior
							</button>
							<button
								type="button"
								disabled={!hasNext || loading}
								onClick={() => setPage((p) => p + 1)}
								className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
							>
								Siguiente <ChevronRight size={14} />
							</button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
