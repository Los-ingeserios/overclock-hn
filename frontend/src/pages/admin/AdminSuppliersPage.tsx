import {
	AlertCircle,
	Building,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Edit2,
	Loader2,
	Mail,
	MapPin,
	Phone,
	Plus,
	RefreshCw,
	Search,
	Trash2,
	X,
	XCircle,
} from "lucide-react";
import { useAdminSuppliers } from "../../hooks/useAdminSuppliers";

export function AdminSuppliersPage() {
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
		editingId,
		error,
		successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar,
		addresses,
		loadingAddresses,
		getAddressLabel,
	} = useAdminSuppliers();

	const isEditing = editingId !== null;

	return (
		<section className="max-w-300 mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<Building size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Operaciones y Compras</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Proveedores de Hardware</h1>
					<p className="text-brand-muted text-sm mt-1">
						Directorio oficial de fabricantes, distribuidores de componentes, RTN legal y vías de contacto.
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

			{/* Alertas de Alerta/Éxito */}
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
				{/* Formulario de Creación / Edición */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between mb-2">
						<h2 className="text-lg font-semibold text-brand-white">
							{isEditing ? "Editar Proveedor" : "Registrar Nuevo Proveedor"}
						</h2>
						{isEditing && (
							<button
								type="button"
								onClick={resetForm}
								className="text-xs text-brand-muted hover:text-brand-white flex items-center gap-1 transition-colors cursor-pointer"
							>
								<X size={14} /> Cancelar
							</button>
						)}
					</div>

					<form onSubmit={onSubmit} className="space-y-4" noValidate>
						{/* Nombre del Proveedor */}
						<div>
							<label htmlFor="nombre-proveedor" className="block text-sm font-medium text-brand-white mb-1.5">
								Nombre Comercial / Empresa *
							</label>
							<input
								id="nombre-proveedor"
								type="text"
								disabled={isSubmitting}
								placeholder="Ej. TecnoExpress HN S. de R.L."
								{...register("nombre")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.nombre && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.nombre.message}</p>
							)}
						</div>

						{/* RTN */}
						<div>
							<label htmlFor="rtn-proveedor" className="block text-sm font-medium text-brand-white mb-1.5">
								RTN de la Empresa (14 dígitos) *
							</label>
							<input
								id="rtn-proveedor"
								type="text"
								maxLength={14}
								disabled={isSubmitting}
								placeholder="Ej. 08011999123456"
								{...register("rtn")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.rtn && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.rtn.message}</p>
							)}
						</div>

						{/* Correo Electrónico y Teléfono */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<div>
								<label htmlFor="correo-proveedor" className="block text-xs font-medium text-brand-white mb-1">
									Correo Comercial *
								</label>
								<input
									id="correo-proveedor"
									type="email"
									disabled={isSubmitting}
									placeholder="contacto@empresa.com"
									{...register("correo")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.correo && (
									<p className="text-xs text-red-400 mt-1">{fieldErrors.correo.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="telefono-proveedor" className="block text-xs font-medium text-brand-white mb-1">
									Teléfono de Contacto *
								</label>
								<input
									id="telefono-proveedor"
									type="text"
									disabled={isSubmitting}
									placeholder="+504 2234-5678"
									{...register("telefono")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{fieldErrors.telefono && (
									<p className="text-xs text-red-400 mt-1">{fieldErrors.telefono.message}</p>
								)}
							</div>
						</div>

						{/* Dirección Física (Opcional) */}
						<div>
							<label htmlFor="id-direccion-proveedor" className="block text-xs font-medium text-brand-white mb-1">
								Dirección Física (Opcional)
							</label>
							<select
								id="id-direccion-proveedor"
								disabled={isSubmitting || loadingAddresses}
								{...register("id_direccion")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">-- Sin dirección asignada --</option>
								{addresses.map((a) => (
									<option key={a.id_direccion} value={a.id_direccion}>
										#{a.id_direccion} — {a.calle ? `Calle: ${a.calle}` : "Sin calle"}
									</option>
								))}
							</select>
							<p className="text-[10px] text-brand-muted mt-1">
								Puedes seleccionar una dirección de la lista de ubicaciones o dejarlo en blanco.
							</p>
						</div>

						{/* Estado del Proveedor */}
						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<span className="block text-sm font-medium text-brand-white">Estado</span>
								<span className="text-xs text-brand-muted">
									Estado del proveedor en el sistema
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

						{/* Botón de envío */}
						<div className="pt-3">
							<button
								type="submit"
								disabled={isSubmitting}
								className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSubmitting ? (
									<Loader2 size={16} className="animate-spin" />
								) : isEditing ? (
									<Edit2 size={16} />
								) : (
									<Plus size={16} />
								)}
								<span>{isSubmitting ? "Guardando..." : isEditing ? "Guardar Cambios" : "Crear Proveedor"}</span>
							</button>
						</div>
					</form>
				</div>

				{/* Tabla de Proveedores */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
						<div className="relative flex-1">
							<Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por nombre, RTN, correo o teléfono..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total: {totalCount} proveedores</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando directorio de proveedores...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">Proveedor / RTN</th>
										<th className="py-3 px-3">Contacto</th>
										<th className="py-3 px-3 text-center">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id_proveedor} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="font-semibold text-brand-white flex items-center gap-1.5">
														<Building size={14} className="text-brand-primary shrink-0" />
														<span>{item.nombre}</span>
													</div>
													<div className="font-mono text-[11px] text-brand-muted mt-0.5">
														RTN: {item.rtn}
													</div>
													{item.id_direccion && (
														<div className="text-[10px] text-brand-muted/80 flex items-center gap-1 mt-0.5 truncate max-w-48">
															<MapPin size={10} className="shrink-0" />
															<span className="truncate">{getAddressLabel(item.id_direccion)}</span>
														</div>
													)}
												</td>
												<td className="py-3.5 px-3 text-xs">
													<div className="flex items-center gap-1 text-brand-white">
														<Mail size={12} className="text-brand-muted shrink-0" />
														<span className="truncate max-w-36">{item.correo}</span>
													</div>
													<div className="flex items-center gap-1 text-brand-muted font-mono mt-0.5">
														<Phone size={12} className="shrink-0" />
														<span>{item.telefono}</span>
													</div>
												</td>
												<td className="py-3.5 px-3 text-center">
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
													<div className="flex items-center justify-end gap-1">
														<button
															type="button"
															onClick={() => handleEdit(item)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
															title="Editar proveedor"
														>
															<Edit2 size={15} />
														</button>
														<button
															type="button"
															disabled={deletingId === item.id_proveedor}
															onClick={() => handleDelete(item.id_proveedor)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer"
															title="Eliminar proveedor"
														>
															{deletingId === item.id_proveedor ? (
																<Loader2 size={15} className="animate-spin text-red-400" />
															) : (
																<Trash2 size={15} />
															)}
														</button>
													</div>
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={4} className="py-10 text-center text-brand-muted">
												No hay proveedores registrados.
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