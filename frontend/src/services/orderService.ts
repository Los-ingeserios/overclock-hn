import { createCrudService } from "./createCrudService";
import type {
	Order,
	OrderPayload,
	InvoiceOption,
	ProductOptionRef,
} from "../types/order";

const invoicesLookupService = createCrudService<InvoiceOption, never>("/facturas/");
const productsLookupService = createCrudService<ProductOptionRef, never>("/productos-admin/");

export const orderService = {
	...createCrudService<Order, OrderPayload>("/pedidos/"),

	getInvoicesOptions: invoicesLookupService.getAllPages,
	getProductsOptions: productsLookupService.getAllPages,
};
