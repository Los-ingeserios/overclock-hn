import { api } from "../lib/api";
import type { AuthUser, LoginPayload, LoginResponse, RegisterPayload, RegisterResponse } from "../types/auth";

export const authService = {
	async login(payload: LoginPayload): Promise<LoginResponse> {
		const { data } = await api.post<LoginResponse>("/token/", payload);
		return data;
	},

	async register(payload: RegisterPayload): Promise<RegisterResponse> {
		const { data } = await api.post<RegisterResponse>("/registro/", payload);
		return data;
	},

	async verifyEmail(token: string): Promise<{ mensaje: string }> {
		const { data } = await api.post<{ mensaje: string }>("/verificar-correo/", { token });
		return data;
	},

	async resendVerification(email: string): Promise<{ mensaje: string }> {
		const { data } = await api.post<{ mensaje: string }>("/reenviar-verificacion/", { email });
		return data;
	},

	async me(): Promise<AuthUser> {
		const { data } = await api.get<AuthUser>("/me/");
		return data;
	},
};
