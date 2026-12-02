import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Edit2,
	KeyRound,
	Loader2,
	Plus,
	RefreshCw,
	Save,
	Search,
	Shield,
	ShieldAlert,
	ShieldCheck,
	Trash2,
	User,
	UserCheck,
	UserCog,
	UserX,
	X,
} from "lucide-react";
import { useAdminUsers } from "../../hooks/useAdminUsers";

export function AdminUsersPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
		isAdminWatch,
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
		sellers,
		branches,
		loadingLookups,
		getSellerLabel,
		getBranchLabel,
	} = useAdminUsers();

	const isEditing = editingId !== null;

	const getRoleBadge = (isAdmin: boolean, role?: string | null) => {
		if (!isAdmin) {
			return (
				<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
					<User size={12} /> Cliente
				</span>
			);
		}

		switch (role) {
			case "GEN":
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
						<ShieldAlert size={12} /> Gerente General (GEN)
					</span>
				);
			case "SUP":
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
						<ShieldCheck size={12} /> Supervisor (SUP)
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-primary/20 text-brand-primary border border-brand-primary/30">
						<Shield size={12} /> Empleado (EMPL)
					</span>
				);
		}
	};

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<UserCog size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">Gestión de Accesos</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Usuarios del Sistema</h1>
					<p className="text-brand-muted text-sm mt-1">
						Administración de cuentas de acceso, asignación de roles administrativos y vinculación de sucursales.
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
				{/* Formulario de Registro / Edición */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between mb-2">
						<h2 className="text-lg font-semibold text-brand-white">
							{isEditing ? `Editar Usuario #${editingId}` : "Registrar Nuevo Usuario"}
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
						{/* Nombre de usuario */}
						<div>
							<label htmlFor="usuario-username" className="block text-sm font-medium text-brand-white mb-1.5">
								Nombre de Usuario (Username) *
							</label>
							<input
								id="usuario-username"
								type="text"
								placeholder="ej. jdoe"
								disabled={isSubmitting}
								{...register("username")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.username && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.username.message}</p>
							)}
						</div>

						{/* Email */}
						<div>
							<label htmlFor="usuario-email" className="block text-sm font-medium text-brand-white mb-1.5">
								Correo Electrónico *
							</label>
							<input
								id="usuario-email"
								type="email"
								placeholder="ej. usuario@overclock.hn"
								disabled={isSubmitting}
								{...register("email")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.email && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.email.message}</p>
							)}
						</div>

						{/* Contraseña */}
						<div>
							<label htmlFor="usuario-password" className="block text-sm font-medium text-brand-white mb-1.5 flex items-center justify-between">
								<span>Contraseña {isEditing ? "(Dejar en blanco para mantener)" : "*"}</span>
								<KeyRound size={14} className="text-brand-muted" />
							</label>
							<input
								id="usuario-password"
								type="password"
								placeholder={isEditing ? "•••••••• (Sin cambios)" : "Mínimo 8 caracteres"}
								disabled={isSubmitting}
								{...register("password")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.password && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.password.message}</p>
							)}
						</div>

						{/* URL Imagen */}
						<div>
							<label htmlFor="usuario-img" className="block text-sm font-medium text-brand-white mb-1.5">
								URL Foto de Perfil (Opcional)
							</label>
							<input
								id="usuario-img"
								type="url"
								placeholder="https://..."
								disabled={isSubmitting}
								{...register("url_img")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.url_img && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.url_img.message}</p>
							)}
						</div>

						{/* Toggle Administrador */}
						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<span className="block text-sm font-medium text-brand-white">Acceso Administrativo</span>
								<span className="text-xs text-brand-muted">
									Habilita permisos para ingresar al panel Admin
								</span>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<input
									type="checkbox"
									disabled={isSubmitting}
									{...register("is_admin")}
									className="sr-only peer"
								/>
								<div className="w-11 h-6 bg-brand-divider peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
							</label>
						</div>

						{/* Opciones adicionales si es Administrador */}
						{isAdminWatch && (
							<div className="bg-brand-bg/80 border border-brand-glass rounded-xl p-4 space-y-3.5">
								<span className="block text-xs font-semibold uppercase tracking-wider text-brand-primary">
									Parámetros de Personal Administrativo
								</span>

								{/* Rol Admin */}
								<div>
									<label htmlFor="usuario-rol" className="block text-xs font-medium text-brand-white mb-1">
										Rol Administrativo *
									</label>
									<select
										id="usuario-rol"
										disabled={isSubmitting}
										{...register("rol_admin")}
										className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
									>
										<option value="">-- Selecciona un rol --</option>
										<option value="EMPL">Empleado (EMPL) - Acceso a ventas e inventario</option>
										<option value="SUP">Supervisor (SUP) - Gestión avanzada de catálogo</option>
										<option value="GEN">Gerente General (GEN) - Acceso total y usuarios</option>
									</select>
									{fieldErrors.rol_admin && (
										<p className="text-xs text-red-400 mt-1">{fieldErrors.rol_admin.message}</p>
									)}
								</div>

								{/* Sucursal Asignada */}
								<div>
									<label htmlFor="usuario-sucursal" className="block text-xs font-medium text-brand-white mb-1">
										Sucursal Principal (Opcional)
									</label>
									<select
										id="usuario-sucursal"
										disabled={isSubmitting || loadingLookups}
										{...register("sucursal")}
										className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
									>
										<option value="">-- Ninguna sucursal --</option>
										{branches.map((b) => (
											<option key={b.id_sucursal} value={b.id_sucursal}>
												Sucursal #{b.id_sucursal} (RTN: {b.rtn})
											</option>
										))}
									</select>
								</div>

								{/* Ficha de Vendedor */}
								<div>
									<label htmlFor="usuario-vendedor" className="block text-xs font-medium text-brand-white mb-1">
										Ficha de Vendedor Asociada (Opcional)
									</label>
									<select
										id="usuario-vendedor"
										disabled={isSubmitting || loadingLookups}
										{...register("vendedor")}
										className="w-full bg-brand-surface border border-brand-glass rounded-xl px-3 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors"
									>
										<option value="">-- Ningún vendedor --</option>
										{sellers.map((s) => (
											<option key={s.id_vendedor} value={s.id_vendedor}>
												{s.primer_nombre} {s.primer_apellido} (DNI: {s.dni})
											</option>
										))}
									</select>
								</div>
							</div>
						)}

						{/* Toggle Estado Activo/Suspendido */}
						<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
							<div>
								<span className="block text-sm font-medium text-brand-white">Estado de la Cuenta</span>
								<span className="text-xs text-brand-muted">
									Habilita el inicio de sesión en la plataforma
								</span>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<input
									type="checkbox"
									disabled={isSubmitting}
									{...register("is_active")}
									className="sr-only peer"
								/>
								<div className="w-11 h-6 bg-brand-divider peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
							</label>
						</div>

						{/* Botón enviar */}
						<div className="pt-3">
							<button
								type="submit"
								disabled={isSubmitting}
								className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSubmitting ? (
									<Loader2 size={16} className="animate-spin" />
								) : isEditing ? (
									<Save size={16} />
								) : (
									<Plus size={16} />
								)}
								<span>{isSubmitting ? "Guardando..." : isEditing ? "Guardar Cambios" : "Crear Usuario"}</span>
							</button>
						</div>
					</form>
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
								placeholder="Buscar por usuario, correo o rol..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						<span className="text-xs text-brand-muted shrink-0">Total: {totalCount} cuentas</span>
					</div>

					{loading ? (
						<div className="flex flex-col items-center justify-center py-16 text-brand-muted gap-3">
							<Loader2 className="w-7 h-7 text-brand-primary animate-spin" />
							<p className="text-sm">Cargando cuentas de usuario...</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-left border-collapse">
								<thead>
									<tr className="border-b border-brand-divider text-xs uppercase tracking-wider text-brand-muted">
										<th className="py-3 px-3">Usuario / Email</th>
										<th className="py-3 px-3">Tipo / Rol</th>
										<th className="py-3 px-3 text-center">Estado</th>
										<th className="py-3 px-3 text-right">Acciones</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/60 text-sm">
									{filtered.length > 0 ? (
										filtered.map((item) => (
											<tr key={item.id} className="hover:bg-brand-bg/40 transition-colors">
												<td className="py-3.5 px-3">
													<div className="flex items-center gap-2.5">
														{item.url_img ? (
															<img
																src={item.url_img}
																alt={item.username}
																className="w-8 h-8 rounded-full object-cover border border-brand-glass shrink-0"
															/>
														) : (
															<div className="w-8 h-8 rounded-full bg-brand-glass border border-brand-divider flex items-center justify-center text-brand-white font-bold text-xs shrink-0">
																{item.username.charAt(0).toUpperCase()}
															</div>
														)}
														<div>
															<div className="font-semibold text-brand-white flex items-center gap-1.5">
																<span>{item.username}</span>
																<span className="text-[10px] text-brand-muted font-normal">
																	(ID #{item.id})
																</span>
															</div>
															<div className="text-xs text-brand-muted">{item.email}</div>
														</div>
													</div>
												</td>
												<td className="py-3.5 px-3 text-xs">
													<div>{getRoleBadge(item.is_admin, item.rol_admin)}</div>
													{item.is_admin && (
														<div className="text-[11px] text-brand-muted mt-1 space-y-0.5">
															{item.sucursal && <div>🏢 {getBranchLabel(item.sucursal)}</div>}
															{item.vendedor && <div>💼 {getSellerLabel(item.vendedor)}</div>}
														</div>
													)}
												</td>
												<td className="py-3.5 px-3 text-center">
													{item.is_active ? (
														<span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
															<UserCheck size={12} /> Activa
														</span>
													) : (
														<span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
															<UserX size={12} /> Suspendida
														</span>
													)}
												</td>
												<td className="py-3.5 px-3">
													<div className="flex items-center justify-end gap-1">
														<button
															type="button"
															onClick={() => handleEdit(item)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
															title="Editar permisos o datos de usuario"
														>
															<Edit2 size={15} />
														</button>
														<button
															type="button"
															disabled={deletingId === item.id}
															onClick={() => handleDelete(item.id)}
															className="p-1.5 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40 cursor-pointer"
															title="Eliminar usuario"
														>
															{deletingId === item.id ? (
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
												No hay cuentas de usuario registradas.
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