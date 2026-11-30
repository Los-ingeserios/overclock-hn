import type { InvoicePayload } from "../schemas/invoice.schema";

export type { InvoicePayload };

export interface Invoice extends InvoicePayload {
	id_factura: number;
}

export interface ComprobanteOption {
	id_comprobante_fiscal: number;
	correlativo_minimo: string;
	correlativo_maximo: string;
	fecha_limite: string;
}

export interface SucursalOption {
	id_sucursal: number;
	rtn?: string;
	correo?: string;
}

export interface VendedorOption {
	id_vendedor: number;
	codigo_vendedor?: string;
	id_usuario?: number;
}

export interface ClienteOption {
	id_cliente: number;
	primer_nombre?: string;
	primer_apellido?: string;
	razon_social?: string;
	rtn_dni?: string;
}

export interface PromotionOption {
	id_promocion: number;
	porcentaje_descuento: number | string;
	fecha_inicio: string;
	fecha_vencimiento?: string | null;
	estado: boolean;
}

export interface PromotionProductOption {
	id_promocion_producto: number;
	id_promocion: number;
	id_producto: number;
}

export interface DetalleFacturaItem {
	id_detalle_factura?: number;
	id_factura: number;
	id_producto: number;
	id_promocion?: number | null;
	precio_venta: number;
	cantidad: number;
	subtotal: number;
	descuento: number;
	monto_descuento: number;
	subtotal_descuento: number;
}

export interface ProductoOption {
	id_producto: number;
	codigo_sku: string;
	modelo: string;
	precio_venta?: number | string;
}

export interface LineItemForm {
	id_producto: number;
	modelo: string;
	codigo_sku: string;
	cantidad: number;
	precio_venta: number;
	descuento: number;
	subtotal: number;
	id_promocion?: number | null;
	porcentaje_promo?: number;
}