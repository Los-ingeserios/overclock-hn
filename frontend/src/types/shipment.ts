import type { ShipmentFormInput, ShipmentPayload, EstadoEnvio } from "../schemas/shipment.schema";
export type { ShipmentFormInput, ShipmentPayload, EstadoEnvio };

export interface Shipment extends ShipmentPayload {
    id_envio: number;
}

export interface OrderOption {
	id_pedido: number;
	cliente_nombre?: string;
	total?: string | number;
	entrega_domicilio: boolean;
	estado?: string;
}

export interface DriverOption {
	id_repartidor: number;
	id_empresa?: number;
	dni?: string;
	primer_nombre?: string;
	segundo_nombre?: string | null;
	primer_apellido?: string;
	segundo_apellido?: string | null;
	nombre_completo?: string;
	empresa_nombre?: string;
	telefono?: string;
	estado: boolean;
}

export interface AddressOption {
	id_direccion: number;
	id_ciudad?: number;
	calle?: string;
	referencias?: string | null;
	direccion_completa?: string;
}

