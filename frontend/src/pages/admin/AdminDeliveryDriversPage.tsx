import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Loader2,
	Pencil,
	Plus,
	RefreshCw,
	Search,
	Trash2,
	Truck,
	UserCheck,
	X,
	XCircle,
} from "lucide-react";
import { useAdminDeliveryDrivers } from "../../hooks/useAdminDeliveryDrivers";

export function AdminDeliveryDriversPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		estadoActual,
		onSubmit,
		filtered,
		companies,
		loadingCompanies,
		getCompanyName,
		totalCount,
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
	} = useAdminDeliveryDrivers();

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<UserCheck size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Panel Administrativo</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Gestión de Repartidores</h1>
					<p className="text-brand-muted text-sm mt-1">
						Administra el personal de entrega asignado a las empresas repartidoras.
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

			{/* Alertas de feedback */}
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
				{/* Formulario */}
				<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex items-center justify-between mb-5">
						<h2 className="text-lg font-semibold text-brand-white">
							{editingId ? `Editar Repartidor #${editingId}` : "Nuevo Repartidor"}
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
						<div>
							<label htmlFor="repartidor-empresa" className="block text-sm font-medium text-brand-white mb-1.5">
								Empresa repartidora *
							</label>
							<select
								id="repartidor-empresa"
								disabled={isSubmitting || loadingCompanies}
								{...register("id_empresa")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">
									{loadingCompanies ? "Cargando empresas..." : "Selecciona una empresa repartidora..."}
								</option>
								{companies.map((company) => (
									<option key={company.id_empresa} value={String(company.id_empresa)}>
										{company.nombre}
									</option>
								))}
							</select>
							{fieldErrors.id_empresa && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_empresa.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="repartidor-dni" className="block text-sm font-medium text-brand-white mb-1.5">
								DNI *
							</label>
							<input
								id="repartidor-dni"
								type="text"
								maxLength={13}
								disabled={isSubmitting}
								placeholder="Ej. 0801199912345"
								{...register("dni")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.dni ? (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.dni.message}</p>
							) : (
								<p className="text-xs text-brand-muted mt-1">
									Debe contener exactamente 13 caracteres numéricos.
								</p>
							)}
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label htmlFor="repartidor-p-nombre" className="block text-sm font-medium text-brand-white mb-1.5">
									Primer nombre *
								</label>
								<input
									id="repartidor-p-nombre"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Juan"
									{...register("primer_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.primer_nombre && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.primer_nombre.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="repartidor-s-nombre" className="block text-sm font-medium text-brand-white mb-1.5">
									Segundo nombre
								</label>
								<input
									id="repartidor-s-nombre"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Carlos"
									{...register("segundo_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.segundo_nombre && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.segundo_nombre.message}</p>
								)}
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label htmlFor="repartidor-p-apellido" className="block text-sm font-medium text-brand-white mb-1.5">
									Primer apellido *
								</label>
								<input
									id="repartidor-p-apellido"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Pérez"
									{...register("primer_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.primer_apellido && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.primer_apellido.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="repartidor-s-apellido" className="block text-sm font-medium text-brand-white mb-1.5">
									Segundo apellido
								</label>
								<input
									id="repartidor-s-apellido"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Gómez"
									{...register("segundo_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.segundo_apellido && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.segundo_apellido.message}</p>
								)}
							</div>
						</div>

						<div>
							<label htmlFor="repartidor-fecha-nac" className="block text-sm font-medium text-brand-white mb-1.5">
								Fecha de nacimiento *
							</label>
							<input
								id="repartidor-fecha-nac"
								type="date"
								disabled={isSubmitting}
								{...register("fecha_nacimiento")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.fecha_nacimiento && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.fecha_nacimiento.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="repartidor-telefono" className="block text-sm font-medium text-brand-white mb-1.5">
								Teléfono *
							</label>
							<input
								id="repartidor-telefono"
								type="text"
								maxLength={20}
								disabled={isSubmitting}
								placeholder="Ej. 9876-5432"
								{...register("telefono")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.telefono && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.telefono.message}</p>
							)}
						</div>

						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<p className="text-sm font-medium text-brand-white">Estado</p>
								<p className="text-xs text-brand-muted">
									{estadoActual ? "Repartidor activo" : "Repartidor inactivo"}
								</p>
							</div>
							<label className="inline-flex items-center cursor-pointer">
								<input
									type="checkbox"
									disabled={isSubmitting}
									{...register("estado")}
									className="sr-only peer"
								/>
								<div className="relative w-11 h-6 bg-brand-surface rounded-full peer peer-checked:bg-brand-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-brand-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
							</label>
						</div>

						<div className="flex gap-2 pt-2">
							<button
								type="submit"
								disabled={isSubmitting || loadingCompanies}
								className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
								<span>
									{isSubmitting ? "Guardando..." : editingId ? "Guardar Cambios" : "Crear Repartidor"}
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

				{/* Tabla */}
				<div className="lg:col-span-8 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por repartidor, DNI, empresa o teléfono..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total en BD: {totalCount} registros</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando repartidores...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">ID</th>
										<th className="py-3 px-3">Repartidor</th>
										<th className="py-3 px-3">DNI</th>
										<th className="py-3 px-3">Empresa Repartidora</th>
										<th className="py-3 px-3">Teléfono</th>
										<th className="py-3 px-3">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => {
											const fullName = `${item.primer_nombre} ${item.segundo_nombre ?? ""} ${item.primer_apellido} ${item.segundo_apellido ?? ""}`.trim();
											return (
												<tr key={item.id_repartidor} className="hover:bg-brand-bg/40 transition-colors">
													<td className="py-3.5 px-3 font-mono text-xs text-brand-muted">
														#{item.id_repartidor}
													</td>
													<td className="py-3.5 px-3 font-medium text-brand-white">
														{fullName}
													</td>
													<td className="py-3.5 px-3 font-mono text-xs text-brand-white">
														{item.dni}
													</td>
													<td className="py-3.5 px-3">
														<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-brand-bg border border-brand-divider text-brand-white">
															<Truck size={12} className="text-brand-primary" />
															{getCompanyName(item.id_empresa)}
														</span>
													</td>
													<td className="py-3.5 px-3 text-xs text-brand-white">
														{item.telefono}
													</td>
													<td className="py-3.5 px-3">
														{item.estado ? (
															<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
																<CheckCircle2 size={13} /> Activo
															</span>
														) : (
															<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
																<XCircle size={13} /> Inactivo
															</span>
														)}
													</td>
													<td className="py-3.5 px-3">
														<div className="flex items-center justify-end gap-2">
															<button
																type="button"
																onClick={() => handleEdit(item)}
																disabled={deletingId === item.id_repartidor}
																className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer"
																title="Editar"
															>
																<Pencil size={16} />
															</button>
															<button
																type="button"
																onClick={() => handleDelete(item.id_repartidor)}
																disabled={deletingId === item.id_repartidor}
																className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer"
																title="Eliminar"
															>
																{deletingId === item.id_repartidor ? (
																	<Loader2 size={16} className="animate-spin" />
																) : (
																	<Trash2 size={16} />
																)}
															</button>
														</div>
													</td>
												</tr>
											);
										})
									) : (
										<tr>
											<td colSpan={7} className="py-10 text-center text-brand-muted">
												No hay repartidores que coincidan con la búsqueda.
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
		</section>
	);
}
