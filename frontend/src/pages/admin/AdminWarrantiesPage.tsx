import { useState } from "react";
import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Edit2,
	Info,
	Loader2,
	Package,
	Printer,
	RefreshCw,
	Save,
	Search,
	ShieldCheck,
	User,
	X,
	XCircle,
} from "lucide-react";
import { useAdminWarranties } from "../../hooks/useAdminWarranties";
import type { Warranty } from "../../types/warranty";

export function AdminWarrantiesPage() {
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
		editingId,
		selectedWarranty,
		error,
		successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		recargar,
		getClientLabel,
		getProductLabel,
	} = useAdminWarranties();

	const [printingWarranty, setPrintingWarranty] = useState<Warranty | null>(null);
	const isEditing = editingId !== null && selectedWarranty !== null;

	const handlePrint = (item: Warranty) => {
		setPrintingWarranty(item);
		setTimeout(() => {
			window.print();
		}, 200);
	};

	return (
		<section className="max-w-300 mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<ShieldCheck size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Postventa y Soporte</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Garantías de Productos</h1>
					<p className="text-brand-muted text-sm mt-1">
						Auditoría de pólizas emitidas, extensión de fechas de vencimiento e impresión de certificados.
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
				{/* Panel de Edición / Estado */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					{isEditing && selectedWarranty ? (
						<>
							<div className="flex items-center justify-between mb-2 pb-3 border-b border-brand-divider">
								<div>
									<h2 className="text-lg font-semibold text-brand-white">
										Editar Garantía #{selectedWarranty.id_garantia}
									</h2>
									<p className="text-xs text-brand-muted mt-0.5">
										Modifica la fecha límite o ajusta la vigencia de la póliza.
									</p>
								</div>
								<button
									type="button"
									onClick={resetForm}
									className="text-xs text-brand-muted hover:text-brand-white flex items-center gap-1 transition-colors cursor-pointer"
								>
									<X size={14} /> Cancelar
								</button>
							</div>

							{/* Información del Cliente y Producto (Solo Lectura) */}
							<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3.5 space-y-2 text-xs">
								<div>
									<span className="text-brand-muted block font-medium">Cliente Asignado:</span>
									<span className="text-brand-white font-semibold flex items-center gap-1 mt-0.5">
										<User size={13} className="text-brand-primary shrink-0" />
										{getClientLabel(selectedWarranty.id_cliente)}
									</span>
								</div>
								<div className="pt-1.5 border-t border-brand-divider/40">
									<span className="text-brand-muted block font-medium">Producto Amparado:</span>
									<span className="text-brand-white font-semibold flex items-center gap-1 mt-0.5">
										<Package size={13} className="text-brand-primary shrink-0" />
										{getProductLabel(selectedWarranty.id_producto)}
									</span>
								</div>
								<div className="pt-1.5 border-t border-brand-divider/40 flex justify-between text-[11px]">
									<span className="text-brand-muted">Fecha de Inicio:</span>
									<span className="text-brand-white font-mono">{selectedWarranty.fecha_inicio}</span>
								</div>
							</div>

							<form onSubmit={onSubmit} className="space-y-4 pt-1" noValidate>
								{/* Fecha de Vencimiento */}
								<div>
									<label htmlFor="fecha-vencimiento" className="block text-sm font-medium text-brand-white mb-1.5">
										Nueva Fecha de Vencimiento *
									</label>
									<input
										id="fecha-vencimiento"
										type="date"
										disabled={isSubmitting}
										{...register("fecha_vencimiento")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
									{fieldErrors.fecha_vencimiento && (
										<p className="text-xs text-red-400 mt-1.5">{fieldErrors.fecha_vencimiento.message}</p>
									)}
								</div>

								{/* Estado Toggle */}
								<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
									<div>
										<span className="block text-sm font-medium text-brand-white">Estado de la Póliza</span>
										<span className="text-xs text-brand-muted">
											Vigente / Activa para reclamación
										</span>
									</div>
									<label className="relative inline-flex items-center cursor-pointer">
										<input
											type="checkbox"
											disabled={isSubmitting}
											{...register("estado")}
											className="sr-only peer"
										/>
										<div className="w-11 h-6 bg-brand-divider peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
									</label>
								</div>

								{/* Botón enviar */}
								<div className="pt-2">
									<button
										type="submit"
										disabled={isSubmitting}
										className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
									>
										{isSubmitting ? (
											<Loader2 size={16} className="animate-spin" />
										) : (
											<Save size={16} />
										)}
										<span>{isSubmitting ? "Guardando..." : "Guardar Cambios"}</span>
									</button>
								</div>
							</form>
						</>
					) : (
						<div className="py-8 px-4 text-center space-y-3">
							<div className="w-12 h-12 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mx-auto text-brand-primary">
								<Info size={24} />
							</div>
							<h3 className="text-base font-semibold text-brand-white">Auditoría de Garantías</h3>
							<p className="text-xs text-brand-muted leading-relaxed max-w-xs mx-auto">
								Las garantías son generadas automáticamente por el sistema con cada compra realizada.
							</p>
							<div className="p-3 bg-brand-bg/60 border border-brand-divider rounded-xl text-left text-[11px] text-brand-muted space-y-1.5 mt-2">
								<p className="font-semibold text-brand-white">¿Qué puedes hacer desde esta pantalla?</p>
								<p>• ✏️ Presiona el icono de lápiz en la tabla para actualizar la fecha límite o vigencia.</p>
								<p>• 🖨️ Presiona el icono de impresora para emitir el certificado oficial de garantía.</p>
							</div>
						</div>
					)}
				</div>

				{/* Tabla de Registros */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por cliente, producto o fecha..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total: {totalCount} garantías</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando pólizas de garantía...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">Cliente / Producto</th>
										<th className="py-3 px-3">Fechas</th>
										<th className="py-3 px-3 text-center">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id_garantia} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="font-semibold text-brand-white flex items-center gap-1.5">
														<User size={13} className="text-brand-primary shrink-0" />
														<span>{getClientLabel(item.id_cliente)}</span>
													</div>
													<div className="text-xs text-brand-muted flex items-center gap-1 mt-0.5">
														<Package size={12} className="shrink-0" />
														<span>{getProductLabel(item.id_producto)}</span>
													</div>
												</td>
												<td className="py-3.5 px-3 text-xs">
													<div className="text-brand-muted">Inicio: {item.fecha_inicio}</div>
													<div className="font-semibold text-brand-white">Vence: {item.fecha_vencimiento}</div>
												</td>
												<td className="py-3.5 px-3 text-center">
													{item.estado ? (
														<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
															<CheckCircle2 size={13} /> Vigente
														</span>
													) : (
														<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
															<XCircle size={13} /> Vencida
														</span>
													)}
												</td>
												<td className="py-3.5 px-3">
													<div className="flex items-center justify-end gap-1">
														<button
															type="button"
															onClick={() => handlePrint(item)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer"
															title="Imprimir Certificado de Garantía"
														>
															<Printer size={15} />
														</button>
														<button
															type="button"
															onClick={() => handleEdit(item)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
															title="Editar fecha/estado de póliza"
														>
															<Edit2 size={15} />
														</button>
													</div>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={4} className="py-10 text-center text-brand-muted">
												No hay pólizas de garantía registradas.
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

			{/* CERTIFICADO IMPRIMIBLE (Solución 100% Tailwind CSS nativa) */}
			{printingWarranty && (
				<div className="hidden print:block print:fixed print:inset-0 print:z-[9999] print:bg-white print:text-black print:p-8 font-sans">
					<div className="border-2 border-black p-6 rounded-lg max-w-2xl mx-auto space-y-6 bg-white text-black">
						<div className="border-b-2 border-black pb-4 text-center">
							<h1 className="text-2xl font-bold uppercase tracking-wider text-black">OVERCLOCK HN</h1>
							<p className="text-sm font-semibold text-black">CERTIFICADO OFICIAL DE GARANTÍA DE HARDWARE</p>
							<p className="text-xs text-gray-700 mt-1">Póliza No. GAR-{printingWarranty.id_garantia.toString().padStart(6, "0")}</p>
						</div>

						<div className="grid grid-cols-2 gap-4 text-sm text-black">
							<div>
								<p className="font-bold text-gray-800 text-xs uppercase">Titular de la Garantía:</p>
								<p className="font-medium text-base text-black">{getClientLabel(printingWarranty.id_cliente)}</p>
							</div>

							<div>
								<p className="font-bold text-gray-800 text-xs uppercase">Estado de la Póliza:</p>
								<p className="font-semibold text-black">{printingWarranty.estado ? "VIGENTE Y ACTIVA" : "ANULADA / VENCIDA"}</p>
							</div>

							<div className="col-span-2 border-t border-gray-400 pt-3">
								<p className="font-bold text-gray-800 text-xs uppercase">Producto Amparado:</p>
								<p className="font-medium text-base text-black">{getProductLabel(printingWarranty.id_producto)}</p>
							</div>

							<div className="border-t border-gray-400 pt-3">
								<p className="font-bold text-gray-800 text-xs uppercase">Fecha de Emisión:</p>
								<p className="font-medium text-black">{printingWarranty.fecha_inicio}</p>
							</div>

							<div className="border-t border-gray-400 pt-3">
								<p className="font-bold text-gray-800 text-xs uppercase">Fecha Límite de Cobertura:</p>
								<p className="font-bold text-lg text-black">{printingWarranty.fecha_vencimiento}</p>
							</div>
						</div>

						<div className="border-t border-gray-400 pt-4 text-[10px] text-gray-700 space-y-1">
							<p className="font-bold text-black">TÉRMINOS Y CONDICIONES GENERALES:</p>
							<p>1. Esta garantía cubre defectos de fabricación en componentes de hardware durante el periodo especificado.</p>
							<p>2. No cubre daños por fluctuaciones eléctricas, derrame de líquidos o manipulación no autorizada.</p>
							<p>3. Para hacer válida la reclamación es indispensable presentar este certificado y la identificación del titular.</p>
						</div>

						<div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs text-black">
							<div className="border-t border-black pt-1">
								<p className="font-semibold text-black">Firma del Cliente</p>
							</div>
							<div className="border-t border-black pt-1">
								<p className="font-semibold text-black">Sello / Firma de Overclock HN</p>
							</div>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}