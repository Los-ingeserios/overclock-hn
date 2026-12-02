import {
	CreditCard,
	Eye,
	Loader2,
	Lock,
	RefreshCw,
	Search,
	ShieldCheck,
	UserCheck,
	Wifi,
	X,
} from "lucide-react";
import { CrudAlerts } from "../../components/admin/CrudAlerts";
import { CrudPagination } from "../../components/admin/CrudPagination";
import { useAdminCards } from "../../hooks/useAdminCards";


export function AdminCardsPage() {
	const {
		filtered,
		tipoFilter,
		setTipoFilter,
		TIPOS_TARJETA,
		selectedCard,
		setSelectedCard,
		stats,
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
	} = useAdminCards();

	const formatCardNumber = (numStr: string) => {
		const clean = (numStr || "").replace(/\D/g, "");
		if (clean.length >= 4) {
			const last4 = clean.slice(-4);
			return `•••• •••• •••• ${last4}`;
		}
		return numStr || "•••• •••• •••• ••••";
	};

	const getTipoBadge = (tipo: string) => {
		if (tipo === "Credito") {
			return (
				<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 border border-purple-500/30 text-purple-400 whitespace-nowrap">
					<CreditCard size={12} />
					Crédito
				</span>
			);
		}
		return (
			<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 whitespace-nowrap">
				<CreditCard size={12} />
				Débito
			</span>
		);
	};

	return (
		<section className="max-w-full mx-auto px-5 py-8">
			{/* Encabezado */}
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<CreditCard size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">
							Panel Administrativo - Finanzas
						</span>
						<span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-brand-surface border border-brand-divider text-brand-muted">
							Solo consulta
						</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Tarjetas Registradas</h1>
					<p className="text-brand-muted text-sm mt-1">
						Consulta el catálogo de tarjetas de crédito y débito asociadas a los clientes.
					</p>
				</div>

				<button
					type="button"
					onClick={recargar}
					disabled={loading}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl border border-brand-divider bg-brand-surface text-brand-white hover:border-brand-primary transition-colors cursor-pointer text-sm font-medium disabled:opacity-50"
				>
					<RefreshCw size={16} className={loading ? "animate-spin text-brand-primary" : ""} />
					<span>Actualizar</span>
				</button>
			</div>

			{/* Tarjetas KPI de Resumen */}
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
				<div className="bg-brand-surface/70 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<p className="text-xs font-medium text-brand-muted">Tarjetas Registradas</p>
						<p className="text-2xl font-bold text-brand-white mt-1">{stats.totalRegistros}</p>
						<span className="text-[11px] text-brand-muted/80 block mt-0.5">Total en plataforma</span>
					</div>
					<div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
						<CreditCard size={22} />
					</div>
				</div>

				<div className="bg-brand-surface/70 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<p className="text-xs font-medium text-brand-muted">Tarjetas de Crédito</p>
						<p className="text-2xl font-bold text-purple-400 mt-1">{stats.creditoCount}</p>
						<span className="text-[11px] text-brand-muted/80 block mt-0.5">Modalidad Crédito</span>
					</div>
					<div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
						<CreditCard size={22} />
					</div>
				</div>

				<div className="bg-brand-surface/70 border border-brand-divider rounded-2xl p-4 flex items-center justify-between">
					<div>
						<p className="text-xs font-medium text-brand-muted">Tarjetas de Débito</p>
						<p className="text-2xl font-bold text-cyan-400 mt-1">{stats.debitoCount}</p>
						<span className="text-[11px] text-brand-muted/80 block mt-0.5">Modalidad Débito</span>
					</div>
					<div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
						<CreditCard size={22} />
					</div>
				</div>
			</div>

			<CrudAlerts error={error} successMsg={successMsg} onClear={clearMessages} />

			{/* Tarjeta contenedora unificada: Búsqueda, Filtro, Tabla y Paginación */}
			<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 shadow-xl">
				{/* Filtros y Búsqueda */}
				<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
					<div className="relative flex-1">
						<Search
							size={16}
							className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted pointer-events-none"
						/>
						<input
							type="text"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Buscar por titular, número de tarjeta o cliente..."
							className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-9 py-2 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
						/>
						{search && (
							<button
								type="button"
								onClick={() => setSearch("")}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-white p-0.5 rounded-full transition-colors cursor-pointer"
								title="Limpiar búsqueda"
							>
								<X size={14} />
							</button>
						)}
					</div>

					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => setTipoFilter("TODOS")}
							className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
								tipoFilter === "TODOS"
									? "bg-brand-primary text-brand-bg font-semibold"
									: "bg-brand-surface border border-brand-divider text-brand-muted hover:text-brand-white hover:border-brand-primary/50"
							}`}
						>
							Todos
						</button>
						{TIPOS_TARJETA.map((t) => (
							<button
								key={t}
								type="button"
								onClick={() => setTipoFilter(t)}
								className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
									tipoFilter === t
										? "bg-brand-primary text-brand-bg font-semibold"
										: "bg-brand-surface border border-brand-divider text-brand-muted hover:text-brand-white hover:border-brand-primary/50"
								}`}
							>
								{t === "Credito" ? "Crédito" : "Débito"}
							</button>
						))}
					</div>
				</div>

				{/* Tabla de Resultados */}
				<div className="overflow-x-auto">
					<table className="w-full text-left text-sm">
						<thead>
							<tr className="border-b border-brand-divider text-brand-muted text-xs uppercase tracking-wider">
								<th className="py-3 px-3">ID Tarjeta</th>
								<th className="py-3 px-3">Cliente</th>
								<th className="py-3 px-3">Titular</th>
								<th className="py-3 px-3">Número de Tarjeta</th>
								<th className="py-3 px-3">Vencimiento</th>
								<th className="py-3 px-3">Tipo</th>
								<th className="py-3 px-3 text-right">Vista Previa</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-brand-divider/50">
							{loading ? (
								<tr>
									<td colSpan={7} className="py-12 text-center text-brand-muted">
										<div className="inline-flex items-center gap-2">
											<Loader2 size={18} className="animate-spin text-brand-primary" />
											<span>Cargando tarjetas registradas...</span>
										</div>
									</td>
								</tr>
							) : filtered.length === 0 ? (
								<tr>
									<td colSpan={7} className="py-12 text-center text-brand-muted">
										No se encontraron tarjetas con los criterios seleccionados.
									</td>
								</tr>
							) : (
								filtered.map((item) => (
									<tr key={item.id_tarjeta} className="hover:bg-brand-glass/40 transition-colors">
										{/* ID Tarjeta */}
										<td className="py-3.5 px-3 font-mono font-medium text-brand-white whitespace-nowrap">
											#{item.id_tarjeta}
										</td>

										{/* Cliente */}
										<td className="py-3.5 px-3 whitespace-nowrap">
											<span className="inline-flex items-center gap-1.5 text-xs text-brand-white bg-brand-bg px-2.5 py-1 rounded-lg border border-brand-divider">
												<UserCheck size={13} className="text-brand-primary" />
												{item.id_cliente ? `Cliente #${item.id_cliente}` : "Sin asignar"}
											</span>
										</td>

										{/* Titular */}
										<td className="py-3.5 px-3 font-medium text-brand-white whitespace-nowrap">
											{item.nombre_titular}
										</td>

										{/* Número enmascarado */}
										<td className="py-3.5 px-3 font-mono text-xs text-brand-white whitespace-nowrap">
											{formatCardNumber(item.numero_tarjeta)}
										</td>

										{/* Vencimiento */}
										<td className="py-3.5 px-3 text-xs text-brand-muted whitespace-nowrap font-mono">
											{item.fecha_vencimiento}
										</td>

										{/* Tipo */}
										<td className="py-3.5 px-3 whitespace-nowrap">
											{getTipoBadge(item.tipo_tarjeta)}
										</td>

										{/* Vista Previa */}
										<td className="py-3.5 px-3 text-right whitespace-nowrap">
											<button
												type="button"
												onClick={() => setSelectedCard(item)}
												className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-brand-muted hover:text-brand-white bg-brand-surface hover:bg-brand-glass border border-brand-divider transition-colors cursor-pointer"
												title="Ver simulación de tarjeta plástica"
											>
												<Eye size={14} /> Inspeccionar
											</button>
										</td>
									</tr>
								))
							)}
						</tbody>
					</table>
				</div>

				{/* Paginación */}
				<div className="pt-4 border-t border-brand-divider">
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

			{/* Modal de Simulación de Tarjeta Plástica */}
			{selectedCard && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
					<div className="bg-brand-surface border border-brand-divider rounded-2xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden">
						{/* Cabecera del Modal */}
						<div className="flex items-center justify-between pb-4 border-b border-brand-divider">
							<div className="flex items-center gap-2">
								<CreditCard size={20} className="text-brand-primary" />
								<h3 className="text-base font-bold text-brand-white">
									Simulación de Tarjeta Plástica
								</h3>
							</div>
							<button
								type="button"
								onClick={() => setSelectedCard(null)}
								className="p-1 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
							>
								<X size={18} />
							</button>
						</div>

						{/* Representación Visual de la Tarjeta Plástica */}
						<div className="py-6">
							<div
								className={`relative w-full aspect-[1.586/1] rounded-2xl p-6 shadow-2xl overflow-hidden border flex flex-col justify-between select-none ${
									selectedCard.tipo_tarjeta === "Credito"
										? "bg-linear-to-br from-purple-900 via-indigo-950 to-black border-purple-500/40 text-purple-100"
										: "bg-linear-to-br from-cyan-900 via-slate-950 to-black border-cyan-500/40 text-cyan-100"
								}`}
							>
								{/* Adornos y Destellos de Fondo */}
								<div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/5 blur-2xl pointer-events-none" />
								<div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-white/5 blur-2xl pointer-events-none" />

								{/* Fila Superior: Marca y Chip */}
								<div className="flex items-start justify-between relative z-10">
									<div className="flex items-center gap-3">
										{/* Icono del Chip EMV Dorado */}
										<div className="w-10 h-7 rounded-md bg-linear-to-r from-amber-300 via-yellow-500 to-amber-600 p-0.5 border border-yellow-200/50 shadow-inner flex items-center justify-center">
											<div className="w-full h-full border border-amber-800/40 rounded-sm grid grid-cols-2 gap-0.5 p-0.5">
												<div className="border-r border-b border-amber-800/40" />
												<div className="border-b border-amber-800/40" />
												<div className="border-r border-amber-800/40" />
												<div />
											</div>
										</div>
										<Wifi size={20} className="rotate-90 opacity-70" />
									</div>

									<div className="text-right">
										<span className="text-xs font-black tracking-widest uppercase block drop-shadow">
											OVERCLOCK
										</span>
										<span className="text-[10px] font-semibold opacity-75 uppercase tracking-wider block">
											{selectedCard.tipo_tarjeta === "Credito" ? "Crédito" : "Débito"}
										</span>
									</div>
								</div>

								{/* Fila Central: Número de Tarjeta */}
								<div className="my-auto relative z-10">
									<p className="text-lg sm:text-xl font-mono tracking-wider font-bold drop-shadow-md">
										{formatCardNumber(selectedCard.numero_tarjeta)}
									</p>
								</div>

								{/* Fila Inferior: Titular y Expiración */}
								<div className="flex items-end justify-between relative z-10 text-xs">
									<div>
										<span className="text-[9px] uppercase tracking-wider opacity-60 block">
											Titular de la Tarjeta
										</span>
										<p className="font-semibold uppercase tracking-wider truncate max-w-50">
											{selectedCard.nombre_titular}
										</p>
									</div>
									<div className="text-right">
										<span className="text-[9px] uppercase tracking-wider opacity-60 block">
											Vence
										</span>
										<p className="font-mono font-bold tracking-widest">
											{selectedCard.fecha_vencimiento}
										</p>
									</div>
								</div>
							</div>

							{/* Detalles adicionales en texto debajo del plástico */}
							<div className="mt-5 space-y-2.5 text-xs bg-brand-bg/60 p-4 rounded-xl border border-brand-divider">
								<div className="flex justify-between items-center text-brand-muted">
									<span>ID Registro en Sistema:</span>
									<span className="font-mono font-semibold text-brand-white">
										#{selectedCard.id_tarjeta}
									</span>
								</div>
								<div className="flex justify-between items-center text-brand-muted">
									<span>Cliente Asignado:</span>
									<span className="font-semibold text-brand-white">
										{selectedCard.id_cliente ? `ID #${selectedCard.id_cliente}` : "Sin vincular"}
									</span>
								</div>
								<div className="flex justify-between items-center text-brand-muted">
									<span>Código de Seguridad (CVV):</span>
									<span className="font-mono font-semibold text-brand-primary flex items-center gap-1">
										<Lock size={12} /> Protegido ({selectedCard.cvv ? "***" : "N/A"})
									</span>
								</div>
								<div className="pt-2 border-t border-brand-divider text-[11px] text-brand-muted/80 flex items-center gap-1.5">
									<ShieldCheck size={14} className="text-emerald-400 shrink-0" />
									<span>
										Los administradores solo pueden consultar la información registrada por el cliente.
									</span>
								</div>
							</div>
						</div>

						{/* Botón de cierre */}
						<div className="pt-3 border-t border-brand-divider flex justify-end">
							<button
								type="button"
								onClick={() => setSelectedCard(null)}
								className="px-4 py-2 rounded-xl bg-brand-surface border border-brand-divider text-brand-white hover:border-brand-primary text-xs font-semibold cursor-pointer transition-colors"
							>
								Cerrar
							</button>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
