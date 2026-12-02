import type { SupplierPayload } from "../schemas/supplier.schema";

export type { SupplierPayload };

export interface Supplier extends SupplierPayload {
	id_proveedor: number;
}