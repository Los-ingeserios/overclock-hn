import type { SellerPayload } from "../schemas/seller.schema";

export type { SellerPayload };

export interface Seller extends SellerPayload {
	id_vendedor: number;
}