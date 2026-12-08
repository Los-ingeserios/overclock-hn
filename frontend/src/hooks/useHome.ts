import { useCallback, useEffect, useMemo, useState } from "react";
import { homeService } from "../services/homeService";
import { parseApiError } from "../lib/apiError";
import type { CatalogProduct, PromoProduct } from "../types/products";
import type { Promotion } from "../types/promotion";
import type { PromotionProduct } from "../types/promotionProduct";
import type { PromotionType } from "../types/promotionType";
import { getLocalToday } from "../lib/format";

export function useHome() {
	const [products, setProducts] = useState<CatalogProduct[]>([]);
	const [promotions, setPromotions] = useState<Promotion[]>([]);
	const [promotionTypes, setPromotionTypes] = useState<PromotionType[]>([]);
	const [promotionProducts, setPromotionProducts] = useState<PromotionProduct[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const loadHome = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const [prodList, promoList, typeList, promoProdList] = await homeService.getAllData();
			setProducts(prodList);
			setPromotions(promoList);
			setPromotionTypes(typeList);
			setPromotionProducts(promoProdList);
		} catch (err) {
			setError(parseApiError(err, "No se pudo cargar el escaparate desde el servidor."));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		let active = true;

		Promise.resolve()
			.then(() => {
				if (!active) return null;
				setLoading(true);
				setError(null);
				return homeService.getAllData();
			})
			.then((res) => {
				if (!active || !res) return;
				const [prodList, promoList, typeList, promoProdList] = res;
				setProducts(prodList);
				setPromotions(promoList);
				setPromotionTypes(typeList);
				setPromotionProducts(promoProdList);
			})
			.catch((err) => {
				if (!active) return;
				setError(parseApiError(err, "No se pudo cargar el escaparate desde el servidor."));
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, []);

	const { heroProducts, promoProducts, newProducts, featuredProducts } = useMemo(() => {
		const today = getLocalToday();

		const productMap = new Map<number, CatalogProduct>();
		for (const p of products) productMap.set(p.id_producto, p);

		const typeMap = new Map<number, string>();
		for (const t of promotionTypes) typeMap.set(t.id_tipo_promocion, t.nombre);

		const activePromoMap = new Map<number, Promotion>();
		for (const promo of promotions) {
			const started = promo.fecha_inicio <= today;
			const notExpired = !promo.fecha_vencimiento || promo.fecha_vencimiento >= today;
			if (promo.estado && started && notExpired) {
				activePromoMap.set(promo.id_promocion, promo);
			}
		}

		// si un producto tiene varias promos, conserva el mayor %
		const bestPromoByProduct = new Map<number, { discount: number; item: PromoProduct }>();

		for (const rel of promotionProducts) {
			if (rel.rol_producto === "Requerido") continue;

			const promo = activePromoMap.get(rel.id_promocion);
			const prod = productMap.get(rel.id_producto);
			if (!promo || !prod || prod.stock <= 0) continue;


			const rawDiscount = Number(promo.porcentaje_descuento); if (!Number.isFinite(rawDiscount) || rawDiscount <= 0) continue;

			const discountRate = rawDiscount > 1 ? rawDiscount / 100 : rawDiscount; 
			const discountPct = Math.round(rawDiscount > 1 ? rawDiscount : rawDiscount * 100)
			const originalPrice = Number(prod.precio_venta);
			if (!Number.isFinite(discountPct) || discountPct <= 0 || !Number.isFinite(originalPrice)) {
				continue;
			}

			const existing = bestPromoByProduct.get(prod.id_producto);
			if (existing && existing.discount >= discountPct) continue;

			const finalPrice = Number((originalPrice * (1 - discountRate)).toFixed(2));
			const typeName = typeMap.get(promo.id_tipo_promocion) ?? "Promoción";
			const etiqueta =
				promo.cantidad_requerida > 1
					? `${typeName} · Compra ${promo.cantidad_requerida} (-${discountPct}%)`
					: `${typeName} · -${discountPct}%`;

			bestPromoByProduct.set(prod.id_producto, {
				discount: discountPct,
				item: {
					...prod,
					precio_original: originalPrice,
					precio_venta: finalPrice,
					etiqueta,
				},
			});
		}

		const promoList = Array.from(bestPromoByProduct.values()).map((entry) => entry.item);

		// Hero Slider: hasta 3 productos en promoción; si hay menos de 3, rellena con el catálogo
		const heroList: PromoProduct[] = [...promoList.slice(0, 3)];
		if (heroList.length < 3) {
			const usedIds = new Set(heroList.map((p) => p.id_producto));
			for (const prod of products) {
				if (heroList.length >= 3) break;
				if (!usedIds.has(prod.id_producto) && prod.stock > 0) {
					heroList.push({ ...prod });
					usedIds.add(prod.id_producto);
				}
			}
		}

		// Nuevos Productos: ultimos agregados (id_producto descendente)
		const sortedByNewest = [...products].sort((a, b) => b.id_producto - a.id_producto);
		const newest = sortedByNewest.slice(0, 8);

		// Productos Destacados: en stock ordenados por precio descendente (equipos top)
		const featured = [...products]
			.filter((p) => p.stock > 0)
			.sort((a, b) => Number(b.precio_venta) - Number(a.precio_venta))
			.slice(0, 8);

		return {
			heroProducts: heroList,
			promoProducts: promoList,
			newProducts: newest,
			featuredProducts: featured,
		};
	}, [products, promotions, promotionTypes, promotionProducts]);

	return {
		heroProducts,
		promoProducts,
		newProducts,
		featuredProducts,
		loading,
		error,
		recargar: loadHome,
	};
}
