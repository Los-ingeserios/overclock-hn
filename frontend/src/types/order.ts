import type { OrderFormInput, OrderPayload, EstadoPedido } from "../schemas/order.schema";

export type { OrderFormInput, OrderPayload, EstadoPedido };


export interface Order {
	id_pedido: number;
	id_factura: number;
	fecha_emision?: string;
	fecha_completacion?: string | null;
	importe_exonerado?: number | string;
	importe_exento?: number | string;
	importe_gravado?: number | string;
	descuentos?: number | string;
	subtotal?: number | string;
	isv?: number | string;
	monto_isv?: number | string;
	total?: number | string;
	entrega_domicilio: boolean;
	estado: EstadoPedido;
}

export interface InvoiceOption {
	id_factura: number;
	numero_factura?: string;
	cai?: string;
	cliente_nombre?: string;
	fecha_emision?: string;
	importe_exonerado?: number | string;
	importe_exento?: number | string;
	importe_gravado?: number | string;
	descuentos?: number | string;
	subtotal?: number | string;
	isv?: number | string;
	monto_isv?: number | string;
	total?: number | string;
	estado?: string;
	detalles_facturas?: InvoiceDetail[];
}

export interface InvoiceDetail {
	id_detalle_factura?: number;
	id_factura?: number;
	id_producto: number;
	id_promocion?: number | null;
	precio_venta: number | string;
	cantidad: number;
	subtotal: number | string;
	descuento?: number | string;
	monto_descuento?: number | string;
	subtotal_descuento?: number | string;
}

export interface InvoiceItemDisplay {
	id_detalle_factura?: number;
	id_producto: number;
	producto_nombre: string;
	cantidad: number;
	precio_unitario: number;
	monto_descuento: number;
	subtotal_final: number;
}

export interface ProductOptionRef {
	id_producto: number;
	codigo_sku?: string;
	modelo?: string;
	precio_venta?: number | string;
	precio?: number | string;
}

export interface OrderDetailItem {
	id_detalles_pedido?: number;
	id_pedido?: number;
	id_producto: number;
	producto_nombre?: string;
	id_promocion?: number | null;
	promocion_nombre?: string | null;
	cantidad: number;
	precio_unitario: number | string;
	subtotal_linea: number | string;
}
