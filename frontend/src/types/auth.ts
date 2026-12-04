export type AdminRole = "EMPL" | "GEN" | "SUP";

export interface AuthUser {
	id: number;
	username: string;
	email: string | null;
	date_joined: string;
	url_img?: string | null;
	is_admin: boolean;
	rol_admin: AdminRole | null;
	is_active: boolean;
	id_cliente: number | null;
	id_vendedor: number | null;
	id_sucursal: number | null;
}

export interface AuthTokens {
	access: string;
	refresh: string;
}

export interface LoginPayload {
	username: string;
	password: string;
}

export interface LoginResponse extends AuthTokens {
	usuario: AuthUser;
}

export interface RegisterPayload {
	username: string;
	email: string;
	password: string;
}

export interface RegisterResponse {
	mensaje: string;
	email: string;
	requiere_verificacion: boolean;
}
