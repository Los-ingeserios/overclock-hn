import { Link } from "react-router-dom";
import {
	AlertCircle,
	CheckCircle2,
	Clock,
	CreditCard,
	FileText,
	Loader2,
	Lock,
	MapPin,
	Package,
	Pencil,
	Plus,
	RefreshCw,
	Save,
	ShieldCheck,
	Star,
	Store,
	Trash2,
	Truck,
	User,
	X,
	XCircle,
	Camera,
	Printer,
	Receipt,
} from "lucide-react";
import { useState } from "react";
import { useMyAccount, type AccountTab } from "../hooks/useMyAccount";
import { SarInvoiceModal } from "../components/invoices/SarInvoiceModal";
import { MAX_BIRTH_DATE } from "../schemas/client.schema";
import { formatClientName, formatLempira, maskCardNumber } from "../lib/format";

export function MyAccountPage() {
	const {
		user,
		activeTab,
		setActiveTab,
		profile,
		addresses,
		cards,
		orders,
		cities,
		loading,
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
		cardRegister,
		cardErrors,
		isSavingCard,
		editingCardId,
		editingCardLast4,
		deletingCardId,
		resetCardForm,
		handleEditCard,
		onSaveCard,
		handleDeleteCard,
		invoices,
		isEditingAvatar,
		setIsEditingAvatar,
		avatarUrlInput,
		setAvatarUrlInput,
		isSavingAvatar,
		onSaveAvatar,
		onClearAvatar,
		selectedInvoice,
		setSelectedInvoice,
		loadingInvoiceId,
		handleOpenInvoiceById,
	} = useMyAccount();

	const [avatarLoadError, setAvatarLoadError] = useState(false);

	const tabs: { id: AccountTab; label: string; icon: typeof User; count?: number }[] = [
		{ id: "perfil", label: "Mi Perfil y SAR", icon: User },
		{ id: "direcciones", label: "Mis Direcciones", icon: MapPin, count: addresses.length },
		{
			id: "tarjetas",
			label: "Mis Tarjetas",
			icon: CreditCard,
			count: user?.is_admin ? undefined : cards.length,
		},
		{
			id: "pedidos",
			label: "Mis Pedidos",
			icon: Package,
			count: user?.is_admin ? undefined : orders.length,
		},
		{
			id: "facturas",
			label: "Mis Facturas",
			icon: Receipt,
			count: user?.is_admin ? undefined : invoices.length,
		},
	];

	const renderOrderStatusBadge = (estado: string) => {
		switch (estado) {
			case "Completado":
				return (
					<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
						<CheckCircle2 size={12} /> Completado
					</span>
				);
			case "Atrasado":
				return (
					<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
						<AlertCircle size={12} /> Atrasado
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-gray-500/15 text-brand-muted border border-gray-500/30">
						<XCircle size={12} /> Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
						<Clock size={12} /> {estado}
					</span>
				);
		}
	};

	const renderShipmentStatusBadge = (estado: string) => {
		switch (estado) {
			case "Entregado":
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
						<CheckCircle2 size={11} /> Entregado
					</span>
				);
			case "En camino":
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
						<Truck size={11} /> En camino
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">
						<XCircle size={11} /> Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
						<Clock size={11} /> En preparación
					</span>
				);
		}
	};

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
			<div className="mb-8 bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
				<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
					<div className="flex items-center gap-4">
						<div className="relative group shrink-0">
							{user?.url_img && !avatarLoadError ? (
								<img
									src={user.url_img}
									alt={user.username}
									onError={() => setAvatarLoadError(true)}
									className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-primary/50"
								/>
							) : (
								<div className="w-16 h-16 rounded-2xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary font-bold text-xl uppercase">
									{user?.username?.slice(0, 2) ?? "OH"}
								</div>
							)}
							<button
								type="button"
								onClick={() => {
									setAvatarUrlInput(user?.url_img ?? "");
									setAvatarLoadError(false);
									setIsEditingAvatar((prev) => !prev);
								}}
								className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-brand-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
								title="Cambiar foto de perfil"
								aria-label="Cambiar foto de perfil"
							>
								<Camera size={13} />
							</button>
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

				{/* Editor colapsable de foto de perfil (url_img) */}
				{isEditingAvatar && (
					<form
						onSubmit={(e) => {
							void onSaveAvatar(e);
							setAvatarLoadError(false);
						}}
						className="pt-4 border-t border-brand-divider flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
					>
						<input
							type="url"
							maxLength={500}
							value={avatarUrlInput}
							onChange={(e) => setAvatarUrlInput(e.target.value)}
							disabled={isSavingAvatar}
							placeholder="https://ejemplo.com/mi-avatar.jpg"
							className="flex-1 bg-brand-bg border border-brand-glass rounded-xl px-4 py-2 text-xs text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
						/>
						<div className="flex items-center gap-2">
							<button
								type="submit"
								disabled={isSavingAvatar}
								className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
							>
								{isSavingAvatar ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
								<span>Guardar Foto</span>
							</button>
							{user?.url_img && (
								<button
									type="button"
									onClick={() => {
										void onClearAvatar();
										setAvatarLoadError(false);
									}}
									disabled={isSavingAvatar}
									className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-500/40 text-red-300 hover:bg-red-500/15 text-xs transition-colors disabled:opacity-50 cursor-pointer"
								>
									<Trash2 size={13} /> Quitar
								</button>
							)}
							<button
								type="button"
								onClick={() => setIsEditingAvatar(false)}
								className="p-2 rounded-xl text-brand-muted hover:text-brand-white cursor-pointer"
								aria-label="Cerrar editor de foto"
							>
								<X size={15} />
							</button>
						</div>
					</form>
				)}
			</div>

			{/* Pestañas */}
			<div className="flex flex-wrap gap-2 mb-6">
				{tabs.map(({ id, label, icon: Icon, count }) => {
					const isActive = activeTab === id;
					return (
						<button
							key={id}
							type="button"
							onClick={() => setActiveTab(id)}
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

			{/* TAB 3: MIS TARJETAS */}
			{activeTab === "tarjetas" &&
				(user?.is_admin ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<CreditCard size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">Cuenta administrativa</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto">
							Las tarjetas personales solo pueden ser registradas y gestionadas desde cuentas de cliente.
						</p>
					</div>
				) : !profile ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<CreditCard size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">
							Completa primero tu perfil de cliente
						</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Para guardar y administrar tus tarjetas de crédito o débito, registra primero tus datos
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
						{/* Formulario de tarjeta */}
						<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 shadow-xl">
							<div className="flex items-center justify-between mb-5">
								<h2 className="text-lg font-semibold text-brand-white">
									{editingCardId ? `Editar Tarjeta #${editingCardId}` : "Nueva Tarjeta"}
								</h2>
								{editingCardId && (
									<button
										type="button"
										onClick={resetCardForm}
										className="text-brand-muted hover:text-brand-white cursor-pointer"
										title="Cancelar edición"
									>
										<X size={18} />
									</button>
								)}
							</div>

							{editingCardId && (
								<div className="mb-4 p-3 rounded-xl bg-brand-bg/70 border border-brand-divider text-xs text-brand-muted flex items-start gap-2">
									<Lock size={14} className="text-brand-primary shrink-0 mt-0.5" />
									<span>
										Por seguridad, el número y el CVV aparecen vacíos. Déjalos en blanco para
										conservar los actuales o escríbelos de nuevo para reemplazarlos.
									</span>
								</div>
							)}

							<form onSubmit={onSaveCard} className="space-y-4" noValidate>
								<div>
									<label
										htmlFor="card-titular"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Nombre del titular *
									</label>
									<input
										id="card-titular"
										type="text"
										maxLength={100}
										disabled={isSavingCard}
										placeholder="Ej. JUAN PEREZ"
										{...cardRegister("nombre_titular")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm uppercase text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
									{cardErrors.nombre_titular ? (
										<p className="text-xs text-red-400 mt-1">{cardErrors.nombre_titular.message}</p>
									) : (
										<p className="text-[11px] text-brand-muted mt-1">
											Debe incluir tu primer nombre y primer apellido registrado.
										</p>
									)}
								</div>

								<div>
									<label
										htmlFor="card-numero"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Número de tarjeta {editingCardId ? "(opcional al editar)" : "*"}
									</label>
									<input
										id="card-numero"
										type="text"
										inputMode="numeric"
										maxLength={19}
										disabled={isSavingCard}
										placeholder={
											editingCardId
												? `•••• •••• •••• ${editingCardLast4 || "••••"} (vacío = conservar)`
												: "4000123456789010"
										}
										{...cardRegister("numero_tarjeta")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									/>
									{cardErrors.numero_tarjeta && (
										<p className="text-xs text-red-400 mt-1">{cardErrors.numero_tarjeta.message}</p>
									)}
								</div>

								<div className="grid grid-cols-2 gap-3">
									<div>
										<label
											htmlFor="card-vence"
											className="block text-sm font-medium text-brand-white mb-1.5"
										>
											Vencimiento *
										</label>
										<input
											id="card-vence"
											type="date"
											disabled={isSavingCard}
											{...cardRegister("fecha_vencimiento")}
											className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
										/>
										{cardErrors.fecha_vencimiento && (
											<p className="text-xs text-red-400 mt-1">
												{cardErrors.fecha_vencimiento.message}
											</p>
										)}
									</div>

									<div>
										<label
											htmlFor="card-cvv"
											className="block text-sm font-medium text-brand-white mb-1.5"
										>
											CVV {editingCardId ? "(opcional)" : "*"}
										</label>
										<input
											id="card-cvv"
											type="password"
											inputMode="numeric"
											maxLength={4}
											disabled={isSavingCard}
											placeholder={editingCardId ? "••• (mantener)" : "123"}
											{...cardRegister("cvv")}
											className="w-full bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
										/>
										{cardErrors.cvv && (
											<p className="text-xs text-red-400 mt-1">{cardErrors.cvv.message}</p>
										)}
									</div>
								</div>

								<div>
									<label
										htmlFor="card-tipo"
										className="block text-sm font-medium text-brand-white mb-1.5"
									>
										Tipo de tarjeta *
									</label>
									<select
										id="card-tipo"
										disabled={isSavingCard}
										{...cardRegister("tipo_tarjeta")}
										className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
									>
										<option value="Credito">Crédito</option>
										<option value="Debito">Débito</option>
									</select>
								</div>

								<div className="flex gap-2 pt-2">
									<button
										type="submit"
										disabled={isSavingCard}
										className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-2.5 px-5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
									>
										{isSavingCard ? (
											<Loader2 size={16} className="animate-spin" />
										) : editingCardId ? (
											<Save size={16} />
										) : (
											<Plus size={16} />
										)}
										<span>{editingCardId ? "Guardar Cambios" : "Agregar Tarjeta"}</span>
									</button>
									{editingCardId && (
										<button
											type="button"
											onClick={resetCardForm}
											className="px-4 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
										>
											Cancelar
										</button>
									)}
								</div>
							</form>
						</div>

						{/* Lista de tarjetas guardadas */}
						<div className="lg:col-span-7 space-y-4">
							{cards.length > 0 ? (
								cards.map((card) => (
									<article
										key={card.id_tarjeta}
										className={`bg-brand-surface/40 border rounded-2xl p-5 shadow-lg transition-colors ${
											editingCardId === card.id_tarjeta
												? "border-brand-primary"
												: "border-brand-divider"
										}`}
									>
										<div className="flex items-start justify-between gap-4">
											<div className="space-y-1.5">
												<div className="flex flex-wrap items-center gap-2">
													<span className="font-mono text-base font-bold text-brand-white tracking-wider">
														{maskCardNumber(card.numero_tarjeta)}
													</span>
													<span
														className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
															card.tipo_tarjeta === "Credito"
																? "bg-purple-500/15 text-purple-300 border-purple-500/30"
																: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
														}`}
													>
														{card.tipo_tarjeta === "Credito" ? "Crédito" : "Débito"}
													</span>
												</div>
												<p className="text-xs font-medium text-brand-white/90 uppercase">
													{card.nombre_titular}
												</p>
												<p className="text-xs text-brand-muted font-mono">
													Vence: {card.fecha_vencimiento} · Tarjeta #{card.id_tarjeta}
												</p>
											</div>

											<div className="flex items-center gap-1.5 shrink-0">
												<button
													type="button"
													onClick={() => handleEditCard(card)}
													disabled={deletingCardId === card.id_tarjeta}
													className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer"
													title="Editar tarjeta"
												>
													<Pencil size={16} />
												</button>
												<button
													type="button"
													onClick={() => handleDeleteCard(card.id_tarjeta)}
													disabled={deletingCardId === card.id_tarjeta}
													className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
													title="Eliminar tarjeta"
												>
													{deletingCardId === card.id_tarjeta ? (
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
									<CreditCard size={32} className="mx-auto mb-3 opacity-60" />
									<p className="text-sm">Aún no tienes tarjetas registradas.</p>
									<p className="text-xs mt-1">
										Agrega una tarjeta en el formulario de la izquierda para pagar más rápido en el
										checkout.
									</p>
								</div>
							)}
						</div>
					</div>
				))}

			{/* TAB 4: MIS PEDIDOS */}
			{activeTab === "pedidos" &&
				(user?.is_admin ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<Package size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">Gestión desde Panel Admin</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Como administrador puedes consultar y gestionar todos los pedidos desde el módulo de Ventas.
						</p>
						<Link
							to="/admin/pedidos"
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
						>
							Ir a Pedidos Admin
						</Link>
					</div>
				) : orders.length > 0 ? (
					<div className="space-y-4">
						{orders.map((order) => {
							const descuentos = Number(order.descuentos || 0);
							return (
								<article
									key={order.id_pedido}
									className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 shadow-xl space-y-4"
								>
									{/* Encabezado del pedido */}
									<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-brand-divider">
										<div className="space-y-1">
											<div className="flex flex-wrap items-center gap-2">
												<h3 className="text-lg font-bold text-brand-white font-mono">
													Pedido #{order.id_pedido}
												</h3>
												{renderOrderStatusBadge(order.estado)}
												<span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-brand-bg border border-brand-divider text-brand-muted">
													{order.entrega_domicilio ? (
														<>
															<Truck size={12} className="text-brand-primary" /> Envío a
															domicilio
														</>
													) : (
														<>
															<Store size={12} className="text-brand-primary" /> Retiro en
															sucursal
														</>
													)}
												</span>
											</div>
											<p className="text-xs text-brand-muted flex flex-wrap items-center gap-x-3 gap-y-1">
												<span className="inline-flex items-center gap-1 font-mono text-brand-white/80">
													<FileText size={12} className="text-brand-primary" /> Factura #
													{order.id_factura}
												</span>
												<span>
													Emitido:{" "}
													{new Date(order.fecha_emision).toLocaleString("es-HN", {
														day: "2-digit",
														month: "short",
														year: "numeric",
														hour: "2-digit",
														minute: "2-digit",
													})}
												</span>
												{order.fecha_completacion && (
													<span className="text-emerald-400">
														Completado:{" "}
														{new Date(order.fecha_completacion).toLocaleDateString("es-HN")}
													</span>
												)}
											</p>
										</div>

										<div className="text-left sm:text-right space-y-2">
											<div>
												<span className="text-[11px] uppercase tracking-wider text-brand-muted block">
													Total pagado
												</span>
												<span className="text-xl font-bold font-mono text-brand-primary">
													{formatLempira(order.total)}
												</span>
											</div>
											<button
												type="button"
												onClick={() => handleOpenInvoiceById(order.id_factura)}
												disabled={loadingInvoiceId === order.id_factura}
												className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-primary/15 text-brand-primary border border-brand-primary/40 hover:bg-brand-primary hover:text-brand-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
											>
												{loadingInvoiceId === order.id_factura ? (
													<Loader2 size={13} className="animate-spin" />
												) : (
													<Printer size={13} />
												)}
												<span>Ver Factura SAR / PDF</span>
											</button>
										</div>
									</div>

									{/* Desglose monetario */}
									<div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
										<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3">
											<span className="text-brand-muted block">Subtotal</span>
											<span className="font-mono font-semibold text-brand-white mt-0.5 block">
												{formatLempira(order.subtotal)}
											</span>
										</div>
										<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3">
											<span className="text-brand-muted block">Descuentos</span>
											<span
												className={`font-mono font-semibold mt-0.5 block ${
													descuentos > 0 ? "text-emerald-400" : "text-brand-white"
												}`}
											>
												{descuentos > 0 ? `- ${formatLempira(descuentos)}` : formatLempira(0)}
											</span>
										</div>
										<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3">
											<span className="text-brand-muted block">Importe Gravado</span>
											<span className="font-mono font-semibold text-brand-white mt-0.5 block">
												{formatLempira(order.importe_gravado)}
											</span>
										</div>
										<div className="bg-brand-bg/60 border border-brand-glass rounded-xl p-3">
											<span className="text-brand-muted block">ISV (15%)</span>
											<span className="font-mono font-semibold text-brand-white mt-0.5 block">
												{formatLempira(order.monto_isv)}
											</span>
										</div>
									</div>

									{/* Seguimiento de envíos asociados */}
									{order.envios && order.envios.length > 0 && (
										<div className="pt-2 space-y-2">
											<span className="text-xs font-semibold uppercase tracking-wider text-brand-primary flex items-center gap-1.5">
												<Truck size={14} /> Seguimiento de Envío
											</span>
											<div className="space-y-2">
												{order.envios.map((envio) => (
													<div
														key={envio.numero_guia}
														className="bg-brand-bg/70 border border-brand-divider rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
													>
														<div className="space-y-0.5">
															<p className="font-mono font-bold text-brand-white">
																Guía: {envio.numero_guia}
															</p>
															{envio.observaciones && (
																<p className="text-brand-muted italic">
																	Nota: {envio.observaciones}
																</p>
															)}
														</div>
														{renderShipmentStatusBadge(envio.estado)}
													</div>
												))}
											</div>
										</div>
									)}
								</article>
							);
						})}
					</div>
				) : (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<Package size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">Aún no tienes pedidos registrados</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Aquí verás tus órdenes de compra, el desglose fiscal SAR y el seguimiento de tus envíos en
							cuanto realices tu primera compra.
						</p>
						<Link
							to="/catalogo"
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
						>
							Explorar Catálogo
						</Link>
					</div>
				))}

			{/* TAB 5: MIS FACTURAS SAR */}
			{activeTab === "facturas" &&
				(user?.is_admin ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<Receipt size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">Gestión desde Panel Admin</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Como administrador puedes consultar e imprimir todas las facturas fiscales desde el módulo
							de Facturas SAR.
						</p>
						<Link
							to="/admin/facturas"
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
						>
							Ir a Facturas SAR Admin
						</Link>
					</div>
				) : invoices.length > 0 ? (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl shadow-xl overflow-hidden">
						<div className="overflow-x-auto">
							<table className="w-full text-left text-xs">
								<thead>
									<tr className="border-b border-brand-divider text-brand-muted uppercase tracking-wider bg-brand-bg/40">
										<th className="py-3.5 px-5">N.º Factura SAR</th>
										<th className="py-3.5 px-5">Fecha Emisión</th>
										<th className="py-3.5 px-5">CAI</th>
										<th className="py-3.5 px-5 text-right">ISV</th>
										<th className="py-3.5 px-5 text-right">Total</th>
										<th className="py-3.5 px-5 text-center">Acción</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-brand-divider/40">
									{invoices.map((inv) => (
										<tr key={inv.id_factura} className="hover:bg-brand-bg/40 transition-colors">
											<td className="py-3.5 px-5 font-mono font-bold text-brand-white whitespace-nowrap">
												{inv.numero_factura}
											</td>
											<td className="py-3.5 px-5 text-brand-muted whitespace-nowrap">
												{new Date(inv.fecha_emision).toLocaleString("es-HN", {
													day: "2-digit",
													month: "short",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</td>
											<td className="py-3.5 px-5 font-mono text-[11px] text-brand-muted max-w-48 truncate">
												<span title={inv.cai}>{inv.cai}</span>
											</td>
											<td className="py-3.5 px-5 text-right font-mono text-brand-muted whitespace-nowrap">
												{formatLempira(inv.monto_isv)}
											</td>
											<td className="py-3.5 px-5 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
												{formatLempira(inv.total)}
											</td>
											<td className="py-3.5 px-5 text-center whitespace-nowrap">
												<button
													type="button"
													onClick={() => setSelectedInvoice(inv)}
													className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-primary/15 text-brand-primary border border-brand-primary/40 hover:bg-brand-primary hover:text-brand-white text-xs font-semibold transition-colors cursor-pointer"
												>
													<Printer size={13} />
													<span>Ver / PDF</span>
												</button>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				) : (
					<div className="bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 text-center shadow-xl">
						<Receipt size={36} className="mx-auto text-brand-primary mb-3" />
						<h2 className="text-xl font-bold text-brand-white mb-2">Aún no tienes facturas emitidas</h2>
						<p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
							Cada vez que completes una compra en Overclock HN, tu factura legal del SAR quedará
							disponible aquí para descargar o imprimir.
						</p>
						<Link
							to="/catalogo"
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
						>
							Explorar Catálogo
						</Link>
					</div>
				))}

			{/* Modal imprimible / PDF de Factura SAR */}
			<SarInvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
		</section>
	);
}
