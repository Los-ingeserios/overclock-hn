import { createCrudService } from "./createCrudService";
import type {
	Order,
	OrderPayload,
	InvoiceOption,
	InvoiceDetail,
	ProductOptionRef,
} from "../types/order";

const invoicesLookupService = createCrudService<InvoiceOption, never>("/facturas/");
const invoiceDetailsLookupService = createCrudService<InvoiceDetail, never>("/detalles-factura/");
const productsLookupService = createCrudService<ProductOptionRef, never>("/productos-admin/");

export const orderService = {
	...createCrudService<Order, OrderPayload>("/pedidos/"),

	getInvoicesOptions: invoicesLookupService.getAllPages,
	getInvoiceDetailsOptions: invoiceDetailsLookupService.getAllPages,
	getProductsOptions: productsLookupService.getAllPages,
};
