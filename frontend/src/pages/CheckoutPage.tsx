
import { useState } from "react";
import { Link } from "react-router-dom";
import {
	AlertCircle,
	ArrowLeft,
	Building2,
	CheckCircle2,
	CreditCard,
	DollarSign,
	Home,
	Loader2,
	Lock,
	MapPin,
	Plus,
	ShieldCheck,
	ShoppingBag,
	Store,
	Truck,
	Wallet,
	X,
} from "lucide-react";
import { useCheckout } from "../hooks/useCheckout";
import { formatLempira, maskCardNumber } from "../lib/format";
import { newAddressSchema, newCardSchema } from "../schemas/checkout.schema";

export function CheckoutPage() {
	const {
		items,
		totals,
		hasClientProfile,
		direcciones,
		tarjetas,
		sucursales,
		metodosPago,
		ciudades,
		loading,
		submitting,
		savingModal,
		entregaDomicilio,
		setEntregaDomicilio,
		selectedDireccionId,
		setSelectedDireccionId,
		selectedSucursalId,
		setSelectedSucursalId,
		observacionesEnvio,
		setObservacionesEnvio,
		selectedMetodoPagoId,
		setSelectedMetodoPagoId,
		selectedTarjetaId,
		setSelectedTarjetaId,
		selectedMetodoPago,
		isAddressModalOpen,
		setIsAddressModalOpen,
		isCardModalOpen,
		setIsCardModalOpen,
		handleCreateAddress,
		handleCreateCard,
		handleRealizarPedido,
	} = useCheckout();

	// State for New Address Modal
	const [newCiudadId, setNewCiudadId] = useState<number>(0);
	const [newCalle, setNewCalle] = useState<string>("");
	const [newReferencias, setNewReferencias] = useState<string>("");
	const [newPredeterminada, setNewPredeterminada] = useState<boolean>(false);
	const [addressModalError, setAddressModalError] = useState<string | null>(null);

	// State for New Card Modal
	const [newTitular, setNewTitular] = useState<string>("");
	const [newNumero, setNewNumero] = useState<string>("");
	const [newVencimiento, setNewVencimiento] = useState<string>("");
	const [newCvv, setNewCvv] = useState<string>("");
	const [newTipo, setNewTipo] = useState<"Credito" | "Debito">("Credito");
	const [cardModalError, setCardModalError] = useState<string | null>(null);

	const submitAddressModal = async (e: React.FormEvent) => {
		e.preventDefault();
		setAddressModalError(null);
		const parsed = newAddressSchema.safeParse({
			id_ciudad: newCiudadId,
			calle: newCalle,
			referencias: newReferencias,
			predeterminada: newPredeterminada,
		});
		if (!parsed.success) {
			setAddressModalError(parsed.error.issues[0]?.message ?? "Revisa los datos de la dirección.");
			return;
		}
		const errMsg = await handleCreateAddress(parsed.data);
		if (errMsg) {
			setAddressModalError(errMsg);
		} else {
			setNewCiudadId(0);
			setNewCalle("");
			setNewReferencias("");
			setNewPredeterminada(false);
		}
	};

	const submitCardModal = async (e: React.FormEvent) => {
		e.preventDefault();
		setCardModalError(null);
		const parsed = newCardSchema.safeParse({
			nombre_titular: newTitular,
			numero_tarjeta: newNumero,
			fecha_vencimiento: newVencimiento,
			cvv: newCvv,
			tipo_tarjeta: newTipo,
		});
		if (!parsed.success) {
			setCardModalError(parsed.error.issues[0]?.message ?? "Revisa los datos de la tarjeta.");
			return;
		}
		const errMsg = await handleCreateCard(parsed.data);
		if (errMsg) {
			setCardModalError(errMsg);
		} else {
			setNewTitular("");
			setNewNumero("");
			setNewVencimiento("");
			setNewCvv("");
		}
	};

	if (!loading && items.length === 0) {
		return (
			<div className="min-h-[70vh] flex flex-col items-center justify-center py-16 px-4 text-center bg-brand-bg text-brand-white">
				<div className="w-20 h-20 bg-brand-surface border border-brand-divider rounded-full flex items-center justify-center mb-6 text-brand-muted shadow-xl">
					<ShoppingBag size={40} />
				</div>
				<h2 className="text-2xl font-bold text-brand-white">Tu carrito está vacío</h2>
				<p className="text-sm text-brand-muted mt-2 max-w-md">
					Agrega algunos productos a tu carrito antes de proceder al checkout.
				</p>
				<Link
					to="/catalogo"
					className="mt-6 px-6 py-3 rounded-xl bg-brand-primary text-brand-bg font-bold hover:opacity-90 transition-opacity text-sm inline-flex items-center gap-2"
				>
					Explorar Catálogo <ArrowLeft className="rotate-180" size={18} />
				</Link>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-brand-bg text-brand-white py-10 px-4 md:px-8">
			<div className="max-w-7xl mx-auto">
				{/* Header */}
				<div className="mb-8">
					<Link
						to="/carrito"
						className="inline-flex items-center gap-2 text-xs font-semibold text-brand-muted hover:text-brand-white mb-3 transition-colors"
					>
						<ArrowLeft size={16} /> Volver al Carrito
					</Link>
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-3xl font-bold text-brand-white flex items-center gap-3">
								<ShoppingBag className="text-brand-primary" size={30} /> Finalizar Compra
							</h1>
							<p className="text-sm text-brand-muted mt-1">
								Completa la información de entrega y pago para procesar tu pedido.
							</p>
						</div>
						<div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-surface border border-brand-divider text-xs text-brand-muted">
							<ShieldCheck className="text-emerald-400" size={16} />
							<span>Pago Seguro en Línea</span>
						</div>
					</div>
				</div>

				{!loading && !hasClientProfile && (
					<div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm flex items-center justify-between gap-3">
						<div className="flex items-center gap-2.5">
							<AlertCircle size={18} className="text-amber-400 shrink-0" />
							<span>Debes completar tu perfil fiscal de cliente antes de realizar tu compra.</span>
						</div>
						<Link
							to="/mi-cuenta"
							className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-brand-bg font-bold text-xs shrink-0 hover:opacity-90"
						>
							Completar perfil
						</Link>
					</div>
				)}

				{loading ? (
					<div className="py-24 text-center">
						<Loader2 size={36} className="animate-spin text-brand-primary mx-auto mb-3" />
						<p className="text-sm text-brand-muted">Cargando opciones de checkout...</p>
					</div>
				) : (
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
						{/* Columna Izquierda: Formulario de Checkout */}
						<div className="lg:col-span-8 space-y-8">
							{/* SECCIÓN 1: MÉTODO DE ENTREGA */}
							<section className="bg-brand-surface/80 border border-brand-divider rounded-2xl p-6 backdrop-blur-md shadow-xl">
								<h2 className="text-lg font-bold text-brand-white mb-4 flex items-center gap-2">
									<Truck size={20} className="text-brand-primary" /> 1. Método de Entrega
								</h2>

								{/* Toggle Entrega Domicilio / Retiro */}
								<div className="grid grid-cols-2 gap-3 mb-6 p-1 bg-brand-bg rounded-xl border border-brand-divider">
									<button
										type="button"
										onClick={() => setEntregaDomicilio(true)}
										className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
											entregaDomicilio
												? "bg-brand-primary text-brand-bg shadow-md"
												: "text-brand-muted hover:text-brand-white"
										}`}
									>
										<Home size={18} /> Entrega a Domicilio
									</button>
									<button
										type="button"
										onClick={() => setEntregaDomicilio(false)}
										className={`py-3 px-4 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
											!entregaDomicilio
												? "bg-brand-primary text-brand-bg shadow-md"
												: "text-brand-muted hover:text-brand-white"
										}`}
									>
										<Store size={18} /> Retiro en Sucursal
									</button>
								</div>

								{/* A Domicilio */}
								{entregaDomicilio ? (
									<div className="space-y-4">
										<div className="flex items-center justify-between">
											<span className="text-xs font-semibold text-brand-muted uppercase tracking-wider">
												Selecciona tu dirección de envío:
											</span>
											<button
												type="button"
												onClick={() => {
													setAddressModalError(null);
													setIsAddressModalOpen(true);
												}}
												className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline cursor-pointer"
											>
												<Plus size={14} /> Nueva Dirección
											</button>
										</div>

										{direcciones.length === 0 ? (
											<div className="p-6 text-center border border-dashed border-brand-divider rounded-xl bg-brand-bg/50">
												<MapPin size={28} className="mx-auto text-brand-muted mb-2" />
												<p className="text-sm font-medium text-brand-white">
													No tienes direcciones registradas
												</p>
												<p className="text-xs text-brand-muted mb-3">
													Agrega una dirección para continuar con la entrega a domicilio.
												</p>
												<button
													type="button"
													onClick={() => {
														setAddressModalError(null);
														setIsAddressModalOpen(true);
													}}
													className="px-4 py-2 text-xs font-semibold rounded-xl bg-brand-primary text-brand-bg hover:opacity-90 cursor-pointer"
												>
													+ Agregar Dirección
												</button>
											</div>
										) : (
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
												{direcciones.map((dir) => {
													const isSelected = selectedDireccionId === dir.id_direccion;
													return (
														<div
															key={dir.id_direccion_cliente}
															onClick={() => setSelectedDireccionId(dir.id_direccion)}
															className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
																isSelected
																	? "bg-brand-primary/10 border-brand-primary text-brand-white"
																	: "bg-brand-bg/60 border-brand-divider text-brand-muted hover:border-brand-primary/50"
															}`}
														>
															<div className="flex items-start justify-between">
																<div className="flex items-center gap-2 mb-1">
																	<MapPin
																		size={16}
																		className={
																			isSelected
																				? "text-brand-primary"
																				: "text-brand-muted"
																		}
																	/>
																	<span className="font-bold text-sm text-brand-white">
																		{dir.ciudad_nombre || "Ciudad"},{" "}
																		{dir.departamento_nombre || ""}
																	</span>
																</div>
																{isSelected && (
																	<CheckCircle2
																		size={16}
																		className="text-brand-primary"
																	/>
																)}
															</div>
															<p className="text-xs line-clamp-2 text-brand-white/90 mt-1">
																{dir.calle}
															</p>
															{dir.referencias && (
																<p className="text-[11px] text-brand-muted mt-1 italic">
																	Ref: {dir.referencias}
																</p>
															)}
															{dir.predeterminada && (
																<span className="mt-2 inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-primary/20 text-brand-primary">
																	Predeterminada
																</span>
															)}
														</div>
													);
												})}
											</div>
										)}

										<div className="pt-2">
											<label className="block text-xs font-medium text-brand-muted mb-1">
												Observaciones para la entrega (opcional):
											</label>
											<textarea
												rows={2}
												value={observacionesEnvio}
												onChange={(e) => setObservacionesEnvio(e.target.value)}
												placeholder="Ej. Dejar con el guardia de seguridad o llamar al llegar..."
												className="w-full px-3 py-2 rounded-xl border border-brand-divider bg-brand-bg text-sm text-brand-white placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-primary"
											/>
										</div>
									</div>
								) : (
									/* Retiro en Sucursal */
									<div className="space-y-4">
										<label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider">
											Selecciona la sucursal donde retirarás tu compra:
										</label>

										{sucursales.length === 0 ? (
											<div className="p-4 rounded-xl bg-brand-bg/60 border border-brand-divider text-xs text-brand-muted text-center">
												No hay sucursales activas registradas para el retiro en tienda.
											</div>
										) : (
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
												{sucursales.map((branch) => {
													const isSelected = selectedSucursalId === branch.id_sucursal;
													return (
														<div
															key={branch.id_sucursal}
															onClick={() => setSelectedSucursalId(branch.id_sucursal)}
															className={`p-4 rounded-xl border transition-all cursor-pointer ${
																isSelected
																	? "bg-brand-primary/10 border-brand-primary text-brand-white"
																	: "bg-brand-bg/60 border-brand-divider text-brand-muted hover:border-brand-primary/50"
															}`}
														>
															<div className="flex items-center justify-between mb-1">
																<div className="flex items-center gap-2">
																	<Building2
																		size={16}
																		className={
																			isSelected
																				? "text-brand-primary"
																				: "text-brand-muted"
																		}
																	/>
																	<span className="font-bold text-sm text-brand-white">
																		Sucursal #{branch.id_sucursal}
																	</span>
																</div>
																{isSelected && (
																	<CheckCircle2
																		size={16}
																		className="text-brand-primary"
																	/>
																)}
															</div>
															<p className="text-xs text-brand-muted mt-1">
																Tel: {branch.telefono} | Horario:{" "}
																{branch.hora_apertura?.slice(0, 5) || "08:00"} -{" "}
																{branch.hora_cierre?.slice(0, 5) || "17:00"}
															</p>
															{branch.correo && (
																<p className="text-[11px] text-brand-white/80 mt-0.5">
																	{branch.correo}
																</p>
															)}
														</div>
													);
												})}
											</div>
										)}
									</div>
								)}
							</section>

							{/* SECCIÓN 2: MÉTODO DE PAGO */}
							<section className="bg-brand-surface/80 border border-brand-divider rounded-2xl p-6 backdrop-blur-md shadow-xl">
								<h2 className="text-lg font-bold text-brand-white mb-4 flex items-center gap-2">
									<Wallet size={20} className="text-brand-primary" /> 2. Método de Pago
								</h2>

								{metodosPago.length === 0 ? (
									<p className="text-xs text-brand-muted py-4">
										No hay métodos de pago disponibles en este momento.
									</p>
								) : (
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
										{metodosPago.map((method) => {
											const isSelected = selectedMetodoPagoId === method.id_metodo_pago;
											return (
												<div
													key={method.id_metodo_pago}
													onClick={() => setSelectedMetodoPagoId(method.id_metodo_pago)}
													className={`p-4 rounded-xl border transition-all cursor-pointer ${
														isSelected
															? "bg-brand-primary/10 border-brand-primary text-brand-white"
															: "bg-brand-bg/60 border-brand-divider text-brand-muted hover:border-brand-primary/50"
													}`}
												>
													<div className="flex items-center justify-between mb-1">
														<div className="flex items-center gap-2">
															{method.pago_con_tarjeta ? (
																<CreditCard size={18} className="text-blue-400" />
															) : (
																<DollarSign size={18} className="text-emerald-400" />
															)}
															<span className="font-bold text-sm text-brand-white">
																{method.nombre}
															</span>
														</div>
														{isSelected && (
															<CheckCircle2 size={16} className="text-brand-primary" />
														)}
													</div>
													<p className="text-xs text-brand-muted line-clamp-2">
														{method.descripcion}
													</p>
												</div>
											);
										})}
									</div>
								)}

								{/* Si el método requiere tarjeta */}
								{selectedMetodoPago?.pago_con_tarjeta && (
									<div className="pt-4 border-t border-brand-divider/70 space-y-4">
										<div className="flex items-center justify-between">
											<span className="text-xs font-semibold text-brand-muted uppercase tracking-wider">
												Selecciona tu Tarjeta de Crédito/Débito:
											</span>
											<button
												type="button"
												onClick={() => {
													setCardModalError(null);
													setIsCardModalOpen(true);
												}}
												className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline cursor-pointer"
											>
												<Plus size={14} /> Nueva Tarjeta
											</button>
										</div>

										{tarjetas.length === 0 ? (
											<div className="p-6 text-center border border-dashed border-brand-divider rounded-xl bg-brand-bg/50">
												<CreditCard size={28} className="mx-auto text-brand-muted mb-2" />
												<p className="text-sm font-medium text-brand-white">
													No tienes tarjetas registradas
												</p>
												<p className="text-xs text-brand-muted mb-3">
													Registra una tarjeta para procesar el pago seguro.
												</p>
												<button
													type="button"
													onClick={() => {
														setCardModalError(null);
														setIsCardModalOpen(true);
													}}
													className="px-4 py-2 text-xs font-semibold rounded-xl bg-brand-primary text-brand-bg hover:opacity-90 cursor-pointer"
												>
													+ Agregar Tarjeta
												</button>
											</div>
										) : (
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
												{tarjetas.map((card) => {
													const isSelected = selectedTarjetaId === card.id_tarjeta;
													return (
														<div
															key={card.id_tarjeta}
															onClick={() => setSelectedTarjetaId(card.id_tarjeta)}
															className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
																isSelected
																	? "bg-brand-primary/10 border-brand-primary text-brand-white"
																	: "bg-brand-bg/60 border-brand-divider text-brand-muted hover:border-brand-primary/50"
															}`}
														>
															<div className="flex items-center justify-between mb-2">
																<span className="font-mono text-xs font-bold text-brand-primary tracking-wider">
																	{card.tipo_tarjeta}
																</span>
																{isSelected && (
																	<CheckCircle2
																		size={16}
																		className="text-brand-primary"
																	/>
																)}
															</div>
															<p className="font-mono text-sm tracking-widest text-brand-white font-bold">
																{maskCardNumber(card.numero_tarjeta)}
															</p>
															<div className="flex items-center justify-between text-[11px] text-brand-muted mt-2">
																<span>{card.nombre_titular}</span>
																<span>Vence: {card.fecha_vencimiento}</span>
															</div>
														</div>
													);
												})}
											</div>
										)}
									</div>
								)}
							</section>
						</div>

						{/* Columna Derecha: Resumen de Pedido */}
						<div className="lg:col-span-4">
							<div className="bg-brand-surface/80 border border-brand-divider rounded-2xl p-6 backdrop-blur-md shadow-xl sticky top-24 space-y-6">
								<h2 className="text-lg font-bold text-brand-white pb-4 border-b border-brand-divider flex items-center justify-between">
									<span>Resumen de Pedido</span>
									<span className="text-xs font-normal text-brand-muted">
										({items.length} productos)
									</span>
								</h2>

								{/* Lista rápida de productos */}
								<div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
									{items.map((item) => (
										<div
											key={item.id_producto}
											className="flex items-center justify-between text-xs"
										>
											<div className="flex items-center gap-2 truncate pr-2">
												<span className="font-bold text-brand-primary">x{item.quantity}</span>
												<span className="truncate text-brand-white/90">{item.modelo}</span>
											</div>
											<span className="font-mono font-semibold text-brand-white shrink-0">
												{formatLempira(item.precio_venta * item.quantity)}
											</span>
										</div>
									))}
								</div>

								{/* Desglose Monetario */}
								<div className="pt-4 border-t border-brand-divider space-y-2 text-xs">
									<div className="flex justify-between text-brand-muted">
										<span>Subtotal:</span>
										<span className="font-mono text-brand-white">
											{formatLempira(totals.subtotal)}
										</span>
									</div>
									{totals.descuento > 0 && (
										<div className="flex justify-between text-emerald-400 font-semibold">
											<span>Descuento promocional:</span>
											<span className="font-mono">- {formatLempira(totals.descuento)}</span>
										</div>
									)}
									<div className="flex justify-between text-brand-muted">
										<span>ISV (15%):</span>
										<span className="font-mono text-brand-white">{formatLempira(totals.isv)}</span>
									</div>
									<div className="flex justify-between text-brand-muted">
										<span>Envío:</span>
										<span className="text-emerald-400 font-semibold">GRATIS</span>
									</div>
									<div className="pt-3 border-t border-brand-divider flex justify-between items-baseline">
										<span className="text-sm font-bold text-brand-white">Total a Pagar:</span>
										<span className="font-mono text-xl font-bold text-brand-primary">
											{formatLempira(totals.total)}
										</span>
									</div>
								</div>

								{/* Botón de Acción */}
								<button
									type="button"
									disabled={submitting || !hasClientProfile}
									onClick={handleRealizarPedido}
									className="w-full py-4 rounded-xl bg-brand-primary text-brand-bg font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-brand-primary/20 cursor-pointer"
								>
									{submitting ? (
										<>
											<Loader2 size={18} className="animate-spin" /> Procesando Compra...
										</>
									) : (
										<>
											<Lock size={18} /> Confirmar y Pagar {formatLempira(totals.total)}
										</>
									)}
								</button>

								<p className="text-[11px] text-center text-brand-muted flex items-center justify-center gap-1">
									<ShieldCheck size={14} className="text-emerald-400" /> Transacción encriptada y 100%
									segura
								</p>
							</div>
						</div>
					</div>
				)}
			</div>

			{/* MODAL NUEVA DIRECCIÓN */}
			{isAddressModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
					<div className="bg-brand-surface border border-brand-divider rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95">
						<button
							type="button"
							onClick={() => setIsAddressModalOpen(false)}
							className="absolute top-4 right-4 text-brand-muted hover:text-white p-1"
						>
							<X size={18} />
						</button>
						<h3 className="text-lg font-bold text-brand-white mb-4 flex items-center gap-2">
							<MapPin className="text-brand-primary" size={20} /> Agregar Nueva Dirección
						</h3>

						{addressModalError && (
							<p className="mb-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
								{addressModalError}
							</p>
						)}

						<form onSubmit={submitAddressModal} noValidate className="space-y-4 text-xs">
							<div>
								<label className="block text-brand-muted mb-1 font-semibold">Ciudad / Municipio:</label>
								<select
									required
									value={newCiudadId}
									onChange={(e) => setNewCiudadId(Number(e.target.value))}
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
								>
									<option value={0}>Selecciona una ciudad...</option>
									{ciudades.map((c) => (
										<option key={c.id_ciudad} value={c.id_ciudad}>
											{c.nombre}
										</option>
									))}
								</select>
							</div>

							<div>
								<label className="block text-brand-muted mb-1 font-semibold">
									Calle / Colonia / Barrio:
								</label>
								<input
									type="text"
									required
									value={newCalle}
									onChange={(e) => setNewCalle(e.target.value)}
									placeholder="Ej. Col. Palmira, Ave. República de Chile #123"
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
								/>
							</div>

							<div>
								<label className="block text-brand-muted mb-1 font-semibold">
									Referencias (opcional):
								</label>
								<input
									type="text"
									value={newReferencias}
									onChange={(e) => setNewReferencias(e.target.value)}
									placeholder="Ej. Frente a Farmacia Simán, portón negro"
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
								/>
							</div>

							<div className="flex items-center gap-2 pt-1">
								<input
									type="checkbox"
									id="chk_predeterminada"
									checked={newPredeterminada}
									onChange={(e) => setNewPredeterminada(e.target.checked)}
									className="rounded border-brand-divider text-brand-primary focus:ring-0 cursor-pointer"
								/>
								<label
									htmlFor="chk_predeterminada"
									className="text-brand-white cursor-pointer select-none"
								>
									Establecer como dirección predeterminada
								</label>
							</div>

							<div className="pt-3 flex justify-end gap-2">
								<button
									type="button"
									onClick={() => setIsAddressModalOpen(false)}
									className="px-4 py-2 rounded-xl bg-brand-bg border border-brand-divider text-brand-muted hover:text-white"
								>
									Cancelar
								</button>
								<button
									type="submit"
									disabled={savingModal}
									className="px-4 py-2 rounded-xl bg-brand-primary text-brand-bg font-bold hover:opacity-90 disabled:opacity-50"
								>
									Guardar Dirección
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* MODAL NUEVA TARJETA */}
			{isCardModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
					<div className="bg-brand-surface border border-brand-divider rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95">
						<button
							type="button"
							onClick={() => setIsCardModalOpen(false)}
							className="absolute top-4 right-4 text-brand-muted hover:text-white p-1"
						>
							<X size={18} />
						</button>
						<h3 className="text-lg font-bold text-brand-white mb-4 flex items-center gap-2">
							<CreditCard className="text-brand-primary" size={20} /> Registrar Nueva Tarjeta
						</h3>

						{cardModalError && (
							<p className="mb-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
								{cardModalError}
							</p>
						)}

						<form onSubmit={submitCardModal} noValidate className="space-y-4 text-xs">
							<div>
								<label className="block text-brand-muted mb-1 font-semibold">Nombre del Titular:</label>
								<input
									type="text"
									required
									value={newTitular}
									onChange={(e) => setNewTitular(e.target.value.toUpperCase())}
									placeholder="Ej. JUAN PEREZ"
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
								/>
							</div>

							<div>
								<label className="block text-brand-muted mb-1 font-semibold">
									Número de Tarjeta (16 dígitos):
								</label>
								<input
									type="text"
									required
									maxLength={19}
									value={newNumero}
									onChange={(e) => setNewNumero(e.target.value.replace(/\D/g, ""))}
									placeholder="4000123456789010"
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs font-mono focus:outline-none focus:border-brand-primary"
								/>
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div>
									<label className="block text-brand-muted mb-1 font-semibold">
										Fecha Vencimiento:
									</label>
									<input
										type="date"
										required
										value={newVencimiento}
										onChange={(e) => setNewVencimiento(e.target.value)}
										className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
									/>
								</div>
								<div>
									<label className="block text-brand-muted mb-1 font-semibold">CVV:</label>
									<input
										type="password"
										required
										maxLength={4}
										value={newCvv}
										onChange={(e) => setNewCvv(e.target.value.replace(/\D/g, ""))}
										placeholder="123"
										className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs font-mono focus:outline-none focus:border-brand-primary"
									/>
								</div>
							</div>

							<div>
								<label className="block text-brand-muted mb-1 font-semibold">Tipo de Tarjeta:</label>
								<select
									value={newTipo}
									onChange={(e) => setNewTipo(e.target.value as "Credito" | "Debito")}
									className="w-full px-3 py-2.5 rounded-xl border border-brand-divider bg-brand-bg text-brand-white text-xs focus:outline-none focus:border-brand-primary"
								>
									<option value="Credito">Crédito</option>
									<option value="Debito">Débito</option>
								</select>
							</div>

							<div className="pt-3 flex justify-end gap-2">
								<button
									type="button"
									onClick={() => setIsCardModalOpen(false)}
									className="px-4 py-2 rounded-xl bg-brand-bg border border-brand-divider text-brand-muted hover:text-white"
								>
									Cancelar
								</button>
								<button
									type="submit"
									disabled={savingModal}
									className="px-4 py-2 rounded-xl bg-brand-primary text-brand-bg font-bold hover:opacity-90 disabled:opacity-50"
								>
									Guardar Tarjeta
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}
