import { api } from "../lib/api";
import { createCrudService } from "./createCrudService";
import type { Card } from "../types/card";
import type { NewCardPayload } from "../types/checkout";

const baseCardService = createCrudService<Card, never>("/tarjetas/");

export const cardService = {
	...baseCardService,
	getMyCards: baseCardService.getAllPages,
	async createCard(payload: NewCardPayload): Promise<Card> {
		const { data } = await api.post<Card>("/tarjetas/", payload);
		return data;
	},
	async updateCard(id: number, payload: Partial<NewCardPayload>): Promise<Card> {
		const { data } = await api.patch<Card>(`/tarjetas/${id}/`, payload);
		return data;
	},
	async deleteCard(id: number): Promise<void> {
		await api.delete(`/tarjetas/${id}/`);
	},
};
