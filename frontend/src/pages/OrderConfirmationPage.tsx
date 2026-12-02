import { Link, useLocation, Navigate } from "react-router-dom";
import { CheckCircle2, FileText, ArrowRight } from "lucide-react";
import type { CheckoutResponse } from "../types/checkout";

export function OrderConfirmationPage() {
	const location = useLocation();
	const resultado = location.state?.resultado as CheckoutResponse | undefined;

	if (!resultado) {
		return <Navigate to="/" replace />;
	}

	const { factura, pedido, pago, detalle_pago_tarjeta } = resultado;

	return (
		<div className="min-h-screen bg-brand-bg text-brand-white py-12 px-4 md:px-8">
			<div className="max-w-3xl mx-auto bg-brand-surface/80 border border-brand-divider rounded-3xl p-8 backdrop-blur-md shadow-2xl text-center">
				{/* Icono Exitoso */}
				<div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
					<CheckCircle2 size={44} />
				</div>

				<h1 className="text-3xl font-bold text-brand-white">¡Gracias por tu compra!</h1>
				<p className="text-brand-muted text-sm mt-2 max-w-md mx-auto">
					Tu pedido ha sido procesado exitosamente y la factura fiscal SAR fue emitida.
				</p>

				{/* Caja Resumen */}
				<div className="mt-8 bg-brand-bg/60 border border-brand-divider rounded-2xl p-6 text-left space-y-4 text-xs">
					<div className="grid grid-cols-2 gap-4 pb-4 border-b border-brand-divider/70">
						<div>
							<span className="text-brand-muted block">Número de Factura SAR:</span>
							<span className="font-mono font-bold text-brand-primary text-sm">
								{factura.numero_factura}
							</span>
						</div>
						<div>
							<span className="text-brand-muted block">CAI Activo:</span>
							<span className="font-mono font-bold text-brand-white text-xs truncate block">
								{factura.cai}
							</span>
						</div>
					</div>

					<div className="grid grid-cols-3 gap-4">
						<div>
							<span className="text-brand-muted block">ID Pedido:</span>
							<span className="font-bold text-brand-white text-sm">#{pedido.id_pedido}</span>
						</div>
						<div>
							<span className="text-brand-muted block">Estado Pago:</span>
							<span className="font-semibold text-emerald-400">{pago.estado}</span>
						</div>
						<div>
							<span className="text-brand-muted block">Monto Total:</span>
							<span className="font-mono font-bold text-emerald-400 text-sm">
								L. {Number(factura.total).toFixed(2)}
							</span>
						</div>
					</div>

					{detalle_pago_tarjeta && (
						<div className="pt-3 border-t border-brand-divider/70 flex items-center justify-between text-brand-muted">
							<span>Código de Autorización Bancaria:</span>
							<span className="font-mono font-bold text-brand-white">
								{detalle_pago_tarjeta.codigo_autorizacion}
							</span>
						</div>
					)}
				</div>

				{/* Acciones */}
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
