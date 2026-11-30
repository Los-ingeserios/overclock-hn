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
	Store,
	Trash2,
	X,
	XCircle,
} from "lucide-react";
import { useAdminBranches } from "../../hooks/useAdminBranches";

export function AdminBranchesPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
		addresses,
		loadingAddresses,
		getAddressLabel,
		estadoActual,
		filtered,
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
	} = useAdminBranches();

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<Store size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Panel Administrativo</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Gestión de Sucursales</h1>
					<p className="text-brand-muted text-sm mt-1">
						Administra las tiendas físicas, sus direcciones, horarios y datos fiscales para facturación.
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
				{/* Formulario */}
				<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex items-center justify-between mb-5">
						<h2 className="text-lg font-semibold text-brand-white">
							{editingId ? `Editar Sucursal #${editingId}` : "Nueva Sucursal"}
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
							<label htmlFor="sucursal-direccion" className="block text-sm font-medium text-brand-white mb-1.5">
								Dirección *
							</label>
							<select
								id="sucursal-direccion"
								disabled={isSubmitting || loadingAddresses}
								{...register("id_direccion")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">
									{loadingAddresses ? "Cargando direcciones..." : "-- Selecciona una dirección --"}
								</option>
								{addresses.map((a) => (
									<option key={a.id_direccion} value={a.id_direccion}>
										#{a.id_direccion} - {a.calle || "Sin calle"}
									</option>
								))}
							</select>
							{fieldErrors.id_direccion && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_direccion.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="sucursal-rtn" className="block text-sm font-medium text-brand-white mb-1.5">
								RTN de Sucursal *
							</label>
							<input
								id="sucursal-rtn"
								type="text"
								maxLength={14}
								disabled={isSubmitting}
								placeholder="Ej. 08011995123456"
								{...register("rtn")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.rtn && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.rtn.message}</p>
							)}
						</div>

						<div>
							<label htmlFor="sucursal-correo" className="block text-sm font-medium text-brand-white mb-1.5">
								Correo electrónico *
							</label>
							<input
								id="sucursal-correo"
								type="email"
								maxLength={30}
								disabled={isSubmitting}
								placeholder="sucursal@overclock.hn"
								{...register("correo")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.correo && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.correo.message}</p>
							)}
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label htmlFor="hora-apertura" className="block text-sm font-medium text-brand-white mb-1.5">
									Apertura *
								</label>
								<input
									id="hora-apertura"
									type="time"
									disabled={isSubmitting}
									{...register("hora_apertura")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.hora_apertura && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.hora_apertura.message}</p>
								)}
							</div>
							<div>
								<label htmlFor="hora-cierre" className="block text-sm font-medium text-brand-white mb-1.5">
									Cierre *
								</label>
								<input
									id="hora-cierre"
									type="time"
									disabled={isSubmitting}
									{...register("hora_cierre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.hora_cierre && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.hora_cierre.message}</p>
								)}
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label htmlFor="sucursal-telefono" className="block text-sm font-medium text-brand-white mb-1.5">
									Teléfono *
								</label>
								<input
									id="sucursal-telefono"
									type="text"
									maxLength={20}
									disabled={isSubmitting}
									placeholder="Ej. +504 2233-4455"
									{...register("telefono")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.telefono && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.telefono.message}</p>
								)}
							</div>
							<div>
								<label htmlFor="fecha-inauguracion" className="block text-sm font-medium text-brand-white mb-1.5">
									Inauguración *
								</label>
								<input
									id="fecha-inauguracion"
									type="date"
									disabled={isSubmitting}
									{...register("fecha_inauguracion")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.fecha_inauguracion && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.fecha_inauguracion.message}</p>
								)}
							</div>
						</div>

						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<span className="block text-sm font-medium text-brand-white">Estado de la sucursal</span>
								<span className="text-xs text-brand-muted">
									{estadoActual ? "Abierta / Operativa" : "Cerrada / Inactiva"}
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

						<div className="flex gap-2 pt-2">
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
								<span>
									{isSubmitting ? "Guardando..." : editingId ? "Guardar Cambios" : "Crear Sucursal"}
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
								placeholder="Buscar por RTN, correo o teléfono..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total en BD: {totalCount} registros</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando sucursales...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">RTN / Dirección</th>
										<th className="py-3 px-3">Horario</th>
										<th className="py-3 px-3">Contacto</th>
										<th className="py-3 px-3">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id_sucursal} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="font-medium text-brand-white">RTN: {item.rtn}</div>
													<div className="text-xs text-brand-muted">
														{getAddressLabel(item.id_direccion)}
													</div>
												</td>
												<td className="py-3.5 px-3 text-brand-muted">
													{item.hora_apertura} - {item.hora_cierre}
												</td>
												<td className="py-3.5 px-3">
													<div className="text-brand-white text-xs">{item.correo}</div>
													<div className="text-brand-muted text-xs">{item.telefono}</div>
												</td>
												<td className="py-3.5 px-3">
													{item.estado ? (
														<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
															<CheckCircle2 size={13} /> Operativa
														</span>
													) : (
														<span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
															<XCircle size={13} /> Inactiva
														</span>
													)}
												</td>
												<td className="py-3.5 px-3">
													<div className="flex items-center justify-end gap-2">
														<button
															type="button"
															onClick={() => handleEdit(item)}
															className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer"
															title="Editar"
														>
															<Pencil size={16} />
														</button>
														<button
															type="button"
															disabled={deletingId === item.id_sucursal}
															onClick={() => handleDelete(item.id_sucursal)}
															className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer"
															title="Eliminar"
														>
															{deletingId === item.id_sucursal ? (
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
												No hay sucursales registradas.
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