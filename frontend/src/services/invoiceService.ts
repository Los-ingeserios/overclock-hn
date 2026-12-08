import { api } from "../lib/api";
import type { Invoice, PaginatedInvoices } from "../types/invoice";

export const invoiceService = {
	async getPage(page = 1, search?: string): Promise<PaginatedInvoices> {
		const params: Record<string, string | number> = { page };
		if (search && search.trim()) params.search = search.trim();
		const { data } = await api.get<PaginatedInvoices>("/facturas/", { params });
		return data;
	},

	async getById(id: number): Promise<Invoice> {
		const { data } = await api.get<Invoice>(`/facturas/${id}/`);
		return data;
	},

	async getMyInvoices(): Promise<Invoice[]> {
		const all: Invoice[] = [];
		let page = 1;
		let hasNext = true;

		while (hasNext && page <= 20) {
			const res = await invoiceService.getPage(page);
			all.push(...res.results);
			hasNext = Boolean(res.next);
			page += 1;
		}

		return all;
	},
};
