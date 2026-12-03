import type { PurchasePayload, PurchaseDetailPayload } from "../schemas/purchase.schema";

export type { PurchasePayload, PurchaseDetailPayload };

export interface PurchaseDetail extends PurchaseDetailPayload {
	id_detalles_compras?: number;
}

export interface Purchase {
	id_compra: number;
	id_proveedor: number;
	numero_compra: string;
	fecha_compra: string;
	subtotal: string | number;
	isv: string | number;
	monto_isv: string | number;
	total: string | number;
	detalles_compras: PurchaseDetail[];
}