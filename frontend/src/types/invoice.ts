import type { PaginatedResponse } from "./api";

export interface InvoiceComprobanteInfo {
	id_comprobante_fiscal: number;
	correlativo_minimo: string;
	correlativo_maximo: string;
	fecha_limite: string;
}

export interface InvoiceBranchInfo {
	id_sucursal: number;
	rtn: string | null;
	telefono: string | null;
	correo: string | null;
	direccion: string | null;
}

export interface InvoiceSellerInfo {
	id_vendedor: number;
	nombre_completo: string;
	correo: string | null;
}

export interface InvoiceClientInfo {
	id_cliente: number;
	nombre_completo: string;
	razon_social: string | null;
	dni: string | null;
	rtn: string | null;
	telefono: string | null;
	correo: string | null;
}

export interface InvoiceDetail {
	id_detalle_factura?: number;
	id_producto: number | null;
	producto_sku: string | null;
	producto_modelo: string | null;
	id_promocion: number | null;
	promocion_nombre: string | null;
	precio_venta: string | number;
	cantidad: number;
	subtotal: string | number;
	descuento: string | number;
	monto_descuento: string | number;
	subtotal_descuento: string | number;
}

export interface Invoice {
	id_factura: number;
	id_comprobante_fiscal: number | null;
	comprobante_fiscal_info: InvoiceComprobanteInfo | null;
	cai: string;
	id_sucursal: number | null;
	sucursal_info: InvoiceBranchInfo | null;
	id_vendedor: number | null;
	vendedor_info: InvoiceSellerInfo | null;
	id_cliente: number | null;
	cliente_info: InvoiceClientInfo | null;
	numero_factura: string;
	fecha_emision: string;
	importe_exonerado: string | number;
	importe_exento: string | number;
	importe_gravado: string | number;
	descuentos: string | number;
	subtotal: string | number;
	isv: string | number;
	monto_isv: string | number;
	total: string | number;
	detalles_facturas: InvoiceDetail[];
	estado_factura?: "Emitida" | "Anulada" | string;
}

export type PaginatedInvoices = PaginatedResponse<Invoice>;
