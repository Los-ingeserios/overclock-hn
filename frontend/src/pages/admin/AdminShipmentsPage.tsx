import {
	AlertCircle,
	Box,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Clock,
	Loader2,
	Pencil,
	Plus,
	RefreshCw,
	Search,
	Trash2,
	Truck,
	X,
	XCircle,
} from "lucide-react";
import { useAdminShipments } from "../../hooks/useAdminShipments";
import { ESTADOS_ENVIO } from "../../schemas/shipment.schema";

export function AdminShipmentsPage() {
	const {
		register,
		fieldErrors,
		isSubmitting,
		onSubmit,
		filtered,
		orders,
		drivers,
		addresses,
		loadingOptions,
		getDriverName,
		getOrderLabel,
		estadoFilter,
		setEstadoFilter,
		stats,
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
	} = useAdminShipments();

	const getEstadoBadge = (estado: string) => {
		switch (estado) {
			case "En preparacion":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400">
						<Clock size={13} />
						En preparación
					</span>
				);
			case "En camino":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 border border-blue-500/30 text-blue-400">
						<Truck size={13} />
						En camino
					</span>
				);
			case "Entregado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
						<CheckCircle2 size={13} />
						Entregado
					</span>
				);
			case "Cancelado":
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 border border-red-500/30 text-red-400">
						<XCircle size={13} />
						Cancelado
					</span>
				);
			default:
				return (
					<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-500/10 border border-gray-500/30 text-brand-muted">
						{estado}
					</span>
				);
		}
	};

	return (
		<section className="max-w-full mx-auto px-5 py-8">
	
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<div className="flex items-center gap-2.5 text-brand-primary mb-1">
						<Truck size={22} />
						<span className="text-xs font-semibold uppercase tracking-wider">
							Panel Administrativo - Logística
						</span>
					</div>
					<h1 className="text-3xl font-bold text-brand-white">Gestión de Envíos</h1>
					<p className="text-brand-muted text-sm mt-1">
						Administra guías de rastreo, repartidores asignados y el estado logístico de cada pedido.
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


			<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shrink-0">
						<Box size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Envíos Totales</p>
						<p className="text-xl font-bold text-brand-white">{stats.total}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
						<Clock size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">En Preparación</p>
						<p className="text-xl font-bold text-brand-white">{stats.enPreparacion}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
						<Truck size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">En Camino</p>
						<p className="text-xl font-bold text-brand-white">{stats.enCamino}</p>
					</div>
				</div>

				<div className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-4 flex items-center gap-3.5">
					<div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
						<CheckCircle2 size={20} />
					</div>
					<div>
						<p className="text-xs text-brand-muted">Entregados</p>
						<p className="text-xl font-bold text-brand-white">{stats.entregados}</p>
					</div>
				</div>
			</div>

	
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
	
				<div className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
					<div className="flex items-center justify-between mb-5">
						<h2 className="text-lg font-semibold text-brand-white">
							{editingId ? `Editar Envío #${editingId}` : "Nuevo Envío"}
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
							<label htmlFor="envio-guia" className="block text-sm font-medium text-brand-white mb-1.5">
								Número de guía *
							</label>
							<input
								id="envio-guia"
								type="text"
								maxLength={20}
								disabled={isSubmitting}
								placeholder="Ej. GUIA-2026-001"
								{...register("numero_guia")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm font-mono text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							/>
							{fieldErrors.numero_guia && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.numero_guia.message}</p>
							)}
						</div>

					
						<div>
							<label htmlFor="envio-pedido" className="block text-sm font-medium text-brand-white mb-1.5">
								Pedido asociado *
							</label>
							<select
								id="envio-pedido"
								disabled={isSubmitting || loadingOptions}
								{...register("id_pedido")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">
									{loadingOptions ? "Cargando pedidos..." : "Selecciona un pedido..."}
								</option>
								{orders
									.filter((o) => o.entrega_domicilio && o.estado !== "Cancelado" && o.estado !== "Completado")
									.map((order) => (
										<option key={order.id_pedido} value={String(order.id_pedido)}>
											Pedido #{order.id_pedido}
											{order.cliente_nombre ? ` - ${order.cliente_nombre}` : ""}
										</option>
									))}
							</select>
							{fieldErrors.id_pedido && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_pedido.message}</p>
							)}
						</div>

						{/* Repartidor */}
						<div>
							<label htmlFor="envio-repartidor" className="block text-sm font-medium text-brand-white mb-1.5">
								Repartidor asignado *
							</label>
							<select
								id="envio-repartidor"
								disabled={isSubmitting || loadingOptions}
								{...register("id_repartidor")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">
									{loadingOptions ? "Cargando repartidores..." : "Selecciona un repartidor..."}
								</option>
								{drivers
									.filter((d) => d.estado)
									.map((driver) => {
										const name =
											driver.nombre_completo ||
											`${driver.primer_nombre ?? ""} ${driver.primer_apellido ?? ""}`.trim() ||
											`Repartidor #${driver.id_repartidor}`;
										return (
											<option key={driver.id_repartidor} value={String(driver.id_repartidor)}>
												{name}
												{driver.empresa_nombre ? ` (${driver.empresa_nombre})` : ""}
											</option>
										);
									})}
							</select>
							{fieldErrors.id_repartidor && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_repartidor.message}</p>
							)}
						</div>

				
						<div>
							<label htmlFor="envio-direccion" className="block text-sm font-medium text-brand-white mb-1.5">
								Dirección de entrega *
							</label>
							<select
								id="envio-direccion"
								disabled={isSubmitting || loadingOptions}
								{...register("id_direccion")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								<option value="">
									{loadingOptions ? "Cargando direcciones..." : "Selecciona una dirección..."}
								</option>
								{addresses.map((address) => {
									const label =
										address.direccion_completa ||
										address.calle ||
										`Dirección #${address.id_direccion}`;
									return (
										<option key={address.id_direccion} value={String(address.id_direccion)}>
											{label}
										</option>
									);
								})}
							</select>
							{fieldErrors.id_direccion && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.id_direccion.message}</p>
							)}
						</div>

					
						<div>
							<label htmlFor="envio-estado" className="block text-sm font-medium text-brand-white mb-1.5">
								Estado logístico *
							</label>
							<select
								id="envio-estado"
								disabled={isSubmitting}
								{...register("estado")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60"
							>
								{ESTADOS_ENVIO.map((est) => (
									<option key={est} value={est}>
										{est}
									</option>
								))}
							</select>
							{fieldErrors.estado && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.estado.message}</p>
							)}
						</div>

					
						<div>
							<label htmlFor="envio-observaciones" className="block text-sm font-medium text-brand-white mb-1.5">
								Observaciones o notas
							</label>
							<textarea
								id="envio-observaciones"
								rows={3}
								maxLength={500}
								disabled={isSubmitting}
								placeholder="Ej. Entregar en la garita principal o llamar antes de entregar..."
								{...register("observaciones")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl px-4 py-2.5 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors disabled:opacity-60 resize-none"
							/>
							{fieldErrors.observaciones && (
								<p className="text-xs text-red-400 mt-1.5">{fieldErrors.observaciones.message}</p>
							)}
						</div>

						<div className="pt-2 flex items-center gap-3">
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
								<span>{editingId ? "Guardar Cambios" : "Registrar Envío"}</span>
							</button>

							{editingId && (
								<button
									type="button"
									onClick={resetForm}
									disabled={isSubmitting}
									className="px-4 py-2.5 rounded-full border border-brand-divider text-sm text-brand-muted hover:text-brand-white transition-colors cursor-pointer"
								>
									Cancelar
								</button>
							)}
						</div>
					</form>
				</div>

		
				<div className="lg:col-span-8 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl">
			
					<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
						<div className="relative flex-1">
							<Search
								size={16}
								className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
							/>
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Buscar por guía, pedido, repartidor o notas..."
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-10 pr-4 py-2 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>

						<div className="flex items-center gap-2">
							<select
								value={estadoFilter}
								onChange={(e) => setEstadoFilter(e.target.value)}
								className="bg-brand-bg border border-brand-glass rounded-xl px-3.5 py-2 text-xs text-brand-white focus:outline-none focus:border-brand-primary transition-colors cursor-pointer"
							>
								<option value="TODOS">Todos los estados</option>
								{ESTADOS_ENVIO.map((est) => (
									<option key={est} value={est}>
										{est}
									</option>
								))}
							</select>
						</div>
					</div>

		
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead>
								<tr className="border-b border-brand-divider text-brand-muted text-xs uppercase tracking-wider">
									<th className="py-3 px-3">Guía</th>
									<th className="py-3 px-3">Pedido</th>
									<th className="py-3 px-3">Repartidor</th>
									<th className="py-3 px-3">Estado</th>
									<th className="py-3 px-3">Observaciones</th>
									<th className="py-3 px-3 text-right">Acciones</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-brand-divider/50">
								{loading ? (
									<tr>
										<td colSpan={6} className="py-12 text-center text-brand-muted">
											<div className="inline-flex items-center gap-2">
												<Loader2 size={18} className="animate-spin text-brand-primary" />
												<span>Cargando guías de envío...</span>
											</div>
										</td>
									</tr>
								) : filtered.length === 0 ? (
									<tr>
										<td colSpan={6} className="py-12 text-center text-brand-muted">
											<Box size={32} className="mx-auto mb-2 opacity-50 text-brand-muted" />
											<p>No se encontraron guías de envío.</p>
										</td>
									</tr>
								) : (
									filtered.map((item) => (
										<tr
											key={item.id_envio}
											className="hover:bg-brand-glass/30 transition-colors group"
										>
							
											<td className="py-3.5 px-3">
												<span className="font-mono font-semibold text-brand-white block">
													{item.numero_guia}
												</span>
												<span className="text-[11px] text-brand-muted">
													ID Envío: #{item.id_envio}
												</span>
											</td>

										
											<td className="py-3.5 px-3">
												<span className="text-brand-white font-medium block">
													{getOrderLabel(item.id_pedido)}
												</span>
											</td>

									
											<td className="py-3.5 px-3">
												<span className="text-brand-white block">
													{getDriverName(item.id_repartidor)}
												</span>
											</td>

										
											<td className="py-3.5 px-3">{getEstadoBadge(item.estado)}</td>

									
											<td className="py-3.5 px-3 max-w-45 truncate text-brand-muted text-xs">
												{item.observaciones || "-"}
											</td>

							
											<td className="py-3.5 px-3 text-right">
												<div className="flex items-center justify-end gap-1.5">
													<button
														type="button"
														onClick={() => handleEdit(item)}
														className="p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-glass transition-colors cursor-pointer"
														title="Editar envío"
													>
														<Pencil size={15} />
													</button>
													<button
														type="button"
														onClick={() => handleDelete(item.id_envio)}
														disabled={deletingId === item.id_envio}
														className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
														title="Eliminar envío"
													>
														{deletingId === item.id_envio ? (
															<Loader2 size={15} className="animate-spin" />
														) : (
															<Trash2 size={15} />
														)}
													</button>
												</div>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

			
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
