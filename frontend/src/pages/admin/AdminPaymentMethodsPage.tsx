import { CreditCard, FileText, Loader2, Plus, RefreshCw, Save, Search, X } from "lucide-react";
import { CrudAlerts } from "../../components/admin/CrudAlerts";
import { CrudPagination } from "../../components/admin/CrudPagination";
import { CrudRowActions } from "../../components/admin/CrudRowActions";
import { useAdminPaymentMethods } from "../../hooks/useAdminPaymentMethods";
import { useAdminRole } from "../../hooks/useAdminRole";
import type { CondicionPago } from "../../types/paymentMethod";

export function AdminPaymentMethodsPage() {
	const { isManagerOrSupervisor } = useAdminRole();
	const canManage = isManagerOrSupervisor;

	const {
		register,
		fieldErrors,
		isSubmitting,
		pagoConTarjetaActual,
		onSubmit,
		editingId,
		deletingId,
		resetForm,
		handleEdit,
		handleDelete,
		filtered,
		condicionFilter,
		setCondicionFilter,
		CONDICIONES_PAGO,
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
		recargar,
	} = useAdminPaymentMethods();

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold text-brand-white">Métodos de Pago</h1>
					<p className="text-brand-muted text-sm mt-1">
						{canManage
							? "Registra y consulta las formas y condiciones de pago aceptadas en tienda."
							: "Consulta el catálogo de formas y condiciones de pago disponibles."}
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

			<CrudAlerts error={error} successMsg={successMsg} onClear={clearMessages} />

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
				{/* Formulario de Creación / Edición (solo Gerente y Supervisor) */}
				{canManage && (
					<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
						<div className="flex items-center justify-between mb-5">
							<div>
								<h2 className="text-lg font-semibold text-brand-white">
									{editingId ? `Editar Método #${editingId}` : "Nuevo Método de Pago"}
								</h2>
								<p className="text-xs text-brand-muted mt-0.5">
									Los métodos registrados quedan disponibles para facturación y checkout.
								</p>
							</div>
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
							<div>
								<label
									htmlFor="mp-nombre"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Nombre *
								</label>
								<input
									id="mp-nombre"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Efectivo, Transferencia BAC, Tarjeta..."
									{...register("nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.nombre && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.nombre.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="mp-referencia"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Número de referencia *
								</label>
								<input
									id="mp-referencia"
									type="text"
									maxLength={50}
									disabled={isSubmitting}
									placeholder="Ej. MP-EFECTIVO-01"
									{...register("numero_referencia")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.numero_referencia && (
									<p className="text-xs text-red-400 mt-1.5">
										{fieldErrors.numero_referencia.message}
									</p>
								)}
							</div>

							<div>
								<label
									htmlFor="mp-condicion"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Condición de pago *
								</label>
								<select
									id="mp-condicion"
									disabled={isSubmitting}
									{...register("condicion_pago")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								>
									{CONDICIONES_PAGO.map((cond) => (
										<option key={cond} value={cond}>
											{cond === "Credito" ? "Crédito" : cond}
										</option>
									))}
								</select>
								{fieldErrors.condicion_pago && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.condicion_pago.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="mp-descripcion"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Descripción *
								</label>
								<textarea
									id="mp-descripcion"
									rows={3}
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Detalle o instrucciones de uso de este método de pago..."
									{...register("descripcion")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors resize-none disabled:opacity-60"
								/>
								{fieldErrors.descripcion && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.descripcion.message}</p>
								)}
							</div>

							{/* Switch Pago con tarjeta */}
							<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
								<div>
									<p className="text-sm font-medium text-brand-white">¿Pago con tarjeta?</p>
									<p className="text-xs text-brand-muted">
										{pagoConTarjetaActual
											? "Requiere datos y autorización de tarjeta"
											: "No requiere tarjeta asociada"}
									</p>
								</div>
								<label className="inline-flex items-center cursor-pointer">
									<input
										type="checkbox"
										disabled={isSubmitting}
										{...register("pago_con_tarjeta")}
										className="sr-only peer"
									/>
									<div className="relative w-11 h-6 bg-brand-surface rounded-full peer peer-checked:bg-brand-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-brand-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
								</label>
							</div>

							<div className="pt-2 flex gap-2">
								<button
									type="submit"
									disabled={isSubmitting}
									className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
								>
									{isSubmitting ? (
										<Loader2 size={16} className="animate-spin" />
									) : editingId ? (
										<Save size={16} />
									) : (
										<Plus size={16} />
									)}
									<span>
										{isSubmitting
											? "Guardando..."
											: editingId
												? "Guardar Cambios"
												: "Registrar Método"}
									</span>
								</button>
								{editingId && (
									<button
										type="button"
										disabled={isSubmitting}
										onClick={resetForm}
										className="px-4 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
									>
										Cancelar
									</button>
								)}
							</div>
						</form>
					</div>
				)}

				{/* Tabla */}
				<div
					className={`${
						canManage ? "lg:col-span-8" : "lg:col-span-12"
					} bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl`}
				>
					<div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por nombre, referencia o descripción..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>

						<select
							value={condicionFilter}
							onChange={(e) => setCondicionFilter(e.target.value as "" | CondicionPago)}
							aria-label="Filtrar por condición de pago"
							className="sm:w-48 bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
						>
							<option value="">Todas las condiciones</option>
							<option value="Contado">Contado</option>
							<option value="Credito">Crédito</option>
						</select>
					</div>

					<div className="flex justify-end mb-3">
						<span className="text-xs text-brand-muted">Total en BD: {totalCount} registros</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando métodos de pago...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">ID</th>
										<th className="py-3 px-3">Método / Descripción</th>
										<th className="py-3 px-3">Referencia</th>
										<th className="py-3 px-3">Condición</th>
										<th className="py-3 px-3">Tipo</th>
										{canManage && <th className="py-3 px-3 text-right">Acciones</th>}
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr
												key={item.id_metodo_pago}
												className="hover:bg-brand-bg/40 transition-colors"
											>
												<td className="py-3.5 px-3 font-mono text-xs text-brand-muted">
													#{item.id_metodo_pago}
												</td>
												<td className="py-3.5 px-3">
													<p className="font-medium text-brand-white">{item.nombre}</p>
													<p className="text-xs text-brand-muted mt-0.5 max-w-xs truncate">
														{item.descripcion}
													</p>
												</td>
												<td className="py-3.5 px-3 font-mono text-xs text-brand-white whitespace-nowrap">
													{item.numero_referencia}
												</td>
												<td className="py-3.5 px-3 whitespace-nowrap">
													{item.condicion_pago === "Contado" ? (
														<span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
															Contado
														</span>
													) : (
														<span className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
															Crédito
														</span>
													)}
												</td>
												<td className="py-3.5 px-3 whitespace-nowrap">
													{item.pago_con_tarjeta ? (
														<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-brand-primary/20 text-brand-primary border border-brand-primary/35">
															<CreditCard size={13} /> Con tarjeta
														</span>
													) : (
														<span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-brand-bg border border-brand-divider text-brand-muted">
															<FileText size={13} /> Directo
														</span>
													)}
												</td>
												{canManage && (
													<td className="py-3.5 px-3 text-right whitespace-nowrap">
														<CrudRowActions
															onEdit={() => handleEdit(item)}
															onDelete={() => handleDelete(item.id_metodo_pago)}
															deleting={deletingId === item.id_metodo_pago}
														/>
													</td>
												)}
											</tr>
										))
									) : (
										<tr>
											<td
												colSpan={canManage ? 6 : 5}
												className="py-10 text-center text-brand-muted"
											>
												No hay métodos de pago que coincidan con la búsqueda.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					)}

					<CrudPagination
						page={page}
						hasPrevious={hasPrevious}
						hasNext={hasNext}
						loading={loading}
						onPrevious={() => setPage((p) => Math.max(1, p - 1))}
						onNext={() => setPage((p) => p + 1)}
					/>
				</div>
			</div>
		</section>
	);
}
