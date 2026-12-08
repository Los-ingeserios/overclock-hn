import { createCrudService } from "./createCrudService";
import type { Seller, SellerPayload } from "../types/seller";

export const sellerService = createCrudService<Seller, SellerPayload>("/vendedores/");