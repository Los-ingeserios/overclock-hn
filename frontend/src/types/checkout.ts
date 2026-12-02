
export interface CheckoutItemInput {
	id_producto: number;
	cantidad: number;
}

export interface CheckoutPayload {
	items: CheckoutItemInput[];
	entrega_domicilio: boolean;
	id_direccion_envio?: number | null;
	observaciones_envio?: string | null;
	id_metodo_pago: number;
	id_tarjeta?: number | null;
	id_sucursal?: number | null;
}

export interface MyAddress {
	id_direccion_cliente: number;
	id_direccion: number;
	id_ciudad?: number;
	ciudad_nombre?: string | null;
	departamento_nombre?: string | null;
	pais_nombre?: string | null;
	calle: string;
	referencias?: string | null;
	predeterminada: boolean;
}

export interface NewAddressPayload {
	id_ciudad: number;
	calle: string;
	referencias?: string;
	predeterminada?: boolean;
}

export interface NewCardPayload {
	nombre_titular: string;
	numero_tarjeta: string;
	fecha_vencimiento: string;
	cvv: string;
	tipo_tarjeta: "Credito" | "Debito";
}

export interface CheckoutResponseFactura {
	id_factura: number;
	id_cliente: number;
	id_sucursal: number | null;
	id_vendedor: number | null;
	numero_factura: string;
	cai: string;
	fecha_limite_emision: string | null;
	fecha_emision: string;
	importe_exonerado: string | number;
	importe_exento: string | number;
	importe_gravado: string | number;
	descuentos: string | number;
	subtotal: string | number;
	isv: string | number;
	monto_isv: string | number;
	total: string | number;
}

export interface CheckoutResponsePedido {
	id_pedido: number;
	id_factura: number;
	fecha_emision: string;
	fecha_completacion: string | null;
	subtotal: string | number;
	total: string | number;
	entrega_domicilio: boolean;
	estado: string;
}

export interface CheckoutResponsePago {
	id_pago: number;
	id_factura: number;
	id_metodo_pago: number;
	codigo_pago: string;
	fecha_emision: string;
	monto_pagado: string | number;
	estado: string;
}

export interface CheckoutResponseDetalleTarjeta {
	id_detalles_pagos_tarjetas: number;
	id_pago: number;
	id_tarjeta: number;
	codigo_autorizacion: string;
}

export interface CheckoutResponse {
	factura: CheckoutResponseFactura;
	detalles_factura: any[];
	pedido: CheckoutResponsePedido;
	detalles_pedido: any[];
	pago: CheckoutResponsePago;
	detalle_pago_tarjeta?: CheckoutResponseDetalleTarjeta | null;
	envio?: any | null;
}
