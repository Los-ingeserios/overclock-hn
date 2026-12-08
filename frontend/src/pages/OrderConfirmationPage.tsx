import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileText, Truck } from "lucide-react";
import { formatLempira } from "../lib/format";
import type { CheckoutResponse } from "../types/checkout";

export function OrderConfirmationPage() {
	const location = useLocation();
	const resultado = location.state?.resultado as CheckoutResponse | undefined;

	if (!resultado) {
		return <Navigate to="/" replace />;
	}

	const { factura, pedido, detalles_pedido, pago, detalle_pago_tarjeta, envio } = resultado;
	const descuentos = Number(factura.descuentos || 0);

	return (
		<div className="min-h-screen bg-brand-bg text-brand-white py-12 px-4 md:px-8">
			<div className="max-w-3xl mx-auto bg-brand-surface/80 border border-brand-divider rounded-3xl p-8 backdrop-blur-md shadow-2xl text-center">
				<div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
					<CheckCircle2 size={44} />
				</div>

				<h1 className="text-3xl font-bold text-brand-white">¡Gracias por tu compra!</h1>
				<p className="text-brand-muted text-sm mt-2 max-w-md mx-auto">
					Tu pedido ha sido procesado exitosamente y la factura fiscal SAR fue emitida.
				</p>

				{/* Resumen SAR y Pago */}
				<div className="mt-8 bg-brand-bg/60 border border-brand-divider rounded-2xl p-6 text-left space-y-4 text-xs">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-brand-divider/70">
						<div>
							<span className="text-brand-muted block">Número de Factura SAR:</span>
							<span className="font-mono font-bold text-brand-primary text-sm">
								{factura.numero_factura}
							</span>
						</div>
						<div>
							<span className="text-brand-muted block">CAI Activo:</span>
							<span className="font-mono font-bold text-brand-white text-xs break-all block">
								{factura.cai}
							</span>
							{factura.fecha_limite_emision && (
								<span className="text-[11px] text-brand-muted">
									Límite de emisión: {factura.fecha_limite_emision}
								</span>
							)}
						</div>
					</div>

					<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-4 border-b border-brand-divider/70">
						<div>
							<span className="text-brand-muted block">ID Pedido:</span>
							<span className="font-bold text-brand-white text-sm">#{pedido.id_pedido}</span>
						</div>
						<div>
							<span className="text-brand-muted block">Método de Pago:</span>
							<span className="font-semibold text-brand-white">{pago.metodo_pago}</span>
						</div>
						<div>
							<span className="text-brand-muted block">Estado Pago:</span>
							<span className="font-semibold text-emerald-400">{pago.estado}</span>
						</div>
						<div>
							<span className="text-brand-muted block">Código de Pago:</span>
							<span className="font-mono text-brand-white">{pago.codigo_pago}</span>
						</div>
					</div>

					{detalle_pago_tarjeta && (
						<div className="pb-4 border-b border-brand-divider/70 flex items-center justify-between text-brand-muted">
							<span>Autorización ({detalle_pago_tarjeta.tipo_tarjeta}):</span>
							<span className="font-mono font-bold text-brand-white">
								{detalle_pago_tarjeta.codigo_autorizacion}
							</span>
						</div>
					)}

					{envio && (
						<div className="pb-4 border-b border-brand-divider/70 flex flex-wrap items-center justify-between gap-2 text-brand-muted">
							<span className="inline-flex items-center gap-1.5 text-brand-white font-semibold">
								<Truck size={14} className="text-brand-primary" /> Envío a domicilio ({envio.estado})
							</span>
							<span className="font-mono font-bold text-brand-primary">Guía: {envio.numero_guia}</span>
						</div>
					)}

					{/* Productos comprados */}
					{detalles_pedido.length > 0 && (
						<div className="pb-4 border-b border-brand-divider/70 space-y-2">
							<span className="text-brand-muted font-semibold uppercase tracking-wider block">
								Detalle del Pedido
							</span>
							{detalles_pedido.map((det) => (
								<div key={det.id_detalles_pedido} className="flex justify-between gap-3">
									<span className="text-brand-white/90 truncate">
										<strong className="text-brand-primary">x{det.cantidad}</strong>{" "}
										{det.nombre_producto}
									</span>
									<span className="font-mono text-brand-white shrink-0">
										{formatLempira(det.subtotal_descuento)}
									</span>
								</div>
							))}
						</div>
					)}

					{/* Totales SAR */}
					<div className="space-y-1.5">
						<div className="flex justify-between text-brand-muted">
							<span>Subtotal:</span>
							<span className="font-mono text-brand-white">{formatLempira(factura.subtotal)}</span>
						</div>
						{descuentos > 0 && (
							<div className="flex justify-between text-emerald-400">
								<span>Descuentos aplicados:</span>
								<span className="font-mono">- {formatLempira(descuentos)}</span>
							</div>
						)}
						<div className="flex justify-between text-brand-muted">
							<span>Importe Gravado (15%):</span>
							<span className="font-mono text-brand-white">{formatLempira(factura.importe_gravado)}</span>
						</div>
						<div className="flex justify-between text-brand-muted">
							<span>ISV (15%):</span>
							<span className="font-mono text-brand-white">{formatLempira(factura.monto_isv)}</span>
						</div>
						<div className="pt-2 border-t border-brand-divider flex justify-between items-baseline">
							<span className="text-sm font-bold text-brand-white">Total Pagado:</span>
							<span className="font-mono font-bold text-emerald-400 text-base">
								{formatLempira(factura.total)}
							</span>
						</div>
					</div>
				</div>

				<div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
					<Link
						to="/mi-cuenta"
						className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-surface border border-brand-divider text-brand-white font-semibold hover:border-brand-primary transition-colors inline-flex items-center justify-center gap-2 text-sm"
					>
						<FileText size={18} /> Ver Mis Pedidos
					</Link>
					<Link
						to="/catalogo"
						className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-primary text-brand-bg font-bold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 text-sm"
					>
						Seguir Comprando <ArrowRight size={18} />
					</Link>
				</div>
			</div>
		</div>
	);
}
