import type { AuthUser } from "./auth";
import type { Client } from "./client";
import type { MyAddressPayload, MyProfilePayload } from "../schemas/account.schema";

export type { MyProfilePayload, MyAddressPayload };

export type ClientProfile = Omit<Client, "estado">;

export interface MyProfileResponse {
	mensaje?: string;
	perfil: ClientProfile | null;
	usuario: AuthUser;
}

export interface MyAddress {
	id_direccion_cliente: number;
	id_direccion: number;
	id_ciudad: number;
	ciudad_nombre: string | null;
	departamento_nombre: string | null;
	pais_nombre: string | null;
	calle: string;
	referencias: string | null;
	predeterminada: boolean;
}
