import { useState } from "react";
import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	FileText,
	Loader2,
	Plus,
	Printer,
	RefreshCw,
	Search,
	ShoppingBag,
	Sparkles,
	Trash2,
	X,
} from "lucide-react";
import { useAdminInvoices } from "../../hooks/useAdminInvoices";
import type { Invoice } from "../../types/invoice";

export function AdminInvoicesPage() {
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
		deletingId,
		error,
		successMsg,
		clearMessages,
		handleDelete,
		recargar,
		comprobantes,
		sucursales,
		vendedores,
		clientes,
		detalles,
		productos,
		loadingOptions,
		lineItems,
		addLineItem,
		removeLineItem,
		getActiveProductPromotion,
	} = useAdminInvoices();

	const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);

	const [selectedProdId, setSelectedProdId] = useState<string>("");
	const [itemQty, setItemQty] = useState<number>(1);
	const [itemPrice, setItemPrice] = useState<string>("");
	const [itemDiscount, setItemDiscount] = useState<number>(0);
	const [activePromoId, setActivePromoId] = useState<number | null>(null);
	const [activePromoPct, setActivePromoPct] = useState<number>(0);

	const formatLempiras = (amount: number | string) => {
		const num = Number(amount) || 0;
		return `L. ${num.toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
	};

	const handleSelectProductChange = (prodIdStr: string) => {
		setSelectedProdId(prodIdStr);
		const prodId = Number(prodIdStr);
		const prod = productos.find((p) => p.id_producto === prodId);

		if (prod) {
			const basePrice = Number(prod.precio_venta) || 0;
			setItemPrice(String(basePrice));

			const promo = getActiveProductPromotion(prodId, basePrice);
			setItemDiscount(promo.discountAmount);
			setActivePromoId(promo.id_promocion);
			setActivePromoPct(promo.porcentaje);
		} else {
			setItemPrice("");
			setItemDiscount(0);
			setActivePromoId(null);
			setActivePromoPct(0);
		}
	};

	const handleAddProductClick = () => {
		if (!selectedProdId) return;
		const pId = Number(selectedProdId);
		const price = Number(itemPrice) || 0;
		if (pId > 0 && itemQty > 0 && price >= 0) {
			addLineItem(pId, itemQty, price, itemDiscount, activePromoId, activePromoPct);
			setSelectedProdId("");
			setItemQty(1);
			setItemPrice("");
			setItemDiscount(0);
			setActivePromoId(null);
			setActivePromoPct(0);
		}
	};

	const handleTriggerPrint = () => {
		window.print();
	};

	const activeDetails = printInvoice
		? detalles.filter((d) => Number(d.id_factura) === Number(printInvoice.id_factura))
		: [];

	return (
		<section className="max-w-full mx-auto px-5 py-8 print:p-0 print:max-w-none">
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<FileText size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Panel Administrativo</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Facturas Legal SAR</h1>
					<p className="text-brand-muted text-sm mt-1">
						Registro oficial de comprobantes de venta, emisión de CAI e historial inmutable.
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

			{/* Mensajes de feedback */}
			{error && (
				<div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3 text-sm text-red-300 print:hidden">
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
				<div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-sm text-emerald-300 print:hidden">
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

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:hidden">
				{/* Formulario de Emisión de Factura SAR */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between mb-2">
						<h2 className="text-lg font-semibold text-brand-white">Emitir Nueva Factura SAR</h2>
					</div>

					<form onSubmit={onSubmit} className="space-y-4" noValidate>
						{/* Número de Factura y CAI */}
						<div>
							<label htmlFor="numero-factura" className="block text-sm font-medium text-brand-white mb-1.5">
								Número de Factura *
							</label>
							<input
								id="numero-factura"
								type="text"
								disabled={isSubmitting}
								placeholder="Ej. 000-001-01-00000001"
								{...register("numero_factura")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted placeholder:font-sans focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.numero_factura && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.numero_factura.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="cai" className="block text-sm font-medium text-brand-white mb-1.5">
								CAI Autorizado (37 caracteres) *
							</label>
							<input
								id="cai"
								type="text"
								maxLength={37}
								disabled={isSubmitting}
								placeholder="Ej. 2A3B4C5D-6E7F-8G9H-0I1J-2K3L4M5N6O7P"
								{...register("cai")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.cai && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.cai.message}</p>
							)}
						</div>

						{/* Relaciones Selects */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<div>
								<label htmlFor="id-comprobante" className="block text-xs font-medium text-brand-white mb-1">
									Comprobante SAR
								</label>
								<select
									id="id-comprobante"
									disabled={isSubmitting || loadingOptions}
									{...register("id_comprobante_fiscal")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									<option value="">-- Sin comprobante --</option>
									{comprobantes.map((c) => (
										<option key={c.id_comprobante_fiscal} value={c.id_comprobante_fiscal}>
											#{c.id_comprobante_fiscal} ({c.correlativo_minimo})
										</option>
									))}
								</select>
							</div>

							<div>
								<label htmlFor="id-sucursal" className="block text-xs font-medium text-brand-white mb-1">
									Sucursal Emisora
								</label>
								<select
									id="id-sucursal"
									disabled={isSubmitting || loadingOptions}
									{...register("id_sucursal")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									<option value="">-- Seleccionar Sucursal --</option>
									{sucursales.map((s) => (
										<option key={s.id_sucursal} value={s.id_sucursal}>
											Sucursal #{s.id_sucursal} {s.rtn ? `(RTN: ${s.rtn})` : s.correo ? `(${s.correo})` : ""}
										</option>
									))}
								</select>
							</div>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<div>
								<label htmlFor="id-cliente" className="block text-xs font-medium text-brand-white mb-1">
									Cliente
								</label>
								<select
									id="id-cliente"
									disabled={isSubmitting || loadingOptions}
									{...register("id_cliente")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									<option value="">-- Consumidor Final / Ninguno --</option>
									{clientes.map((cl) => {
										const nombre = [cl.primer_nombre, cl.primer_apellido].filter(Boolean).join(" ") || cl.razon_social || `Cliente #${cl.id_cliente}`;
										return (
											<option key={cl.id_cliente} value={cl.id_cliente}>
												{nombre} {cl.rtn_dni ? `(${cl.rtn_dni})` : ""}
											</option>
										);
									})}
								</select>
							</div>

							<div>
								<label htmlFor="id-vendedor" className="block text-xs font-medium text-brand-white mb-1">
									Vendedor
								</label>
								<select
									id="id-vendedor"
									disabled={isSubmitting || loadingOptions}
									{...register("id_vendedor")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									<option value="">-- Seleccionar Vendedor --</option>
									{vendedores.map((v) => (
										<option key={v.id_vendedor} value={v.id_vendedor}>
											Vendedor #{v.id_vendedor} {v.codigo_vendedor ? `(${v.codigo_vendedor})` : ""}
										</option>
									))}
								</select>
							</div>
						</div>

						<div className="pt-3 border-t border-brand-divider/70 space-y-3 bg-brand-bg/40 p-3.5 rounded-xl border">
							<div className="flex items-center justify-between">
								<span className="text-xs font-semibold text-brand-primary flex items-center gap-1.5 uppercase tracking-wider">
									<ShoppingBag size={14} /> Detalle de Productos
								</span>
								<span className="text-[10px] text-brand-muted">Opcional</span>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
								<div className="sm:col-span-5">
									<select
										value={selectedProdId}
										onChange={(e) => handleSelectProductChange(e.target.value)}
										className="w-full bg-brand-bg border border-brand-glass rounded-lg px-2.5 py-1.5 text-xs text-brand-white focus:outline-none focus:border-brand-primary"
									>
										<option value="">-- Producto --</option>
										{productos.map((p) => (
											<option key={p.id_producto} value={p.id_producto}>
												{p.modelo} ({p.codigo_sku})
											</option>
										))}
									</select>
								</div>
								<div className="sm:col-span-2">
									<input
										type="number"
										min="1"
										placeholder="Cant."
										title="Cantidad"
										value={itemQty}
										onChange={(e) => setItemQty(Math.max(1, Number(e.target.value)))}
										className="w-full bg-brand-bg border border-brand-glass rounded-lg px-2 py-1.5 text-xs font-mono text-brand-white"
									/>
								</div>
								<div className="sm:col-span-3">
									<input
										type="number"
										step="0.01"
										min="0"
										placeholder="Precio (L.)"
										title="Precio Unitario"
										value={itemPrice}
										onChange={(e) => setItemPrice(e.target.value)}
										className="w-full bg-brand-bg border border-brand-glass rounded-lg px-2 py-1.5 text-xs font-mono text-brand-white"
									/>
								</div>
								<div className="sm:col-span-2">
									<input
										type="number"
										step="0.01"
										min="0"
										placeholder="Desc. (L.)"
										title="Descuento (auto-detectado o manual)"
										value={itemDiscount || ""}
										onChange={(e) => setItemDiscount(Math.max(0, Number(e.target.value)))}
										className={`w-full border rounded-lg px-2 py-1.5 text-xs font-mono transition-colors placeholder:text-[10px] ${
											activePromoPct > 0
												? "bg-amber-500/10 border-amber-500/40 text-amber-300"
												: "bg-brand-bg border-brand-glass text-brand-white"
										}`}
									/>
								</div>
							</div>

							{activePromoPct > 0 && (
								<p className="text-[10px] text-amber-400 flex items-center gap-1 font-medium">
									<Sparkles size={11} /> Oferta detectada: -{activePromoPct}% de descuento aplicado.
								</p>
							)}

							<div className="flex items-center justify-between gap-2">
								<span className="text-[10px] text-brand-muted">
									Revisa el descuento o modifícalo antes de agregar
								</span>
								<button
									type="button"
									onClick={handleAddProductClick}
									disabled={!selectedProdId}
									className="inline-flex items-center gap-1 px-3 py-1 bg-brand-primary/20 border border-brand-primary text-brand-white hover:bg-brand-primary text-xs rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
								>
									<Plus size={13} /> Agregar al Detalle
								</button>
							</div>

							{/* Lista de productos agregados a la nueva factura */}
							{lineItems.length > 0 && (
								<div className="mt-2 space-y-1.5 border-t border-brand-glass pt-2">
									{lineItems.map((item, idx) => (
										<div
											key={`${item.id_producto}-${idx}`}
											className="flex items-center justify-between text-xs bg-brand-bg px-2.5 py-1.5 rounded-lg border border-brand-glass"
										>
											<div className="truncate max-w-44">
												<span className="font-semibold text-brand-white">{item.modelo}</span>
												<span className="text-[10px] text-brand-muted block font-mono">
													{item.cantidad} x {formatLempiras(item.precio_venta)}
													{item.descuento > 0 && (
														<span className="text-amber-400 font-semibold ml-1">
															(-{formatLempiras(item.descuento)})
														</span>
													)}
												</span>
											</div>
											<div className="flex items-center gap-2">
												<span className="font-mono text-xs font-bold text-emerald-400">
													{formatLempiras(item.subtotal)}
												</span>
												<button
													type="button"
													onClick={() => removeLineItem(idx)}
													className="text-brand-muted hover:text-red-400 p-1 cursor-pointer"
													title="Eliminar producto"
												>
													<X size={14} />
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Desglose Financiero */}
						<div className="pt-2 border-t border-brand-divider space-y-3">
							<span className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
								Desglose Financiero Global
							</span>

							<div className="grid grid-cols-2 gap-3">
								<div>
									<label htmlFor="subtotal" className="block text-xs text-brand-white mb-1">
										Subtotal (L.) *
									</label>
									<input
										id="subtotal"
										type="number"
										step="0.01"
										min="0.0001"
										disabled={isSubmitting}
										{...register("subtotal")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary"
									/>
									{fieldErrors.subtotal && (
										<p className="text-[10px] text-red-400 mt-1">{fieldErrors.subtotal.message}</p>
									)}
								</div>

								<div>
									<label htmlFor="descuentos" className="block text-xs text-brand-white mb-1">
										Descuentos (L.)
									</label>
									<input
										id="descuentos"
										type="number"
										step="0.01"
										min="0"
										disabled={isSubmitting}
										{...register("descuentos")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary"
									/>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-2">
								<div>
									<label htmlFor="imp-gravado" className="block text-[10px] text-brand-muted mb-1">
										Gravado (L.)
									</label>
									<input
										id="imp-gravado"
										type="number"
										step="0.01"
										min="0"
										disabled={isSubmitting}
										{...register("importe_gravado")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-2.5 py-1.5 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary"
									/>
								</div>

								<div>
									<label htmlFor="imp-exento" className="block text-[10px] text-brand-muted mb-1">
										Exento (L.)
									</label>
									<input
										id="imp-exento"
										type="number"
										step="0.01"
										min="0"
										disabled={isSubmitting}
										{...register("importe_exento")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-2.5 py-1.5 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary"
									/>
								</div>

								<div>
									<label htmlFor="imp-exonerado" className="block text-[10px] text-brand-muted mb-1">
										Exonerado (L.)
									</label>
									<input
										id="imp-exonerado"
										type="number"
										step="0.01"
										min="0"
										disabled={isSubmitting}
										{...register("importe_exonerado")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-2.5 py-1.5 text-xs font-mono text-brand-white focus:outline-none focus:border-brand-primary"
									/>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-divider/40 bg-brand-bg/30 p-3 rounded-xl">
								<div>
									<label htmlFor="isv-rate" className="block text-[10px] text-brand-muted mb-1">
										Tasa ISV
									</label>
									<select
										id="isv-rate"
										disabled={isSubmitting}
										{...register("isv")}
										className="w-full bg-brand-bg border border-brand-glass rounded-lg px-1.5 py-1 text-xs font-sans text-brand-white focus:outline-none focus:border-brand-primary"
									>
										<option value="0.15">15% ISV</option>
										<option value="0.18">18% ISV</option>
										<option value="0">0% Exento</option>
									</select>
								</div>

								<div>
									<label htmlFor="monto-isv" className="block text-[10px] text-brand-muted mb-1">
										Monto ISV (L.)
									</label>
									<input
										id="monto-isv"
										type="number"
										step="0.01"
										min="0"
										readOnly
										{...register("monto_isv")}
										className="w-full bg-brand-bg/50 border border-brand-glass rounded-lg px-2 py-1 text-xs font-mono text-brand-primary font-semibold"
									/>
								</div>

								<div>
									<label htmlFor="total-factura" className="block text-[10px] text-brand-white mb-1 font-semibold">
										Total (L.) *
									</label>
									<input
										id="total-factura"
										type="number"
										step="0.01"
										min="0.0001"
										readOnly
										{...register("total")}
										className="w-full bg-brand-primary/20 border border-brand-primary rounded-lg px-2 py-1 text-xs font-mono text-brand-white font-bold"
									/>
								</div>
							</div>
						</div>

						{/* Botón de emisión */}
						<div className="pt-2">
							<button
								type="submit"
								disabled={isSubmitting}
								className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSubmitting ? (
									<Loader2 size={16} className="animate-spin" />
								) : (
									<Plus size={16} />
								)}
								<span>{isSubmitting ? "Emitiendo..." : "Emitir Factura SAR"}</span>
							</button>
						</div>
					</form>
				</div>

				{/* Tabla de Facturas Emitidas */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por número o CAI..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total en BD: {totalCount} facturas</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando historial de facturas SAR...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">Nº Factura / CAI</th>
										<th className="py-3 px-3 text-center">Estado</th>
										<th className="py-3 px-3 text-right">Subtotal / ISV</th>
										<th className="py-3 px-8 text-right">Total</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id_factura} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="font-mono text-xs font-semibold text-brand-white">
														{item.numero_factura}
													</div>
													<div className="font-mono text-[10px] text-brand-muted truncate max-w-44" title={item.cai}>
														CAI: {item.cai}
													</div>
												</td>
												<td className="py-3.5 px-3 text-center">
													<span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
														<CheckCircle2 size={10} /> Emitida
													</span>
												</td>
												<td className="py-3.5 px-3 text-right font-mono text-xs">
													<div className="text-brand-white">{formatLempiras(item.subtotal)}</div>
													<div className="text-[10px] text-brand-primary">ISV: {formatLempiras(item.monto_isv)}</div>
												</td>
												<td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-emerald-400">
													{formatLempiras(item.total)}
												</td>
												<td className="py-3.5 px-3">
													<div className="flex items-center justify-end gap-1.5">
														<button
															type="button"
															onClick={() => setPrintInvoice(item)}
															className="p-2 rounded-lg text-brand-muted hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
															title="Ver / Imprimir Factura SAR (PDF)"
														>
															<Printer size={16} />
														</button>

														<button
															type="button"
															disabled={deletingId === item.id_factura}
															onClick={() => handleDelete(item.id_factura)}
															className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer"
															title="Anular Factura"
														>
															{deletingId === item.id_factura ? (
																<Loader2 size={16} className="animate-spin text-red-400" />
															) : (
																<Trash2 size={16} />
															)}
														</button>
													</div>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={5} className="py-10 text-center text-brand-muted">
												No hay facturas SAR registradas.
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

			{/* Modal de Impresión / Vista Previa Legal SAR (con modificadores nativos print:) */}
			{printInvoice && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in print:fixed print:inset-0 print:z-[9999] print:bg-white print:p-0 print:m-0 print:block">
					<div className="bg-white text-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 print:shadow-none print:border-none print:max-w-none print:w-full print:rounded-none">
						{/* Barra Superior Modal (Oculta al imprimir) */}
						<div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between print:hidden">
							<div className="flex items-center gap-2">
								<Printer size={18} className="text-brand-primary" />
								<h3 className="font-semibold text-sm">Vista Previa — Factura Legal SAR</h3>
							</div>
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={handleTriggerPrint}
									className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
								>
									<Printer size={14} /> Imprimir / Guardar PDF
								</button>
								<button
									type="button"
									onClick={() => setPrintInvoice(null)}
									className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
								>
									<X size={18} />
								</button>
							</div>
						</div>

						{/* Documento de Factura Imprimible */}
						<div className="p-8 font-sans text-xs text-slate-800 space-y-5 max-h-[80vh] overflow-y-auto print:max-h-none print:p-6 print:overflow-visible">
							{/* Encabezado de la Empresa */}
							<div className="text-center border-b border-slate-300 pb-4 space-y-1">
								<h2 className="text-xl font-extrabold tracking-wide uppercase text-slate-900">
									OVERCLOCK HN 
								</h2>
								<p className="text-[11px] font-medium text-slate-600">Venta de Componentes de Computadoras y Hardware</p>
								<p className="text-[10px] text-slate-500">RTN Empresa: 08011999123456 | Tegucigalpa, Honduras</p>
								<p className="text-[10px] text-slate-500">Teléfono: +504 2234-5678 | Correo: contacto@overclockhn.com</p>
							</div>

							{/* Datos Fiscales SAR */}
							<div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 font-mono text-[11px]">
								<div className="flex justify-between">
									<span className="font-semibold text-slate-700">FACTURA Nº:</span>
									<span className="font-bold text-slate-900">{printInvoice.numero_factura}</span>
								</div>
								<div className="flex justify-between">
									<span className="font-semibold text-slate-700">CAI:</span>
									<span className="text-slate-900 break-all">{printInvoice.cai}</span>
								</div>
								{printInvoice.id_comprobante_fiscal && (
									<div className="flex justify-between text-[10px] text-slate-600">
										<span>Comprobante SAR ID: #{printInvoice.id_comprobante_fiscal}</span>
									</div>
								)}
							</div>

							{/* Información Cliente / Sucursal */}
							<div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-4 text-[11px]">
								<div>
									<p className="font-bold text-slate-700 mb-0.5 uppercase">Cliente:</p>
									<p className="text-slate-900">
										{clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.primer_nombre
											? `${clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.primer_nombre} ${clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.primer_apellido ?? ""}`
											: clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.razon_social ?? "Consumidor Final"}
									</p>
									{clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.rtn_dni && (
										<p className="text-slate-500">RTN/DNI: {clientes.find((c) => c.id_cliente === printInvoice.id_cliente)?.rtn_dni}</p>
									)}
								</div>

								<div className="text-right">
									<p className="font-bold text-slate-700 mb-0.5 uppercase">Sucursal Emisora:</p>
									<p className="text-slate-900">Sucursal #{printInvoice.id_sucursal ?? 1}</p>
									<p className="text-slate-500">Vendedor ID: #{printInvoice.id_vendedor ?? "N/A"}</p>
								</div>
							</div>

							{/* Tabla de Productos Comprados (detalles_factura) */}
							<div className="space-y-2">
								<span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block">
									Detalle de Productos Comprados
								</span>
								<table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
									<thead>
										<tr className="bg-slate-100 border-b border-slate-200 text-[10px] uppercase font-semibold text-slate-700">
											<th className="py-2 px-2.5 text-center">Cant.</th>
											<th className="py-2 px-2.5">Producto / SKU</th>
											<th className="py-2 px-2.5 text-right">P. Unitario</th>
											<th className="py-2 px-2.5 text-right">Desc.</th>
											<th className="py-2 px-2.5 text-right">Subtotal</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-slate-200">
										{activeDetails.length > 0 ? (
											activeDetails.map((det) => {
												const prod = productos.find((p) => p.id_producto === det.id_producto);
												return (
													<tr key={det.id_detalle_factura}>
														<td className="py-2 px-2.5 text-center font-mono font-medium">{det.cantidad}</td>
														<td className="py-2 px-2.5">
															<div className="font-semibold text-slate-900">
																{prod ? prod.modelo : `Producto #${det.id_producto}`}
															</div>
															{prod && <div className="text-[9px] text-slate-500 font-mono">SKU: {prod.codigo_sku}</div>}
														</td>
														<td className="py-2 px-2.5 text-right font-mono">{formatLempiras(det.precio_venta)}</td>
														<td className="py-2 px-2.5 text-right font-mono text-slate-500">{formatLempiras(det.monto_descuento ?? det.descuento)}</td>
														<td className="py-2 px-2.5 text-right font-mono font-semibold text-slate-900">
															{formatLempiras(det.subtotal_descuento ?? det.subtotal)}
														</td>
													</tr>
												);
											})
										) : (
											<tr>
												<td colSpan={5} className="py-4 text-center text-slate-500 italic">
													Venta directa / Desglose global (Sin detalle de productos especificado)
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>

							{/* Desglose de Valores Totales */}
							<div className="space-y-1.5 pt-2 border-t border-slate-200">
								<div className="flex justify-between py-0.5 text-[11px]">
									<span className="text-slate-600">Subtotal:</span>
									<span className="font-mono font-medium">{formatLempiras(printInvoice.subtotal)}</span>
								</div>
								<div className="flex justify-between py-0.5 text-[11px]">
									<span className="text-slate-600">Descuentos y Rebajas Otorgados:</span>
									<span className="font-mono text-slate-700">{formatLempiras(printInvoice.descuentos)}</span>
								</div>
								<div className="flex justify-between py-0.5 text-[11px]">
									<span className="text-slate-600">Importe Gravado ({Number(printInvoice.isv) * 100}%):</span>
									<span className="font-mono text-slate-700">{formatLempiras(printInvoice.importe_gravado)}</span>
								</div>
								<div className="flex justify-between py-0.5 text-[11px]">
									<span className="text-slate-600">Importe Exento:</span>
									<span className="font-mono text-slate-700">{formatLempiras(printInvoice.importe_exento)}</span>
								</div>
								<div className="flex justify-between py-0.5 text-[11px]">
									<span className="text-slate-600">Importe Exonerado:</span>
									<span className="font-mono text-slate-700">{formatLempiras(printInvoice.importe_exonerado)}</span>
								</div>
								<div className="flex justify-between py-0.5 text-[11px] font-semibold text-slate-800">
									<span>I.S.V. ({Number(printInvoice.isv) * 100}%):</span>
									<span className="font-mono">{formatLempiras(printInvoice.monto_isv)}</span>
								</div>
								<div className="flex justify-between py-2 text-sm font-bold text-slate-900 border-t-2 border-slate-900 bg-slate-50 px-3 rounded mt-2">
									<span>TOTAL A PAGAR:</span>
									<span className="font-mono text-brand-primary">{formatLempiras(printInvoice.total)}</span>
								</div>
							</div>

							{/* Leyenda Legal SAR */}
							<div className="text-center pt-3 border-t border-slate-200 text-[9px] text-slate-500 space-y-1">
								<p className="font-bold uppercase tracking-wider text-slate-700">
									¡LA FACTURA ES BENEFICIO DE TODOS, EXÍJALA!
								</p>
								<p>Gracias por su compra en Overclock HN.</p>
							</div>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}