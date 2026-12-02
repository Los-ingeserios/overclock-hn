import type { TaxReceiptPayload } from "../schemas/taxReceipt.schema";

export type { TaxReceiptPayload };

export interface TaxReceipt extends TaxReceiptPayload {
	id_comprobante_fiscal: number;
}