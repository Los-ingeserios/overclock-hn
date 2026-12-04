import { api } from "../lib/api";
import { createCrudService } from "./createCrudService";
import type { CityOption } from "../types/address";
import type { MyAddress, MyAddressPayload, MyProfilePayload, MyProfileResponse } from "../types/account";
import type { AuthUser } from "../types/auth";

const cityLookupService = createCrudService<CityOption, never>("/ciudades/");

export const accountService = {
	async getProfile(): Promise<MyProfileResponse> {
		const { data } = await api.get<MyProfileResponse>("/mi-perfil-cliente/");
		return data;
	},

	async createProfile(payload: MyProfilePayload): Promise<MyProfileResponse> {
		const { data } = await api.post<MyProfileResponse>("/mi-perfil-cliente/", payload);
		return data;
	},

	async updateProfile(payload: Partial<MyProfilePayload>): Promise<MyProfileResponse> {
		const { data } = await api.patch<MyProfileResponse>("/mi-perfil-cliente/", payload);
		return data;
	},

	async getAddresses(): Promise<MyAddress[]> {
		const { data } = await api.get<MyAddress[]>("/mis-direcciones/");
		return data;
	},

	async createAddress(payload: MyAddressPayload): Promise<MyAddress> {
		const { data } = await api.post<MyAddress>("/mis-direcciones/", payload);
		return data;
	},

	async updateAddress(id: number, payload: Partial<MyAddressPayload>): Promise<MyAddress> {
		const { data } = await api.patch<MyAddress>(`/mis-direcciones/${id}/`, payload);
		return data;
	},

	async deleteAddress(id: number): Promise<void> {
		await api.delete(`/mis-direcciones/${id}/`);
	},

	async updateAvatar(url_img: string | null): Promise<AuthUser> {
		const { data } = await api.patch<AuthUser>("/me/", { url_img });
		return data;
	},

	getAllCities: cityLookupService.getAllPages,
};
