import { createCrudService } from "./createCrudService";
import type { Purchase, PurchasePayload } from "../types/purchase";
import type { Supplier } from "../types/supplier";
import type { AdminProduct } from "../types/products";

const supplierLookupService = createCrudService<Supplier, never>("/proveedores/");
const productLookupService = createCrudService<AdminProduct, never>("/productos-admin/");

export const purchaseService = {
	...createCrudService<Purchase, PurchasePayload>("/compras/"),
	getAllSuppliers: supplierLookupService.getAllPages,
	getAllProducts: productLookupService.getAllPages,
};