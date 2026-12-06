import { Briefcase, CheckCircle2, Loader2, Pencil, Plus, RefreshCw, Search, X, XCircle } from "lucide-react";
import { CrudAlerts } from "../../components/admin/CrudAlerts";
import { CrudPagination } from "../../components/admin/CrudPagination";
import { CrudRowActions } from "../../components/admin/CrudRowActions";
import { useAdminSellers } from "../../hooks/useAdminSellers";
import { formatClientName } from "../../lib/format";
import { MAX_BIRTH_DATE } from "../../schemas/seller.schema";

export function AdminSellersPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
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
	} = useAdminSellers();

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<Briefcase size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Panel Administrativo</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Gestión de Vendedores</h1>
					<p className="text-brand-muted text-sm mt-1">
						Administra al personal de ventas interno asociado al módulo de facturación.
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
				{/* Formulario */}
				<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex items-center justify-between mb-5">
						<h2 className="text-lg font-semibold text-brand-white">
							{editingId ? `Editar Vendedor #${editingId}` : "Nuevo Vendedor"}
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
							<label htmlFor="vendedor-dni" className="block text-sm font-medium text-brand-white mb-1.5">
								DNI *
							</label>
							<input
								id="vendedor-dni"
								type="text"
								maxLength={13}
								disabled={isSubmitting}
								placeholder="Ej. 0801199512345"
								{...register("dni")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.dni && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.dni.message}</p>
							)}
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label
									htmlFor="primer-nombre"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Primer Nombre *
								</label>
								<input
									id="primer-nombre"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Carlos"
									{...register("primer_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.primer_nombre && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.primer_nombre.message}</p>
								)}
							</div>
							<div>
								<label
									htmlFor="segundo-nombre"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Segundo Nombre
								</label>
								<input
									id="segundo-nombre"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Alberto"
									{...register("segundo_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label
									htmlFor="primer-apellido"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Primer Apellido *
								</label>
								<input
									id="primer-apellido"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. Mendoza"
									{...register("primer_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.primer_apellido && (
									<p className="text-xs text-red-400 mt-1.5">{fieldErrors.primer_apellido.message}</p>
								)}
							</div>
							<div>
								<label
									htmlFor="segundo-apellido"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Segundo Apellido
								</label>
								<input
									id="segundo-apellido"
									type="text"
									maxLength={100}
									disabled={isSubmitting}
									placeholder="Ej. López"
									{...register("segundo_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<div>
								<label
									htmlFor="fecha-contratacion"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Contratación *
								</label>
								<input
									id="fecha-contratacion"
									type="date"
									disabled={isSubmitting}
									{...register("fecha_contratacion")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.fecha_contratacion && (
									<p className="text-xs text-red-400 mt-1.5">
										{fieldErrors.fecha_contratacion.message}
									</p>
								)}
							</div>
							<div>
								<label
									htmlFor="fecha-nacimiento"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Nacimiento *
								</label>
								<input
									id="fecha-nacimiento"
									type="date"
									max={MAX_BIRTH_DATE}
									disabled={isSubmitting}
									{...register("fecha_nacimiento")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.fecha_nacimiento && (
									<p className="text-xs text-red-400 mt-1.5">
										{fieldErrors.fecha_nacimiento.message}
									</p>
								)}
							</div>
						</div>

						<div>
							<label
								htmlFor="vendedor-telefono"
								className="block text-sm font-medium text-brand-white mb-1.5"
							>
								Teléfono *
							</label>
							<input
								id="vendedor-telefono"
								type="text"
								maxLength={20}
								disabled={isSubmitting}
								placeholder="Ej. +504 9988-7766"
								{...register("telefono")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.telefono && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.telefono.message}</p>
							)}
						</div>

						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<span className="block text-sm font-medium text-brand-white">Estado del vendedor</span>
								<span className="text-xs text-brand-muted">
									{estadoActual ? "Activo (Disponible para facturas)" : "Inactivo"}
								</span>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<input
									type="checkbox"
									disabled={isSubmitting}
									{...register("estado")}
									className="sr-only peer"
								/>
								<div className="w-11 h-6 bg-brand-divider peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary" />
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
									{isSubmitting ? "Guardando..." : editingId ? "Guardar Cambios" : "Crear Vendedor"}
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
								placeholder="Buscar por DNI, nombre o teléfono..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total en BD: {totalCount} registros</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando vendedores...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">DNI / Nombre</th>
										<th className="py-3 px-3">Teléfono</th>
										<th className="py-3 px-3">Contratación</th>
										<th className="py-3 px-3">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr
												key={item.id_vendedor}
												className="hover:bg-brand-bg/40 transition-colors"
											>
												<td className="py-3.5 px-3">
													<div className="font-medium text-brand-white">
														{formatClientName(item)}
													</div>
													<div className="font-mono text-xs text-brand-muted">
														DNI: {item.dni}
													</div>
												</td>
												<td className="py-3.5 px-3 text-brand-muted">{item.telefono}</td>
												<td className="py-3.5 px-3 text-brand-muted">
													{item.fecha_contratacion}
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
												<td className="py-3.5 px-3 text-right">
													<CrudRowActions
														onEdit={() => handleEdit(item)}
														onDelete={() => handleDelete(item.id_vendedor)}
														deleting={deletingId === item.id_vendedor}
													/>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={5} className="py-10 text-center text-brand-muted">
												No hay vendedores registrados.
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
