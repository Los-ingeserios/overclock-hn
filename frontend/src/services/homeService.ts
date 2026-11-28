import { createCrudService } from "./createCrudService";
import type { CatalogProduct } from "../types/products";
import type { Promotion } from "../types/promotion";
import type { PromotionProduct } from "../types/promotionProduct";
import type { PromotionType } from "../types/promotionType";

const publicProducts = createCrudService<CatalogProduct, never>("/productos/");
const publicPromotions = createCrudService<Promotion, never>("/promociones/");
const publicPromotionTypes = createCrudService<PromotionType, never>("/tipo-promociones/");
const publicPromotionProducts = createCrudService<PromotionProduct, never>("/promociones-productos/");

export const homeService = {
	getAllData() {
		return Promise.all([
			publicProducts.getAllPages(),
			publicPromotions.getAllPages(),
			publicPromotionTypes.getAllPages(),
			publicPromotionProducts.getAllPages(),
		]);
	},
};
