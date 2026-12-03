import { createCrudService } from "./createCrudService";
import type { UserItem, UserPayload } from "../types/user";
import type { Seller } from "../types/seller";
import type { Branch } from "../types/branch";

const sellerLookupService = createCrudService<Seller, never>("/vendedores/");
const branchLookupService = createCrudService<Branch, never>("/sucursales/");

export const userService = {
	...createCrudService<UserItem, UserPayload>("/usuarios/"),
	getAllSellers: sellerLookupService.getAllPages,
	getAllBranches: branchLookupService.getAllPages,
};