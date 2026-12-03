export interface MyOrderShipment {
	id_repartidor: number;
	id_direccion: number;
	numero_guia: string;
	observaciones: string | null;
	estado: string;
}

export interface MyOrder {
	id_pedido: number;
	id_factura: number;
	fecha_emision: string;
	fecha_completacion: string | null;
	importe_exonerado: string | number;
	importe_exento: string | number;
	importe_gravado: string | number;
	descuentos: string | number;
	subtotal: string | number;
	isv: string | number;
	monto_isv: string | number;
	total: string | number;
	entrega_domicilio: boolean;
	estado: string;
	envios: MyOrderShipment[];
}
