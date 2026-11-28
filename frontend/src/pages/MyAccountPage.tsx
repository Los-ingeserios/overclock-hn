import { Link } from "react-router-dom";
import {
	AlertCircle,
	CheckCircle2,
	Loader2,
	MapPin,
	Package,
	Pencil,
	Plus,
	RefreshCw,
	Save,
	ShieldCheck,
	Star,
	Trash2,
	User,
	X,
} from "lucide-react";
import { useMyAccount, type AccountTab } from "../hooks/useMyAccount";
import { MAX_BIRTH_DATE } from "../schemas/client.schema";
import { formatClientName } from "../lib/format";

export function MyAccountPage() {
	const {
		user,
		activeTab,
		setActiveTab,
		profile,
		addresses,
		cities,
		loading,
		error,
		successMsg,
		clearMessages,
		recargar,
		profileRegister,
		profileErrors,
		isSavingProfile,
		onSaveProfile,
		addressRegister,
		addressErrors,
		isSavingAddress,
		editingAddressId,
		deletingAddressId,
		settingDefaultId,
		resetAddressForm,
		handleEditAddress,
		onSaveAddress,
		handleSetDefaultAddress,
		handleDeleteAddress,
	} = useMyAccount();

	const tabs: { id: AccountTab; label: string; icon: typeof User; count?: number }[] = [
		{ id: "perfil", label: "Mi Perfil y SAR", icon: User },
		{ id: "direcciones", label: "Mis Direcciones", icon: MapPin, count: addresses.length },
		{ id: "pedidos", label: "Mis Pedidos", icon: Package },
	];

	if (loading) {
		return (
			<section className="max-w-300 mx-auto px-5 py-24 flex flex-col items-center justify-center text-brand-muted gap-3">
				<Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
				<p className="text-sm">Cargando tu cuenta...</p>
			</section>
		);
	}

	return (
		<section className="max-w-300 mx-auto px-5 py-10">
			{/* Encabezado de cuenta */}
			<div className="mb-8 bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl">
				<div className="flex items-center gap-4">
					<div className="w-14 h-14 rounded-2xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary font-bold text-xl uppercase shrink-0">
						{user?.username?.slice(0, 2) ?? "OH"}
					</div>
					<div>
						<div className="flex flex-wrap items-center gap-2">
							<h1 className="text-2xl sm:text-3xl font-bold text-brand-white">
								{profile ? formatClientName(profile) : user?.username}
							</h1>
							{profile ? (
								<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
									<ShieldCheck size={13} /> Perfil de cliente activo
								</span>
							) : (
								<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
									Perfil fiscal pendiente
								</span>
							)}
						</div>
						<p className="text-sm text-brand-muted mt-1">
							@{user?.username} {user?.email ? `· ${user.email}` : ""}
						</p>
					</div>
				</div>

				<button
					type="button"
					onClick={recargar}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary transition-colors cursor-pointer"
				>
					<RefreshCw size={14} />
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

			{/* Pestañas */}
			<div className="flex flex-wrap gap-2 mb-6">
				{tabs.map(({ id, label, icon: Icon, count }) => {
					const isActive = activeTab === id;
					return (
						<button
							key={id}
							type="button"
							onClick={() => {
								clearMessages();
								setActiveTab(id);
							}}
							className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
								isActive
									? "bg-brand-primary text-brand-white border-brand-primary shadow-md"
									: "bg-brand-surface/40 text-brand-muted border-brand-divider hover:text-brand-white hover:border-brand-primary/50"
							}`}
						>
							<Icon size={16} />
							<span>{label}</span>
							{count !== undefined && (
								<span
									className={`text-xs px-2 py-0.5 rounded-full ${
										isActive ? "bg-brand-white/20 text-brand-white" : "bg-brand-bg text-brand-muted"
									}`}
								>
									{count}
								</span>
							)}
						</button>
					);
				})}
			</div>

			{/* TAB 1: MI PERFIL Y DATOS FISCALES SAR */}
			{activeTab === "perfil" && (
				<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 sm:p-8 shadow-xl">
					{!profile && (
						<div className="mb-6 p-4 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 text-sm text-brand-white">
							<p className="font-semibold text-brand-primary mb-1">
								Completa tus datos de cliente una sola vez
							</p>
							<p className="text-brand-muted text-xs leading-relaxed">
								Necesitamos tu información personal y fiscal (SAR) para habilitar tus direcciones de
								envío, compras en línea y emisión de facturas legales.
							</p>
						</div>
					)}

					<form onSubmit={onSaveProfile} className="space-y-5" noValidate>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<label htmlFor="prof-dni" className="block text-sm font-medium text-brand-white mb-1.5">
									DNI (13 dígitos) *
								</label>
								<input
									id="prof-dni"
									type="text"
									maxLength={13}
									disabled={isSavingProfile}
									placeholder="0801199804521"
									{...profileRegister("dni")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.dni && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.dni.message}</p>
								)}
							</div>

							<div>
								<label htmlFor="prof-rtn" className="block text-sm font-medium text-brand-white mb-1.5">
									RTN (14 dígitos, opcional)
								</label>
								<input
									id="prof-rtn"
									type="text"
									maxLength={14}
									disabled={isSavingProfile}
									placeholder="08011998045214"
									{...profileRegister("rtn")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.rtn && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.rtn.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="prof-pnombre"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Primer nombre *
								</label>
								<input
									id="prof-pnombre"
									type="text"
									maxLength={100}
									disabled={isSavingProfile}
									{...profileRegister("primer_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.primer_nombre && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.primer_nombre.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="prof-snombre"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Segundo nombre
								</label>
								<input
									id="prof-snombre"
									type="text"
									maxLength={100}
									disabled={isSavingProfile}
									placeholder="Opcional"
									{...profileRegister("segundo_nombre")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
							</div>

							<div>
								<label
									htmlFor="prof-papellido"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Primer apellido *
								</label>
								<input
									id="prof-papellido"
									type="text"
									maxLength={100}
									disabled={isSavingProfile}
									{...profileRegister("primer_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.primer_apellido && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.primer_apellido.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="prof-sapellido"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Segundo apellido
								</label>
								<input
									id="prof-sapellido"
									type="text"
									maxLength={100}
									disabled={isSavingProfile}
									placeholder="Opcional"
									{...profileRegister("segundo_apellido")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
							</div>

							<div>
								<label
									htmlFor="prof-fnac"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Fecha de nacimiento *
								</label>
								<input
									id="prof-fnac"
									type="date"
									max={MAX_BIRTH_DATE}
									disabled={isSavingProfile}
									{...profileRegister("fecha_nacimiento")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.fecha_nacimiento && (
									<p className="text-xs text-red-400 mt-1">
										{profileErrors.fecha_nacimiento.message}
									</p>
								)}
							</div>

							<div>
								<label htmlFor="prof-tel" className="block text-sm font-medium text-brand-white mb-1.5">
									Teléfono *
								</label>
								<input
									id="prof-tel"
									type="tel"
									maxLength={20}
									disabled={isSavingProfile}
									placeholder="+504 9812-3456"
									{...profileRegister("telefono")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.telefono && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.telefono.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="prof-correo"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Correo de facturación *
								</label>
								<input
									id="prof-correo"
									type="email"
									maxLength={100}
									disabled={isSavingProfile}
									{...profileRegister("correo")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.correo && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.correo.message}</p>
								)}
							</div>

							<div>
								<label
									htmlFor="prof-razon"
									className="block text-sm font-medium text-brand-white mb-1.5"
								>
									Razón social (opcional, empresas)
								</label>
								<input
									id="prof-razon"
									type="text"
									maxLength={50}
									disabled={isSavingProfile}
									placeholder="Ej. Inversiones Tech S. de R.L."
									{...profileRegister("razon_social")}
									className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
								/>
								{profileErrors.razon_social && (
									<p className="text-xs text-red-400 mt-1">{profileErrors.razon_social.message}</p>
								)}
							</div>
						</div>

						<div className="pt-2 flex justify-end">
							<button
								type="submit"
								disabled={isSavingProfile}
								className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-7 py-3 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
							>
								{isSavingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
								<span>
									{isSavingProfile
										? "Guardando..."
										: profile
											? "Guardar Cambios"
											: "Guardar y Activar Perfil"}
								</span>
							</button>
						</div>
					</form>
				</div>
			)}

			{/* TAB 2: MIS DIRECCIONES DE ENVÍO */}
			{activeTab === "direcciones" &&
				(!profile ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<MapPin size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">
							Completa primero tu perfil de cliente
						</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Para guardar direcciones de envío y usarlas en el Checkout, registra primero tus datos
							personales en la pestaña Mi Perfil.
						</p>
						<button
							type="button"
							onClick={() => setActiveTab("perfil")}
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors cursor-pointer"
						>
							Ir a Mi Perfil
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
						{/* Formulario de dirección */}
						<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 shadow-xl">
							<div className="flex items-center justify-between mb-5">
								<h2 className="text-lg font-semibold text-brand-white">
									{editingAddressId ? "Editar Dirección" : "Nueva Dirección de Envío"}
								</h2>
								{editingAddressId && (
									<button
										type="button"
										onClick={resetAddressForm}
										className="text-brand-muted hover:text-brand-white cursor-pointer"
									>
										<X size={18} />
									</button>
								)}
							</div>

							<form onSubmit={onSaveAddress} className="space-y-4" noValidate>
								<div>
									<label
										htmlFor="my-ciudad"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Ciudad *
									</label>
									<select
										id="my-ciudad"
										disabled={isSavingAddress}
										{...addressRegister("id_ciudad")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									>
										<option value="">Selecciona una ciudad...</option>
										{cities.map((c) => (
											<option key={c.id_ciudad} value={String(c.id_ciudad)}>
												{c.nombre}
											</option>
										))}
									</select>
									{addressErrors.id_ciudad && (
										<p className="text-xs text-red-400 mt-1">{addressErrors.id_ciudad.message}</p>
									)}
								</div>

								<div>
									<label
										htmlFor="my-calle"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Calle / Colonia *
									</label>
									<input
										id="my-calle"
										type="text"
										maxLength={100}
										disabled={isSavingAddress}
										placeholder="Ej. Col. Kennedy, Bloque 4, Casa 12"
										{...addressRegister("calle")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
									{addressErrors.calle && (
										<p className="text-xs text-red-400 mt-1">{addressErrors.calle.message}</p>
									)}
								</div>

								<div>
									<label
										htmlFor="my-ref"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Referencias
									</label>
									<textarea
										id="my-ref"
										rows={3}
										maxLength={200}
										disabled={isSavingAddress}
										placeholder="Portón negro, frente al parque..."
										{...addressRegister("referencias")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors resize-none disabled:opacity-60"
									/>
									{addressErrors.referencias && (
										<p className="text-xs text-red-400 mt-1">{addressErrors.referencias.message}</p>
									)}
								</div>

								<div className="flex items-center justify-between bg-brand-bg/60 border border-brand-divider rounded-xl px-4 py-3">
									<div>
										<p className="text-sm font-medium text-brand-white">Dirección principal</p>
										<p className="text-xs text-brand-muted">Usar por defecto en el checkout</p>
									</div>
									<label className="inline-flex items-center cursor-pointer">
										<input
											type="checkbox"
											disabled={isSavingAddress}
											{...addressRegister("predeterminada")}
											className="sr-only peer"
										/>
										<div className="relative w-11 h-6 bg-brand-surface rounded-full peer peer-checked:bg-brand-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-brand-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
									</label>
								</div>

								<div className="flex gap-2 pt-2">
									<button
										type="submit"
										disabled={isSavingAddress}
										className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
									>
										{isSavingAddress ? (
											<Loader2 size={16} className="animate-spin" />
										) : (
											<Plus size={16} />
										)}
										<span>{editingAddressId ? "Guardar Cambios" : "Agregar Dirección"}</span>
									</button>
									{editingAddressId && (
										<button
											type="button"
											onClick={resetAddressForm}
											className="px-4 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
										>
											Cancelar
										</button>
									)}
								</div>
							</form>
						</div>

						{/* Lista de direcciones guardadas */}
						<div className="lg:col-span-7 space-y-4">
							{addresses.length > 0 ? (
								addresses.map((dir) => (
									<article
										key={dir.id_direccion_cliente}
										className={`bg-brand-surface/40 border rounded-2xl p-5 shadow-lg transition-colors ${
											dir.predeterminada ? "border-brand-primary/50" : "border-brand-divider"
										}`}
									>
										<div className="flex items-start justify-between gap-4">
											<div className="space-y-1.5">
												<div className="flex flex-wrap items-center gap-2">
													<h3 className="text-base font-semibold text-brand-white">
														{dir.calle}
													</h3>
													{dir.predeterminada && (
														<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-primary/20 text-brand-primary border border-brand-primary/40">
															<Star size={11} className="fill-brand-primary" /> Principal
														</span>
													)}
												</div>

												<p className="text-xs text-brand-muted">
													{[dir.ciudad_nombre, dir.departamento_nombre, dir.pais_nombre]
														.filter(Boolean)
														.join(", ")}
												</p>

												{dir.referencias && (
													<p className="text-xs text-brand-muted/90 pt-1">
														{dir.referencias}
													</p>
												)}
											</div>

											<div className="flex items-center gap-1.5 shrink-0">
												{!dir.predeterminada && (
													<button
														type="button"
														onClick={() =>
															handleSetDefaultAddress(dir.id_direccion_cliente)
														}
														disabled={settingDefaultId === dir.id_direccion_cliente}
														className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer disabled:opacity-40"
														title="Marcar como principal"
													>
														{settingDefaultId === dir.id_direccion_cliente ? (
															<Loader2 size={16} className="animate-spin" />
														) : (
															<Star size={16} />
														)}
													</button>
												)}
												<button
													type="button"
													onClick={() => handleEditAddress(dir)}
													disabled={deletingAddressId === dir.id_direccion_cliente}
													className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer"
													title="Editar"
												>
													<Pencil size={16} />
												</button>
												<button
													type="button"
													onClick={() => handleDeleteAddress(dir.id_direccion_cliente)}
													disabled={deletingAddressId === dir.id_direccion_cliente}
													className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
													title="Eliminar"
												>
													{deletingAddressId === dir.id_direccion_cliente ? (
														<Loader2 size={16} className="animate-spin" />
													) : (
														<Trash2 size={16} />
													)}
												</button>
											</div>
										</div>
									</article>
								))
							) : (
								<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center text-brand-muted">
									<MapPin size={32} className="mx-auto mb-3 opacity-60" />
									<p className="text-sm">Aún no tienes direcciones de envío guardadas.</p>
									<p className="text-xs mt-1">
										Agrega tu primera dirección en el formulario de la izquierda.
									</p>
								</div>
							)}
						</div>
					</div>
				))}

			{/* TAB 3: MIS PEDIDOS (se conectará junto con Checkout) */}
			{activeTab === "pedidos" && (
				<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
					<Package size={36} className="mx-auto text-brand-primary mb-3" />
					<h2 className="text-xl font-bold text-brand-white mb-2">Historial de Pedidos y Facturas</h2>
					<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
						Aquí verás tus órdenes de compra, el estado de tus envíos y tus comprobantes SAR en cuanto
						realices tu primera compra.
					</p>
					<Link
						to="/catalogo"
						className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
					>
						Explorar Catálogo
					</Link>
				</div>
			)}
		</section>
	);
}
