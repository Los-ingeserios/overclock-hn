import { createCrudService } from "./createCrudService";
import type { ActivePromoProduct, Promotion, PromotionPayload } from "../types/promotion";
import type { PromotionProduct } from "../types/promotionProduct";
import type { PromotionType } from "../types/promotionType";

const promotionTypeLookupService = createCrudService<PromotionType, never>("/tipo-promociones/");
const promotionProductLookupService = createCrudService<PromotionProduct, never>("/promociones-productos/");
const basePromotionService = createCrudService<Promotion, PromotionPayload>("/promociones/");

export const promotionService = {
	...basePromotionService,
	getAllPromotionTypes: promotionTypeLookupService.getAllPages,

	async getActivePromotionsMap(): Promise<Record<number, ActivePromoProduct>> {
		try {
			const [promotions, promoProducts] = await Promise.all([
				basePromotionService.getAllPages(),
				promotionProductLookupService.getAllPages(),
			]);

			const hoy = new Date().toISOString().split("T")[0];

			const promosActivasMap = new Map<number, number>();
			for (const p of promotions) {
				if (!p.estado) continue;
				if (p.fecha_inicio && p.fecha_inicio > hoy) continue;
				if (p.fecha_vencimiento && p.fecha_vencimiento < hoy) continue;

				const desc = Number(p.porcentaje_descuento) || 0;
				if (desc > 0) {
					promosActivasMap.set(p.id_promocion, desc);
				}
			}

			const result: Record<number, ActivePromoProduct> = {};
			for (const pp of promoProducts) {
				const desc = promosActivasMap.get(pp.id_promocion);
				if (desc !== undefined) {
					const prev = result[pp.id_producto];
					if (!prev || desc > prev.porcentaje_descuento) {
						result[pp.id_producto] = {
							id_producto: pp.id_producto,
							id_promocion: pp.id_promocion,
							porcentaje_descuento: desc,
							cantidad_requerida: 1,
						};
					}
				}
			}

			return result;
		} catch {
			return {};
		}
	},
};
