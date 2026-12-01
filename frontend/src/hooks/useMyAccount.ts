import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
	myAddressSchema,
	myProfileSchema,
	type MyAddressFormInput,
	type MyAddressPayload,
	type MyProfileFormInput,
	type MyProfilePayload,
} from "../schemas/account.schema";
import { accountService } from "../services/accountService";
import { useAuthStore } from "../store/useAuthStore";
import { confirmDialog } from "../store/useConfirmStore";
import { toast } from "../store/useToastStore";
import { parseApiError } from "../lib/apiError";
import type { ClientProfile, MyAddress } from "../types/account";
import type { CityOption } from "../types/address";

export type AccountTab = "perfil" | "direcciones" | "pedidos";

const EMPTY_ADDRESS_FORM: MyAddressFormInput = {
	id_ciudad: "",
	calle: "",
	referencias: "",
	predeterminada: false,
};

export function useMyAccount() {
	const { user, updateUser } = useAuthStore();

	const [activeTab, setActiveTab] = useState<AccountTab>("perfil");
	const [profile, setProfile] = useState<ClientProfile | null>(null);
	const [addresses, setAddresses] = useState<MyAddress[]>([]);
	const [cities, setCities] = useState<CityOption[]>([]);
	const [loading, setLoading] = useState(true);

	const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
	const [deletingAddressId, setDeletingAddressId] = useState<number | null>(null);
	const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);

	const setError = useCallback((msg: string | null) => {
		if (msg) toast.error(msg);
	}, []);

	const setSuccessMsg = useCallback((msg: string | null) => {
		if (msg) toast.success(msg);
	}, []);

	const clearMessages = useCallback(() => {}, []);

	const profileForm = useForm<MyProfileFormInput, unknown, MyProfilePayload>({
		resolver: zodResolver(myProfileSchema),
		defaultValues: {
			dni: "",
			rtn: "",
			primer_nombre: "",
			segundo_nombre: "",
			primer_apellido: "",
			segundo_apellido: "",
			fecha_nacimiento: "",
			telefono: "",
			correo: user?.email ?? "",
			razon_social: "",
		},
	});

	const addressForm = useForm<MyAddressFormInput, unknown, MyAddressPayload>({
		resolver: zodResolver(myAddressSchema),
		defaultValues: EMPTY_ADDRESS_FORM,
	});

	const syncProfileToForm = useCallback(
		(perfil: ClientProfile | null, fallbackEmail: string) => {
			if (!perfil) {
				profileForm.reset({
					dni: "",
					rtn: "",
					primer_nombre: "",
					segundo_nombre: "",
					primer_apellido: "",
					segundo_apellido: "",
					fecha_nacimiento: "",
					telefono: "",
					correo: fallbackEmail,
					razon_social: "",
				});
				return;
			}

			profileForm.reset({
				dni: perfil.dni,
				rtn: perfil.rtn ?? "",
				primer_nombre: perfil.primer_nombre,
				segundo_nombre: perfil.segundo_nombre ?? "",
				primer_apellido: perfil.primer_apellido,
				segundo_apellido: perfil.segundo_apellido ?? "",
				fecha_nacimiento: perfil.fecha_nacimiento,
				telefono: perfil.telefono,
				correo: perfil.correo,
				razon_social: perfil.razon_social ?? "",
			});
		},
		[profileForm],
	);

	const loadAll = useCallback(async () => {
		setLoading(true);

		try {
			const [profileRes, addressList, cityList] = await Promise.all([
				accountService.getProfile(),
				accountService.getAddresses(),
				accountService.getAllCities(),
			]);

			setProfile(profileRes.perfil);
			updateUser(profileRes.usuario);
			syncProfileToForm(profileRes.perfil, profileRes.usuario.email ?? "");
			setAddresses(addressList);
			setCities(cityList);
		} catch (err) {
			setError(parseApiError(err, "No se pudo cargar la información de tu cuenta."));
		} finally {
			setLoading(false);
		}
	}, [updateUser, syncProfileToForm, setError]);

	useEffect(() => {
		let active = true;

		Promise.resolve()
			.then(() => {
				if (!active) return null;
				setLoading(true);
				return Promise.all([
					accountService.getProfile(),
					accountService.getAddresses(),
					accountService.getAllCities(),
				]);
			})
			.then((res) => {
				if (!active || !res) return;
				const [profileRes, addressList, cityList] = res;
				setProfile(profileRes.perfil);
				updateUser(profileRes.usuario);
				syncProfileToForm(profileRes.perfil, profileRes.usuario.email ?? "");
				setAddresses(addressList);
				setCities(cityList);
			})
			.catch((err) => {
				if (!active) return;
				setError(parseApiError(err, "No se pudo cargar la información de tu cuenta."));
			})
			.finally(() => {
				if (active) setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [updateUser, syncProfileToForm, setError]);

	const onSaveProfile = profileForm.handleSubmit(async (payload) => {
		try {
			const res = profile
				? await accountService.updateProfile(payload)
				: await accountService.createProfile(payload);

			setProfile(res.perfil);
			updateUser(res.usuario);
			syncProfileToForm(res.perfil, res.usuario.email ?? "");
			setSuccessMsg(res.mensaje ?? "Perfil guardado correctamente.");
		} catch (err) {
			setError(
				parseApiError(
					err,
					"No se pudo guardar tu perfil. Verifica que el DNI, RTN, teléfono o correo no estén ya registrados.",
				),
			);
		}
	});

	const resetAddressForm = useCallback(() => {
		setEditingAddressId(null);
		addressForm.reset(EMPTY_ADDRESS_FORM);
	}, [addressForm]);

	const handleEditAddress = (item: MyAddress) => {
		setEditingAddressId(item.id_direccion_cliente);
		addressForm.reset({
			id_ciudad: String(item.id_ciudad),
			calle: item.calle,
			referencias: item.referencias ?? "",
			predeterminada: item.predeterminada,
		});
	};

	const onSaveAddress = addressForm.handleSubmit(async (payload) => {
		try {
			if (editingAddressId !== null) {
				await accountService.updateAddress(editingAddressId, payload);
				setSuccessMsg("Dirección actualizada correctamente.");
			} else {
				await accountService.createAddress(payload);
				setSuccessMsg("Dirección agregada correctamente.");
			}

			const updatedList = await accountService.getAddresses();
			setAddresses(updatedList);
			resetAddressForm();
		} catch (err) {
			setError(parseApiError(err, "No se pudo guardar la dirección."));
		}
	});

	const handleSetDefaultAddress = async (id: number) => {
		setSettingDefaultId(id);

		try {
			await accountService.updateAddress(id, { predeterminada: true });
			const updatedList = await accountService.getAddresses();
			setAddresses(updatedList);
			setSuccessMsg("Dirección principal actualizada.");
		} catch (err) {
			setError(parseApiError(err, "No se pudo actualizar la dirección principal."));
		} finally {
			setSettingDefaultId(null);
		}
	};

	const handleDeleteAddress = async (id: number) => {
		const confirmed = await confirmDialog({
			title: "Eliminar dirección",
			message: "¿Seguro que deseas eliminar esta dirección de envío?",
			confirmText: "Sí, eliminar",
			cancelText: "Cancelar",
			variant: "danger",
		});
		if (!confirmed) return;

		setDeletingAddressId(id);

		try {
			await accountService.deleteAddress(id);
			if (editingAddressId === id) resetAddressForm();
			const updatedList = await accountService.getAddresses();
			setAddresses(updatedList);
			setSuccessMsg("Dirección eliminada correctamente.");
		} catch (err) {
			setError(parseApiError(err, "No se pudo eliminar la dirección."));
		} finally {
			setDeletingAddressId(null);
		}
	};

	return {
		user,
		activeTab,
		setActiveTab,
		profile,
		addresses,
		cities,
		loading,
		error: null as string | null,
		successMsg: null as string | null,
		clearMessages,
		recargar: loadAll,
		// Formulario de perfil
		profileRegister: profileForm.register,
		profileErrors: profileForm.formState.errors,
		isSavingProfile: profileForm.formState.isSubmitting,
		onSaveProfile,
		// Formulario de direcciones
		addressRegister: addressForm.register,
		addressErrors: addressForm.formState.errors,
		isSavingAddress: addressForm.formState.isSubmitting,
		editingAddressId,
		deletingAddressId,
		settingDefaultId,
		resetAddressForm,
		handleEditAddress,
		onSaveAddress,
		handleSetDefaultAddress,
		handleDeleteAddress,
	};
}
