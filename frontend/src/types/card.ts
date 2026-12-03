export type TipoTarjeta = "Credito" | "Debito";

export interface Card {
	id_tarjeta: number;
	id_cliente: number | null;
	nombre_titular: string;
	numero_tarjeta: string;
	fecha_vencimiento: string;
	cvv?: string;
	tipo_tarjeta: TipoTarjeta;
}
