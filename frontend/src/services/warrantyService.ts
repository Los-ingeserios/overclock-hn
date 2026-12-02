import { createCrudService } from "./createCrudService";
import type { Warranty, WarrantyPayload } from "../types/warranty";
import type { Client } from "../types/client";
import type { AdminProduct } from "../types/products";

const clientLookupService = createCrudService<Client, never>("/clientes/");
const productLookupService = createCrudService<AdminProduct, never>("/productos-admin/");

export const warrantyService = {
	...createCrudService<Warranty, WarrantyPayload>("/garantias/"),
	getAllClients: clientLookupService.getAllPages,
	getAllProducts: productLookupService.getAllPages,
};