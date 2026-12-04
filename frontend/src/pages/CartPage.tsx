
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, ShoppingCart, Trash2 } from "lucide-react";
import { calculateCartTotals, useCartStore } from "../store/useCartStore";
import { useEffect, useState } from "react";
import { promotionService } from "../services/promotionService";
import type { ActivePromoProduct } from "../types/promotion";
import { useAuthStore } from "../store/useAuthStore";
import { confirmDialog } from "../store/useConfirmStore";
import { toast } from "../store/useToastStore";
import { formatLempira, getProductImage } from "../lib/format";

export function CartPage() {
	const navigate = useNavigate();
	const items = useCartStore((state) => state.items);
	const updateQuantity = useCartStore((state) => state.updateQuantity);
	const removeItem = useCartStore((state) => state.removeItem);
	const clearCart = useCartStore((state) => state.clearCart);

	const { isAuthenticated, user } = useAuthStore();
	const [activePromosMap, setActivePromosMap] = useState<Record<number, ActivePromoProduct>>({});

	useEffect(() => {
		promotionService.getActivePromotionsMap().then(setActivePromosMap);
	}, []);

	const { totalUnits, subtotal, descuento, isv, total } = useMemo(
		() => calculateCartTotals(items, activePromosMap),
		[items, activePromosMap],
	);

	const handleClear = async () => {
		const confirmed = await confirmDialog({
			title: "Vaciar carrito",
			message: "¿Seguro que deseas quitar todos los productos del carrito?",
			confirmText: "Sí, vaciar",
			cancelText: "Cancelar",
			variant: "danger",
		});
		if (confirmed) {
			clearCart();
			toast.info("Tu carrito ha sido vaciado.");
		}
	};

	const handleCheckout = () => {
		if (!isAuthenticated) {
			navigate("/login", { state: { from: "/checkout" } });
			return;
		}
		navigate("/checkout");
	};

	if (items.length === 0) {
		return (
			<section className="max-w-300 mx-auto px-5 py-20 text-center">
				<div className="max-w-md mx-auto bg-brand-surface/40 border border-brand-divider rounded-3xl p-10 shadow-xl">
					<div className="w-16 h-16 mx-auto mb-5 rounded-full bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
						<ShoppingCart size={30} />
					</div>
					<h1 className="text-2xl font-bold text-brand-white mb-2">Tu carrito está vacío</h1>
					<p className="text-sm text-brand-muted mb-7">
						Explora nuestro catálogo de laptops, componentes y periféricos para comenzar tu compra.
					</p>
					<Link
						to="/catalogo"
						className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold px-7 py-3 rounded-full transition-colors"
					>
						<ShoppingBag size={16} />
						<span>Explorar Catálogo</span>
					</Link>
				</div>
			</section>
		);
	}

	return (
		<section className="max-w-300 mx-auto px-5 py-10">
			<div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
				<div>
					<Link
						to="/catalogo"
						className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-white transition-colors mb-2"
					>
						<ArrowLeft size={14} /> Seguir comprando
					</Link>
					<h1 className="text-3xl font-bold text-brand-white">Carrito de Compras</h1>
					<p className="text-sm text-brand-muted mt-1">
						{totalUnits} {totalUnits === 1 ? "unidad" : "unidades"} en {items.length}{" "}
						{items.length === 1 ? "producto" : "productos"}
					</p>
				</div>

				<button
					type="button"
					onClick={handleClear}
					className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border border-brand-divider text-xs text-red-300 hover:border-red-400/60 hover:bg-red-500/10 transition-colors cursor-pointer"
				>
					<Trash2 size={14} />
					<span>Vaciar carrito</span>
				</button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
				{/* Listado de productos */}
				<div className="lg:col-span-8 space-y-4">
					{items.map((item) => {
						const lineSubtotal = item.precio_venta * item.quantity;
						const atStockLimit = item.quantity >= item.stock;

						return (
							<article
								key={item.id_producto}
								className="bg-brand-surface/40 border border-brand-divider rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5 shadow-lg"
							>
								<Link
									to={`/producto/${item.id_producto}`}
									className="w-24 h-24 shrink-0 bg-brand-bg/80 border border-brand-divider rounded-xl p-2 flex items-center justify-center"
								>
									<img
										src={getProductImage(item.url_img)}
										alt={item.modelo}
										className="w-full h-full object-contain rounded-lg"
									/>
								</Link>

								<div className="flex-1 min-w-0 text-center sm:text-left">
									<div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
										<span className="text-xs text-brand-primary font-medium">{item.marca}</span>
										<span className="text-xs font-mono text-brand-muted">· {item.codigo_sku}</span>
									</div>

									<Link
										to={`/producto/${item.id_producto}`}
										className="text-base font-semibold text-brand-white hover:text-brand-primary transition-colors line-clamp-2"
									>
										{item.modelo}
									</Link>

									<p className="text-xs text-brand-muted mt-1">
										Precio unitario: {formatLempira(item.precio_venta)} · Stock disponible:{" "}
										{item.stock}
									</p>
								</div>

								{/* Controles de cantidad y subtotal */}
								<div className="flex flex-col items-center sm:items-end gap-2.5 shrink-0">
									<p className="text-lg font-bold text-brand-primary">
										{formatLempira(lineSubtotal)}
									</p>

									<div className="flex items-center gap-2">
										<div className="inline-flex items-center bg-brand-bg border border-brand-glass rounded-full px-1.5 py-1">
											<button
												type="button"
												onClick={() => updateQuantity(item.id_producto, item.quantity - 1)}
												className="p-1 rounded-full text-brand-muted hover:text-brand-white cursor-pointer"
												aria-label="Disminuir cantidad"
											>
												<Minus size={14} />
											</button>
											<span className="w-8 text-center text-sm font-mono font-semibold text-brand-white">
												{item.quantity}
											</span>
											<button
												type="button"
												onClick={() => updateQuantity(item.id_producto, item.quantity + 1)}
												disabled={atStockLimit}
												className="p-1 rounded-full text-brand-muted hover:text-brand-white disabled:opacity-30 cursor-pointer"
												aria-label="Aumentar cantidad"
											>
												<Plus size={14} />
											</button>
										</div>

										<button
											type="button"
											onClick={() => removeItem(item.id_producto)}
											className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
											title="Quitar del carrito"
											aria-label="Quitar del carrito"
										>
											<Trash2 size={16} />
										</button>
									</div>

									{atStockLimit && (
										<span className="text-[11px] text-amber-300">Máximo en inventario</span>
									)}
								</div>
							</article>
						);
					})}
				</div>

				{/* Resumen del pedido (Desglose SAR) */}
				<aside className="lg:col-span-4 bg-brand-surface/40 border border-brand-divider rounded-3xl p-6 shadow-xl lg:sticky lg:top-24 space-y-5">
					<h2 className="text-lg font-bold text-brand-white">Resumen de Compra</h2>

					<div className="space-y-3 text-sm border-y border-brand-divider py-4">
						<div className="flex justify-between text-brand-muted">
							<span>Subtotal ({totalUnits} uds.)</span>
							<span className="text-brand-white font-medium">{formatLempira(subtotal)}</span>
						</div>
						{descuento > 0 && (
							<div className="flex justify-between text-emerald-400 font-medium">
								<span>Descuento promocional</span>
								<span>- {formatLempira(descuento)}</span>
							</div>
						)}
						<div className="flex justify-between text-brand-muted">
							<span>ISV (15% SAR)</span>
							<span className="text-brand-white font-medium">{formatLempira(isv)}</span>
						</div>
						<div className="flex justify-between text-brand-muted">
							<span>Envío</span>
							<span className="text-emerald-300 text-xs font-medium">A calcular en checkout</span>
						</div>
					</div>

					<div className="flex items-baseline justify-between">
						<span className="text-base font-semibold text-brand-white">Total estimado</span>
						<span className="text-2xl font-bold text-brand-primary">{formatLempira(total)}</span>
					</div>

					{isAuthenticated && user && !user.id_cliente && (
						<div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
							<AlertCircle size={16} className="shrink-0 text-amber-400 mt-0.5" />
							<p>
								Aún no has completado tu perfil fiscal SAR.{" "}
								<Link to="/mi-cuenta" className="underline font-semibold text-brand-white">
									Completarlo en Mi Cuenta
								</Link>{" "}
								agilizará tu factura.
							</p>
						</div>
					)}

					<button
						type="button"
						onClick={handleCheckout}
						className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-3.5 px-6 rounded-full transition-colors cursor-pointer"
					>
						<span>{isAuthenticated ? "Proceder al Checkout" : "Iniciar sesión para comprar"}</span>
						<ArrowRight size={16} />
					</button>
				</aside>
			</div>
		</section>
	);
}
