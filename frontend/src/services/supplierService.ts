import { createCrudService } from "./createCrudService";
import type { Supplier, SupplierPayload } from "../types/supplier";
import type { Address } from "../types/address";

const addressLookupService = createCrudService<Address, never>("/direcciones/");

export const supplierService = {
	...createCrudService<Supplier, SupplierPayload>("/proveedores/"),
	getAllAddresses: addressLookupService.getAllPages,
};