import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Clock,
	FileText,
	Loader2,
	Pencil,
	Plus,
	RefreshCw,
	Search,
	ShoppingBag,
	Trash2,
	Truck,
	X,
	XCircle,
} from "lucide-react";
import { useAdminOrders } from "../../hooks/useAdminOrders";
import { ESTADOS_PEDIDO } from "../../schemas/order.schema";

export function AdminOrdersPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		entregaForm,
		onSubmit,
		handleSelectInvoice,
		invoices,
		loadingOptions,
		getInvoiceLabel,
		invoiceItems,
		estadoFilter,
		setEstadoFilter,
		stats,
		search,
		setSearch,
		editingId,
		page,
		setPage,
		hasNext,
		hasPrevious,
		loading,
		deletingId,
		error,
		successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar,
		filtered,
	} = useAdminOrders();

	const getEstadoBadge = (estado: string) => {
		switch (estado) {
			case "Pendiente":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400 whitespace-nowrap shrink-0">
						<Clock size={13} />
						Pendiente
					</span>
				);
			case "Atrasado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 border border-red-500/30 text-red-400 whitespace-nowrap shrink-0">
						<AlertCircle size={13} />
						Atrasado
					</span>
				);
			case "Completado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 whitespace-nowrap shrink-0">
						<CheckCircle2 size={13} />
						Completado
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted whitespace-nowrap shrink-0">
						<XCircle size={13} />
						Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted whitespace-nowrap shrink-0">
						{estado}
					</span>
				);
		}
	};

	const { onChange: onFacturaChange, ...facturaRegisterProps } = register("id_factura");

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
						Administra las órdenes de compra asociadas a facturas, verificación de productos y despacho logístico.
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

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
				{/* Formulario Lateral */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-6">
					<div className="flex items-center justify-between">
						<h2 className="text-lg font-semibold text-brand-white">
							{editingId ? `Editar Pedido #${editingId}` : "Nuevo Pedido"}
						</h2>
						{editingId && (
							<button
								type="button"
								onClick={resetForm}
								className="text-brand-muted hover:text-brand-white cursor-pointer"
								title="Cancelar edición"
							>
								<X size={18} />
							</button>
						)}
					</div>

					<form onSubmit={onSubmit} className="space-y-4" noValidate>
						{/* Factura Asociada */}
						<div>
							<label htmlFor="pedido-factura" className="block text-sm font-medium text-brand-white mb-1.5">
								Factura asociada *
							</label>
							<select
								id="pedido-factura"
								disabled={isSubmitting || loadingOptions}
								{...facturaRegisterProps}
								onChange={(e) => {
									onFacturaChange(e);
									handleSelectInvoice(e.target.value);
								}}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60 cursor-pointer"
							>
								<option value="">
									{loadingOptions ? "Cargando facturas..." : "Selecciona una factura..."}
								</option>
								{invoices.map((inv) => (
									<option key={inv.id_factura} value={String(inv.id_factura)}>
										{getInvoiceLabel(inv.id_factura)}
									</option>
								))}
							</select>
							{fieldErrors.id_factura && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_factura.message}</p>
							)}
						</div>

						{/* Fechas: Emisión y Completación */}
						<div className="grid grid-cols-2 gap-3">
							<div>
								<label htmlFor="pedido-fecha-e" className="block text-xs font-medium text-brand-white mb-1">
									Fecha emisión *
								</label>
								<input
									id="pedido-fecha-e"
									type="date"
									disabled={isSubmitting}
									{...register("fecha_emision")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.fecha_emision && (
									<p className="text-[11px] text-red-400 mt-1">{fieldErrors.fecha_emision.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="pedido-fecha-c" className="block text-xs font-medium text-brand-white mb-1">
									Fecha completación
								</label>
								<input
									id="pedido-fecha-c"
									type="date"
									disabled={isSubmitting}
									{...register("fecha_completacion")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.fecha_completacion && (
									<p className="text-[11px] text-red-400 mt-1">{fieldErrors.fecha_completacion.message}</p>
								)}
							</div>
						</div>

						{/* Productos de la Factura Seleccionada (Solo Lectura) */}
						<div className="border border-brand-divider rounded-xl p-4 bg-brand-bg/40 space-y-3">
							<div className="flex items-center justify-between">
								<h3 className="text-xs font-semibold uppercase tracking-wider text-brand-primary flex items-center gap-1.5">
									<FileText size={14} /> Productos de la Factura ({invoiceItems.length})
								</h3>
							</div>

							{invoiceItems.length > 0 ? (
								<div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
									{invoiceItems.map((item, idx) => (
										<div
											key={`${item.id_producto}-${idx}`}
											className="bg-brand-surface/60 border border-brand-divider/40 rounded-lg p-2.5 flex items-center justify-between gap-2"
										>
											<div className="truncate">
												<p className="font-semibold text-brand-white truncate">
													{item.producto_nombre}
												</p>
												<p className="text-[11px] text-brand-muted mt-0.5">
													{item.cantidad} x L. {item.precio_unitario.toFixed(2)}
													{item.monto_descuento > 0 && (
														<span className="text-amber-400 ml-1">
															(-L. {item.monto_descuento.toFixed(2)})
														</span>
													)}
												</p>
											</div>
											<div className="text-right shrink-0">
												<span className="font-mono font-bold text-emerald-400 block text-xs">
													L. {item.subtotal_final.toFixed(2)}
												</span>
											</div>
										</div>
									))}
								</div>
							) : (
								<p className="text-xs text-brand-muted text-center py-2">
									Selecciona una factura para visualizar sus productos.
								</p>
							)}
						</div>

						{/* Desglose Financiero de la Factura */}
						<div className="space-y-3 pt-1">
							<div className="grid grid-cols-2 gap-3">
								<div>
									<label htmlFor="pedido-subtotal" className="block text-xs font-medium text-brand-white mb-1">
										Subtotal (L.) *
									</label>
									<input
										id="pedido-subtotal"
										type="number"
										step="0.0001"
										disabled={isSubmitting}
										{...register("subtotal")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
								</div>

								<div>
									<label htmlFor="pedido-descuentos" className="block text-xs font-medium text-brand-white mb-1">
										Descuentos (L.)
									</label>
									<input
										id="pedido-descuentos"
										type="number"
										step="0.0001"
										disabled={isSubmitting}
										{...register("descuentos")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div>
									<label htmlFor="pedido-isv" className="block text-xs font-medium text-brand-white mb-1">
										Monto ISV (15%)
									</label>
									<input
										id="pedido-isv"
										type="number"
										step="0.0001"
										disabled={isSubmitting}
										{...register("monto_isv")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
								</div>

								<div>
									<label htmlFor="pedido-total" className="block text-xs font-medium text-brand-white mb-1">
										Total Final (L.) *
									</label>
									<input
										id="pedido-total"
										type="number"
										step="0.0001"
										disabled={isSubmitting}
										{...register("total")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-primary font-bold focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
								</div>
							</div>
						</div>

						{/* Opciones: Entrega Domicilio */}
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

						{/* Estado del Pedido */}
						<div>
							<label htmlFor="pedido-estado" className="block text-sm font-medium text-brand-white mb-1.5">
								Estado del Pedido *
							</label>
							<select
								id="pedido-estado"
								disabled={isSubmitting}
								{...register("estado")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60 cursor-pointer"
							>
								{ESTADOS_PEDIDO.map((est) => (
									<option key={est} value={est}>
										{est}
									</option>
								))}
							</select>
							{fieldErrors.estado && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.estado.message}</p>
							)}
						</div>

						{/* Botones de Acción */}
						<div className="pt-2 flex items-center gap-3">
							<button
								type="submit"
								disabled={isSubmitting}
								className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSubmitting ? (
									<Loader2 size={16} className="animate-spin" />
								) : editingId ? (
									<Pencil size={16} />
								) : (
									<Plus size={16} />
								)}
								<span>{editingId ? "Guardar Cambios" : "Registrar Pedido"}</span>
							</button>

							{editingId && (
								<button
									type="button"
									onClick={resetForm}
									disabled={isSubmitting}
									className="px-4 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
								>
									Cancelar
								</button>
							)}
						</div>
					</form>
				</div>

				{/* Tabla de Pedidos */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					{/* Buscador y Filtro por Estado */}
					<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
						<div className="relative flex-1">
							<Search
								size={16}
								className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
							/>
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por ID, factura, estado o total..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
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
								<tr className="border-b border-brand-divider text-brand-muted text-xs uppercase tracking-wider">
									<th className="py-3 px-3">ID / Factura</th>
									<th className="py-3 px-3">Fechas</th>
									<th className="py-3 px-3">Total</th>
									<th className="py-3 px-3">Envío</th>
									<th className="py-3 px-3">Estado</th>
									<th className="py-3 px-3 text-right">Acciones</th>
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
									filtered.map((item) => (
										<tr
											key={item.id_pedido}
											className="hover:bg-brand-glass/30 transition-colors group"
										>
											{/* ID Pedido y Factura */}
											<td className="py-3.5 px-3">
												<span className="font-mono font-semibold text-brand-white block">
													Pedido #{item.id_pedido}
												</span>
												<span className="text-[11px] text-brand-muted block truncate max-w-35">
													{getInvoiceLabel(item.id_factura)}
												</span>
											</td>

											{/* Fechas */}
											<td className="py-3.5 px-3 text-xs">
												<span className="text-brand-white block">
													Emisión: {item.fecha_emision ? item.fecha_emision.split("T")[0] : "-"}
												</span>
												{item.fecha_completacion && (
													<span className="text-emerald-400 block text-[11px]">
														Comp: {item.fecha_completacion.split("T")[0]}
													</span>
												)}
											</td>

											{/* Total */}
											<td className="py-3.5 px-3">
												<span className="font-mono font-bold text-brand-primary block">
													L. {Number(item.total).toFixed(2)}
												</span>
												{Number(item.descuentos) > 0 && (
													<span className="text-[10px] text-amber-400 block">
														Desc: L. {Number(item.descuentos).toFixed(2)}
													</span>
												)}
											</td>

											{/* Entrega a Domicilio */}
											<td className="py-3.5 px-3">
												{item.entrega_domicilio ? (
													<span className="inline-flex items-center gap-1 text-[11px] text-blue-400 font-medium px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 whitespace-nowrap shrink-0">
														<Truck size={12} /> Domicilio
													</span>
												) : (
													<span className="text-[11px] text-brand-muted whitespace-nowrap shrink-0">
														Retiro
													</span>
												)}
											</td>

											{/* Estado Badge */}
											<td className="py-3.5 px-3">{getEstadoBadge(item.estado)}</td>

											{/* Acciones */}
											<td className="py-3.5 px-3 text-right">
												<div className="flex items-center justify-end gap-1.5">
													<button
														type="button"
														onClick={() => handleEdit(item)}
														className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
														title="Editar pedido"
													>
														<Pencil size={15} />
													</button>
													<button
														type="button"
														onClick={() => handleDelete(item.id_pedido)}
														disabled={deletingId === item.id_pedido}
														className="p-1.5 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
														title="Eliminar pedido"
													>
														{deletingId === item.id_pedido ? (
															<Loader2 size={15} className="animate-spin" />
														) : (
															<Trash2 size={15} />
														)}
													</button>
												</div>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					{/* Paginación */}
					<div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-brand-divider text-xs text-brand-muted">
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
