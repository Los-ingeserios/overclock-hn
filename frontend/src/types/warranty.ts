import type { WarrantyPayload } from "../schemas/warranty.schema";

export type { WarrantyPayload };

export interface Warranty extends WarrantyPayload {
	id_garantia: number;
	fecha_inicio: string;
}