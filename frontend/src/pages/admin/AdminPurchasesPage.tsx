import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Eye,
	Loader2,
	Package,
	Plus,
	RefreshCw,
	Search,
	ShoppingBag,
	Trash2,
	Truck,
	X,
} from "lucide-react";
import { useAdminPurchases } from "../../hooks/useAdminPurchases";

export function AdminPurchasesPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
		filtered,
		totalCount,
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
		resetForm,
		recargar,
		suppliers,
		products,
		loadingLookups,
		getSupplierLabel,
		getProductLabel,
		lineItems,
		currentItem,
		setCurrentItem,
		handleSelectProduct,
		addLineItem,
		removeLineItem,
		subtotalGlobal,
		montoIsvGlobal,
		totalGlobal,
		selectedPurchase,
		setSelectedPurchase,
	} = useAdminPurchases();

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<ShoppingBag size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Gestión de Inventario</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Compras a Proveedores</h1>
					<p className="text-brand-muted text-sm mt-1">
						Registro de órdenes de compra maestro-detalle, entrada de stock e historial de facturación de proveedores.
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

			{/* Alertas */}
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
				{/* Formulario Maestro-Detalle */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-5">
					<div className="flex items-center justify-between pb-3 border-b border-brand-divider">
						<h2 className="text-lg font-semibold text-brand-white">Registrar Orden de Compra</h2>
						{lineItems.length > 0 && (
							<button
								type="button"
								onClick={resetForm}
								className="text-xs text-brand-muted hover:text-brand-white flex items-center gap-1 transition-colors cursor-pointer"
							>
								<X size={14} /> Limpiar Formulario
							</button>
						)}
					</div>

					<form onSubmit={onSubmit} className="space-y-4" noValidate>
						{/* Encabezado: Proveedor y Número de Compra */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div>
								<label htmlFor="compra-proveedor" className="block text-sm font-medium text-brand-white mb-1.5">
									Proveedor *
								</label>
								<select
									id="compra-proveedor"
									disabled={isSubmitting || loadingLookups}
									{...register("id_proveedor")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2.5 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									<option value="">-- Selecciona proveedor --</option>
									{suppliers.map((s) => (
										<option key={s.id_proveedor} value={s.id_proveedor}>
											{s.nombre} (RTN: {s.rtn})
										</option>
									))}
								</select>
								{fieldErrors.id_proveedor && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_proveedor.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="compra-numero" className="block text-sm font-medium text-brand-white mb-1.5">
									No. Factura / Comprobante *
								</label>
								<input
									id="compra-numero"
									type="text"
									placeholder="ej. FAC-2026-0041"
									disabled={isSubmitting}
									{...register("numero_compra")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.numero_compra && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.numero_compra.message}</p>
								)}
							</div>
						</div>

						{/* Constructor de Ítems */}
						<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-4 space-y-3">
							<span className="block text-xs font-semibold uppercase tracking-wider text-brand-primary">
								Agregar Producto a la Compra
							</span>

							<div className="space-y-3">
								<div>
									<label htmlFor="item-producto" className="block text-[11px] text-brand-muted mb-1">
										Producto
									</label>
									<select
										id="item-producto"
										value={currentItem.id_producto}
										onChange={(e) => handleSelectProduct(e.target.value)}
										className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
									>
										<option value="">-- Selecciona producto --</option>
										{products.map((p) => (
											<option key={p.id_producto} value={p.id_producto}>
												{p.modelo} (SKU: {p.codigo_sku})
											</option>
										))}
									</select>
								</div>

								<div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
									<div>
										<label htmlFor="item-cantidad" className="block text-[11px] text-brand-muted mb-1">
											Cantidad
										</label>
										<input
											id="item-cantidad"
											type="number"
											min="1"
											value={currentItem.cantidad}
											onChange={(e) => setCurrentItem((prev) => ({ ...prev, cantidad: e.target.value }))}
											className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
										/>
									</div>

									<div>
										<label htmlFor="item-precio" className="block text-[11px] text-brand-muted mb-1">
											Precio Costo (L.)
										</label>
										<input
											id="item-precio"
											type="number"
											step="0.01"
											min="0"
											placeholder="0.00"
											value={currentItem.precio_compra}
											onChange={(e) => setCurrentItem((prev) => ({ ...prev, precio_compra: e.target.value }))}
											className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
										/>
									</div>

									<div className="col-span-2 sm:col-span-1">
										<button
											type="button"
											onClick={addLineItem}
											disabled={!currentItem.id_producto || !currentItem.cantidad || !currentItem.precio_compra}
											className="w-full inline-flex items-center justify-center gap-1.5 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-xs font-semibold py-2 px-3 rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
										>
											<Plus size={14} /> Añadir Ítem
										</button>
									</div>
								</div>
							</div>
						</div>

						{/* Lista de Ítems Agregados */}
						{lineItems.length > 0 ? (
							<div className="space-y-2">
								<span className="block text-xs font-medium text-brand-muted">
									Detalle de Productos ({lineItems.length})
								</span>
								<div className="overflow-x-auto max-h-48 overflow-y-auto border border-brand-divider rounded-xl">
									<table className="w-full text-left text-xs">
										<thead className="bg-brand-bg/80 sticky top-0 text-brand-muted">
											<tr className="border-b border-brand-divider">
												<th className="py-2 px-3">Producto</th>
												<th className="py-2 px-3 text-center">Cant.</th>
												<th className="py-2 px-3 text-right">Precio</th>
												<th className="py-2 px-3 text-right">Subtotal</th>
												<th className="py-2 px-2"></th>
											</tr>
										</thead>
										<tbody className="divide-y divide-brand-divider/40">
											{lineItems.map((item, index) => (
												<tr key={index} className="hover:bg-brand-bg/40">
													<td className="py-2 px-3 font-medium text-brand-white">
														{getProductLabel(Number(item.id_producto))}
													</td>
													<td className="py-2 px-3 text-center text-brand-muted">{item.cantidad}</td>
													<td className="py-2 px-3 text-right text-brand-muted">
														L. {Number(item.precio_compra).toFixed(2)}
													</td>
													<td className="py-2 px-3 text-right font-semibold text-brand-white">
														L. {item.subtotal.toFixed(2)}
													</td>
													<td className="py-2 px-2 text-center">
														<button
															type="button"
															onClick={() => removeLineItem(index)}
															className="text-brand-muted hover:text-red-400 p-1 transition-colors cursor-pointer"
														>
															<Trash2 size={13} />
														</button>
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>
						) : (
							<div className="py-4 text-center border border-dashed border-brand-divider rounded-xl text-xs text-brand-muted">
								No has agregado productos a esta compra.
							</div>
						)}

						{fieldErrors.detalles_compras && (
							<p className="text-xs text-red-400 mt-1">{fieldErrors.detalles_compras.message}</p>
						)}

						{/* Resumen Financiero */}
						<div className="bg-brand-bg/80 border border-brand-divider rounded-xl p-3.5 space-y-1.5 text-xs">
							<div className="flex justify-between text-brand-muted">
								<span>Subtotal:</span>
								<span className="font-mono text-brand-white">L. {subtotalGlobal.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-brand-muted">
								<span>ISV (15%):</span>
								<span className="font-mono text-brand-white">L. {montoIsvGlobal.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-sm font-bold text-brand-white pt-1 border-t border-brand-divider">
								<span>Total Compra:</span>
								<span className="font-mono text-brand-primary">L. {totalGlobal.toFixed(2)}</span>
							</div>
						</div>

						{/* Botón Guardar */}
						<div className="pt-2">
							<button
								type="submit"
								disabled={isSubmitting || lineItems.length === 0}
								className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-50 cursor-pointer"
							>
								{isSubmitting ? (
									<Loader2 size={16} className="animate-spin" />
								) : (
									<ShoppingBag size={16} />
								)}
								<span>{isSubmitting ? "Registrando compra..." : "Registrar Compra"}</span>
							</button>
						</div>
					</form>
				</div>

				{/* Tabla de Historial de Compras */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por no. factura o proveedor..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total: {totalCount} órdenes</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando historial de compras...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">No. Factura</th>
										<th className="py-3 px-3">Proveedor / Fecha</th>
										<th className="py-3 px-3 text-right">Total</th>
										<th className="py-3 px-3 text-right">Detalle</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id_compra} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="font-semibold text-brand-white">{item.numero_compra}</div>
													<div className="text-[11px] text-brand-muted">ID #{item.id_compra}</div>
												</td>
												<td className="py-3.5 px-3 text-xs">
													<div className="font-semibold text-brand-white flex items-center gap-1">
														<Truck size={12} className="text-brand-primary shrink-0" />
														<span>{getSupplierLabel(item.id_proveedor)}</span>
													</div>
													<div className="text-brand-muted mt-0.5">
														{new Date(item.fecha_compra).toLocaleDateString("es-HN", {
															year: "numeric",
															month: "short",
															day: "numeric",
														})}
													</div>
												</td>
												<td className="py-3.5 px-3 text-right font-mono font-bold text-brand-primary text-xs">
													L. {Number(item.total).toFixed(2)}
												</td>
												<td className="py-3.5 px-3 text-right">
													<button
														type="button"
														onClick={() => setSelectedPurchase(item)}
														className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
														title="Ver detalle de compra"
													>
														<Eye size={16} />
													</button>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={4} className="py-10 text-center text-brand-muted">
												No hay órdenes de compra registradas.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					)}

					{/* Paginación */}
					<div className="flex items-center justify-between pt-5 mt-4 border-t border-brand-divider text-sm">
						<span className="text-xs text-brand-muted">Página {page}</span>
						<div className="flex gap-2">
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

			{/* Modal para detalle compra*/}
			{selectedPurchase && (
				<div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
					<div className="bg-brand-surface border border-brand-divider rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
						<div className="flex items-center justify-between pb-3 border-b border-brand-divider">
							<div>
								<h3 className="text-lg font-bold text-brand-white">
									Compra {selectedPurchase.numero_compra}
								</h3>
								<p className="text-xs text-brand-muted mt-0.5">
									Orden #{selectedPurchase.id_compra} · Registrada el{" "}
									{new Date(selectedPurchase.fecha_compra).toLocaleString("es-HN")}
								</p>
							</div>
							<button
								type="button"
								onClick={() => setSelectedPurchase(null)}
								className="p-1 rounded-lg text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
							>
								<X size={18} />
							</button>
						</div>

						<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3 text-xs space-y-1">
							<div className="flex justify-between">
								<span className="text-brand-muted">Proveedor:</span>
								<span className="font-semibold text-brand-white">
									{getSupplierLabel(selectedPurchase.id_proveedor)}
								</span>
							</div>
						</div>

						<div className="space-y-2">
							<span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
								Productos Adquiridos ({selectedPurchase.detalles_compras?.length ?? 0})
							</span>
							<div className="overflow-x-auto max-h-56 overflow-y-auto border border-brand-divider rounded-xl">
								<table className="w-full text-left text-xs">
									<thead className="bg-brand-bg/80 sticky top-0 text-brand-muted">
										<tr className="border-b border-brand-divider">
											<th className="py-2 px-3">Producto</th>
											<th className="py-2 px-3 text-center">Cant.</th>
											<th className="py-2 px-3 text-right">P. Unitario</th>
											<th className="py-2 px-3 text-right">Subtotal</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-brand-divider/40">
										{selectedPurchase.detalles_compras?.map((det, idx) => (
											<tr key={idx} className="hover:bg-brand-bg/40">
												<td className="py-2.5 px-3 font-medium text-brand-white">
													<div className="flex items-center gap-1.5">
														<Package size={13} className="text-brand-primary shrink-0" />
														<span>{getProductLabel(det.id_producto)}</span>
													</div>
												</td>
												<td className="py-2.5 px-3 text-center text-brand-muted">{det.cantidad}</td>
												<td className="py-2.5 px-3 text-right text-brand-muted">
													L. {Number(det.precio_compra).toFixed(2)}
												</td>
												<td className="py-2.5 px-3 text-right font-mono font-semibold text-brand-white">
													L. {Number(det.subtotal).toFixed(2)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>

						{/* Desglose de Totales */}
						<div className="bg-brand-bg/80 border border-brand-divider rounded-xl p-3 space-y-1 text-xs pt-3">
							<div className="flex justify-between text-brand-muted">
								<span>Subtotal:</span>
								<span className="font-mono text-brand-white">
									L. {Number(selectedPurchase.subtotal).toFixed(2)}
								</span>
							</div>
							<div className="flex justify-between text-brand-muted">
								<span>ISV (15%):</span>
								<span className="font-mono text-brand-white">
									L. {Number(selectedPurchase.monto_isv).toFixed(2)}
								</span>
							</div>
							<div className="flex justify-between text-sm font-bold text-brand-white pt-1 border-t border-brand-divider">
								<span>Total General:</span>
								<span className="font-mono text-brand-primary">
									L. {Number(selectedPurchase.total).toFixed(2)}
								</span>
							</div>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}