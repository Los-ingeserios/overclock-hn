import { createCrudService } from "./createCrudService";
import type { Branch, BranchPayload } from "../types/branch";
import type { Address } from "../types/address";

const addressLookupService = createCrudService<Address, never>("/direcciones/");

export const branchService = {
	...createCrudService<Branch, BranchPayload>("/sucursales/"),
	getAllAddresses: addressLookupService.getAllPages,
};