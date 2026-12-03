export type EstadoPago = "Pendiente" | "Cancelado" | "Completado";

export interface CardPaymentDetail {
	id_detalles_pagos_tarjetas?: number;
	id_pago?: number;
	id_tarjeta: number;
	codigo_autorizacion: string;
}

export interface Payment {
	id_pago: number;
	id_factura: number;
	id_metodo_pago: number;
	codigo_pago: string;
	fecha_emision: string;
	monto_pagado: number | string;
	estado: EstadoPago;
	detalles_pagos_tarjetas?: CardPaymentDetail[];
}

export interface PaymentMethodOptionRef {
	id_metodo_pago: number;
	nombre?: string;
	descripcion?: string;
	condicion_pago?: string;
	numero_referencia?: string;
	pago_con_tarjeta?: boolean;
}
