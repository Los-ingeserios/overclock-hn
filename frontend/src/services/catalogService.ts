import { api } from "../lib/api";
import type { PaginatedResponse } from "../types/api";
import type { Brand } from "../types/brand";
import type { Category } from "../types/category";
import type { Country } from "../types/country";
import type { CatalogProduct } from "../types/products";

export interface CatalogProductParams {
	page?: number;
	search?: string;
	id_categoria?: number;
	id_marca?: number;
	ordering?: string;
}

export const catalogService = {
	async getProducts(params?: CatalogProductParams): Promise<PaginatedResponse<CatalogProduct>> {
		const cleanParams: Record<string, string | number> = {};

		if (params?.page && params.page > 1) {
			cleanParams.page = params.page;
		}
		if (params?.search && params.search.trim()) {
			cleanParams.search = params.search.trim();
		}
		if (params?.id_categoria) {
			cleanParams.id_categoria = params.id_categoria;
		}
		if (params?.id_marca) {
			cleanParams.id_marca = params.id_marca;
		}
		if (params?.ordering) {
			cleanParams.ordering = params.ordering;
		}

		const { data } = await api.get<PaginatedResponse<CatalogProduct>>("/productos/", {
			params: cleanParams,
		});

		return data;
	},

	async getCategories(page = 1): Promise<PaginatedResponse<Category>> {
		const { data } = await api.get<PaginatedResponse<Category>>("/categorias/", {
			params: { page },
		});

		return data;
	},

	async getBrands(page = 1): Promise<PaginatedResponse<Brand>> {
		const { data } = await api.get<PaginatedResponse<Brand>>("/marcas/", {
			params: { page },
		});

		return data;
	},

	async getCountries(page = 1): Promise<PaginatedResponse<Country>> {
		const { data } = await api.get<PaginatedResponse<Country>>("/paises/", {
			params: { page },
		});

		return data;
	},
};
