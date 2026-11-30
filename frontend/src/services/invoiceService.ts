import { api } from "../lib/api";
import { createCrudService } from "./createCrudService";
import type {
	Invoice,
	InvoicePayload,
	ComprobanteOption,
	SucursalOption,
	VendedorOption,
	ClienteOption,
	DetalleFacturaItem,
	ProductoOption,
	PromotionOption,
	PromotionProductOption,
} from "../types/invoice";

const comprobanteLookup = createCrudService<ComprobanteOption, never>("/comprobantes-fiscales/");
const sucursalLookup = createCrudService<SucursalOption, never>("/sucursales/");
const vendedorLookup = createCrudService<VendedorOption, never>("/vendedores/");
const clienteLookup = createCrudService<ClienteOption, never>("/clientes/");
const detalleFacturaLookup = createCrudService<DetalleFacturaItem, DetalleFacturaItem>("/detalles-factura/");
const productoLookup = createCrudService<ProductoOption, never>("/productos-admin/");
const promocionesLookup = createCrudService<PromotionOption, never>("/promociones/");
const promocionesProductosLookup = createCrudService<PromotionProductOption, never>("/promociones-productos/");

export const invoiceService = {
	...createCrudService<Invoice, InvoicePayload>("/facturas/"),
	getAllComprobantes: comprobanteLookup.getAllPages,
	getAllSucursales: sucursalLookup.getAllPages,
	getAllVendedores: vendedorLookup.getAllPages,
	getAllClientes: clienteLookup.getAllPages,
	getAllDetalles: detalleFacturaLookup.getAllPages,
	getAllProductos: productoLookup.getAllPages,
	getAllPromociones: promocionesLookup.getAllPages,
	getAllPromocionesProductos: promocionesProductosLookup.getAllPages,
	createDetalle: async (payload: DetalleFacturaItem) => {
		const { data } = await api.post<DetalleFacturaItem>("/detalles-factura/", payload);
		return data;
	},
};