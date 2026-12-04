import {
	ChevronLeft,
	ChevronRight,
	DollarSign,
	FileText,
	Loader2,
	Printer,
	Receipt,
	RefreshCw,
	Search,
	X,
} from "lucide-react";
import { useAdminInvoices } from "../../hooks/useAdminInvoices";
import { SarInvoiceModal } from "../../components/invoices/SarInvoiceModal";
import { formatLempira } from "../../lib/format";

export function AdminInvoicesPage() {
	const {
		invoices,
		count,
		page,
		setPage,
		hasNext,
		hasPrev,
		searchInput,
		setSearchInput,
		appliedSearch,
		handleSearchSubmit,
		clearSearch,
		loading,
		pageStats,
		selectedInvoice,
		setSelectedInvoice,
		recargar,
	} = useAdminInvoices();

	return (
		<section className="max-w-300 mx-auto px-5 py-8 space-y-6">
			{/* Encabezado */}
			<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2 text-brand-primary mb-1">
						<FileText size={20} />
						<span className="text-xs font-semibold uppercase tracking-wider">Ventas y Facturación SAR</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Facturas SAR</h1>
					<p className="text-brand-muted text-sm mt-1">
						Consulta de facturas fiscales emitidas, verificación de CAI y generación de formato oficial
						imprimible / PDF.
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

			{/* Resumen rápido */}
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<span className="text-xs text-brand-muted uppercase tracking-wider">Total Emitidas</span>
						<p className="text-2xl font-extrabold text-brand-white mt-1">{count}</p>
					</div>
					<div className="p-2.5 rounded-xl bg-brand-primary/15 text-brand-primary">
						<Receipt size={20} />
					</div>
				</div>

				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<span className="text-xs text-brand-muted uppercase tracking-wider">
							Facturado (esta página)
						</span>
						<p className="text-xl font-extrabold font-mono text-emerald-400 mt-1">
							{formatLempira(pageStats.totalFacturado)}
						</p>
					</div>
					<div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
						<DollarSign size={20} />
					</div>
				</div>

				<div className="bg-brand-surface/50 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<span className="text-xs text-brand-muted uppercase tracking-wider">ISV (esta página)</span>
						<p className="text-xl font-extrabold font-mono text-brand-primary mt-1">
							{formatLempira(pageStats.totalIsv)}
						</p>
					</div>
					<div className="p-2.5 rounded-xl bg-brand-primary/15 text-brand-primary">
						<FileText size={20} />
					</div>
				</div>
			</div>

			{/* Buscador */}
			<form
				onSubmit={handleSearchSubmit}
				className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex flex-col sm:flex-row gap-3"
			>
				<div className="relative flex-1">
					<Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
					<input
						type="text"
						value={searchInput}
						onChange={(e) => setSearchInput(e.target.value)}
						placeholder="Buscar por N.º de factura, CAI, nombre de cliente, DNI o RTN..."
						className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
					/>
				</div>
				<div className="flex gap-2">
					<button
						type="submit"
						className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-xs font-semibold transition-colors cursor-pointer"
					>
						Buscar
					</button>
					{appliedSearch && (
						<button
							type="button"
							onClick={clearSearch}
							className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-brand-divider text-xs text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
						>
							<X size={14} /> Limpiar
						</button>
					)}
				</div>
			</form>

			{/* Tabla de Facturas */}
			<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl shadow-xl overflow-hidden">
				{loading ? (
					<div className="py-16 flex flex-col items-center justify-center text-brand-muted gap-3">
						<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
						<p className="text-xs">Cargando facturas SAR...</p>
					</div>
				) : invoices.length > 0 ? (
					<>
						<div className="overflow-x-auto">
							<table className="w-full text-left text-xs">
								<thead>
									<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider bg-brand-bg/40">
										<th className="py-3.5 px-4">N.º Factura</th>
										<th className="py-3.5 px-4">Fecha Emisión</th>
										<th className="py-3.5 px-4">Cliente / RTN</th>
										<th className="py-3.5 px-4">CAI</th>
										<th className="py-3 px-3 text-center">Estado</th>
										<th className="py-3.5 px-4 text-right">Subtotal</th>
										<th className="py-3.5 px-4 text-right">ISV</th>
										<th className="py-3.5 px-4 text-right">Total</th>
										<th className="py-3.5 px-4 text-center">Comprobante</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/40">
									{invoices.map((inv) => {
										const clienteLabel =
											inv.cliente_info?.razon_social ||
											inv.cliente_info?.nombre_completo ||
											`Cliente #${inv.id_cliente ?? "-"}`;

										return (
											<tr key={inv.id_factura} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-4 font-mono font-bold text-brand-white whitespace-nowrap">
													{inv.numero_factura}
												</td>
												<td className="py-3.5 px-4 text-brand-muted whitespace-nowrap">
													{new Date(inv.fecha_emision).toLocaleString("es-HN", {
														day: "2-digit",
														month: "short",
														year: "numeric",
														hour: "2-digit",
														minute: "2-digit",
													})}
												</td>
												<td className="py-3.5 px-4">
													<p className="font-semibold text-brand-white">{clienteLabel}</p>
													<p className="text-[11px] font-mono text-brand-muted">
														{inv.cliente_info?.rtn
															? `RTN: ${inv.cliente_info.rtn}`
															: inv.cliente_info?.dni
																? `DNI: ${inv.cliente_info.dni}`
																: "Consumidor Final"}
													</p>
												</td>
												<td className="py-3.5 px-4 font-mono text-[11px] text-brand-muted max-w-44 truncate">
													<span title={inv.cai}>{inv.cai}</span>
												</td>
												<td className="py-3.5 px-3 text-center">
													{inv.estado_factura === "Anulada" ? (
														<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">
															Anulada
														</span>
													) : (
														<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
															Emitida
														</span>
													)}
												</td>
												<td className="py-3.5 px-4 text-right font-mono text-brand-white whitespace-nowrap">
													{formatLempira(inv.subtotal)}
												</td>
												<td className="py-3.5 px-4 text-right font-mono text-brand-muted whitespace-nowrap">
													{formatLempira(inv.monto_isv)}
												</td>
												<td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
													{formatLempira(inv.total)}
												</td>
												<td className="py-3.5 px-4 text-center whitespace-nowrap">
													<button
														type="button"
														onClick={() => setSelectedInvoice(inv)}
														className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-primary/15 text-brand-primary border border-brand-primary/40 hover:bg-brand-primary hover:text-brand-white text-xs font-medium transition-colors cursor-pointer"
													>
														<Printer size={13} />
														<span>Ver / PDF</span>
													</button>
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>

						{/* Paginación */}
						<div className="px-4 py-3 border-t border-brand-divider flex items-center justify-between text-xs text-brand-muted">
							<span>
								Página <strong className="text-brand-white">{page}</strong> · {count} facturas
								encontradas
							</span>
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => setPage((p) => Math.max(1, p - 1))}
									disabled={!hasPrev}
									className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-divider text-brand-white hover:border-brand-primary disabled:opacity-40 cursor-pointer"
								>
									<ChevronLeft size={14} /> Anterior
								</button>
								<button
									type="button"
									onClick={() => setPage((p) => p + 1)}
									disabled={!hasNext}
									className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-divider text-brand-white hover:border-brand-primary disabled:opacity-40 cursor-pointer"
								>
									Siguiente <ChevronRight size={14} />
								</button>
							</div>
						</div>
					</>
				) : (
					<div className="py-16 text-center text-brand-muted space-y-2">
						<FileText size={32} className="mx-auto opacity-50" />
						<p className="text-sm">No se encontraron facturas SAR registradas.</p>
					</div>
				)}
			</div>

			{/* Modal imprimible SAR */}
			<SarInvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
		</section>
	);
}
