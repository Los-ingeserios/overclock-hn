import type { UserPayload } from "../schemas/user.schema";

export type { UserPayload };

export type AdminRoleType = "EMPL" | "SUP" | "GEN";

export interface UserItem {
	id: number;
	username: string;
	email: string;
	date_joined: string;
	url_img?: string | null;
	is_admin: boolean;
	rol_admin?: AdminRoleType | null;
	is_active: boolean;
	vendedor?: number | null;
	sucursal?: number | null;
}