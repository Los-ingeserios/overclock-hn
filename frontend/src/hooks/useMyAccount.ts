import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
	myAddressSchema,
	myCardSchema,
	myProfileSchema,
	type MyAddressFormInput,
	type MyAddressPayload,
	type MyCardFormInput,
	type MyCardPayload,
	type MyProfileFormInput,
	type MyProfilePayload,
} from "../schemas/account.schema";
import { accountService } from "../services/accountService";
import { cardService } from "../services/cardService";
import { invoiceService } from "../services/invoiceService";
import { myOrdersService } from "../services/myOrdersService";
import { useAuthStore } from "../store/useAuthStore";
import { confirmDialog } from "../store/useConfirmStore";
import { toast } from "../store/useToastStore";
import { parseApiError } from "../lib/apiError";
import type { ClientProfile, MyAddress } from "../types/account";
import type { CityOption } from "../types/address";
import type { Card } from "../types/card";
import type { NewCardPayload } from "../types/checkout";
import type { Invoice } from "../types/invoice";
import type { MyOrder } from "../types/myOrder";

export type AccountTab = "perfil" | "direcciones" | "tarjetas" | "pedidos" | "facturas";

const EMPTY_ADDRESS_FORM: MyAddressFormInput = {
	id_ciudad: "",
	calle: "",
	referencias: "",
	predeterminada: false,
};

const getDefaultCardValues = (perfil: ClientProfile | null): MyCardFormInput => ({
	nombre_titular: perfil ? `${perfil.primer_nombre} ${perfil.primer_apellido}`.toUpperCase() : "",
	numero_tarjeta: "",
	fecha_vencimiento: "",
	cvv: "",
	tipo_tarjeta: "Credito",
});

export function useMyAccount() {
	const { user, updateUser } = useAuthStore();

	const [activeTab, setActiveTab] = useState<AccountTab>("perfil");
	const [profile, setProfile] = useState<ClientProfile | null>(null);
	const [addresses, setAddresses] = useState<MyAddress[]>([]);
	const [cards, setCards] = useState<Card[]>([]);
	const [orders, setOrders] = useState<MyOrder[]>([]);
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [cities, setCities] = useState<CityOption[]>([]);
	const [loading, setLoading] = useState(true);

	const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
	const [loadingInvoiceId, setLoadingInvoiceId] = useState<number | null>(null);

	const [isEditingAvatar, setIsEditingAvatar] = useState(false);
	const [avatarUrlInput, setAvatarUrlInput] = useState(user?.url_img ?? "");
	const [isSavingAvatar, setIsSavingAvatar] = useState(false);

	const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
	const [deletingAddressId, setDeletingAddressId] = useState<number | null>(null);
	const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);

	const [editingCardId, setEditingCardId] = useState<number | null>(null);
	const [editingCardLast4, setEditingCardLast4] = useState<string>("");
	const [deletingCardId, setDeletingCardId] = useState<number | null>(null);

	const setError = useCallback((msg: string | null) => {
		if (msg) toast.error(msg);
	}, []);

	const setSuccessMsg = useCallback((msg: string | null) => {
		if (msg) toast.success(msg);
	}, []);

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

	const cardForm = useForm<MyCardFormInput, unknown, MyCardPayload>({
		resolver: zodResolver(myCardSchema),
		defaultValues: getDefaultCardValues(null),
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
			setAvatarUrlInput(profileRes.usuario.url_img ?? "");
			syncProfileToForm(profileRes.perfil, profileRes.usuario.email ?? "");
			setAddresses(addressList);
			setCities(cityList);

			if (profileRes.perfil && !profileRes.usuario.is_admin) {
				const [cardList, orderList, invoiceList] = await Promise.all([
					cardService.getMyCards().catch(() => []),
					myOrdersService.getMyOrders().catch(() => []),
					invoiceService.getMyInvoices().catch(() => []),
				]);
				setCards(cardList);
				setOrders(orderList);
				setInvoices(invoiceList);
				cardForm.reset(getDefaultCardValues(profileRes.perfil));
			} else {
				setCards([]);
				setOrders([]);
				setInvoices([]);
			}
		} catch (err) {
			setError(parseApiError(err, "No se pudo cargar la información de tu cuenta."));
		} finally {
			setLoading(false);
		}
	}, [updateUser, syncProfileToForm, setError, cardForm]);

	useEffect(() => {
		let active = true;

		Promise.all([accountService.getProfile(), accountService.getAddresses(), accountService.getAllCities()])
			.then(async ([profileRes, addressList, cityList]) => {
				if (!active) return;

				setProfile(profileRes.perfil);
				updateUser(profileRes.usuario);
				setAvatarUrlInput(profileRes.usuario.url_img ?? "");
				syncProfileToForm(profileRes.perfil, profileRes.usuario.email ?? "");
				setAddresses(addressList);
				setCities(cityList);

				if (profileRes.perfil && !profileRes.usuario.is_admin) {
					const [cardList, orderList, invoiceList] = await Promise.all([
						cardService.getMyCards().catch(() => []),
						myOrdersService.getMyOrders().catch(() => []),
						invoiceService.getMyInvoices().catch(() => []),
					]);
					if (!active) return;

					setCards(cardList);
					setOrders(orderList);
					setInvoices(invoiceList);
					cardForm.reset(getDefaultCardValues(profileRes.perfil));
				} else {
					setCards([]);
					setOrders([]);
					setInvoices([]);
				}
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
	}, [updateUser, syncProfileToForm, setError, cardForm]);

	// --- Foto de perfil (url_img) ---
	const onSaveAvatar = async (e: React.FormEvent) => {
		e.preventDefault();
		const clean = avatarUrlInput.trim();

		if (clean && !/^https?:\/\//i.test(clean)) {
			setError("La URL de la imagen debe comenzar con http:// o https://");
			return;
		}

		setIsSavingAvatar(true);
		try {
			const updated = await accountService.updateAvatar(clean || null);
			updateUser(updated);
			setAvatarUrlInput(updated.url_img ?? "");
			setIsEditingAvatar(false);
			setSuccessMsg(clean ? "Foto de perfil actualizada." : "Foto de perfil eliminada.");
		} catch (err) {
			setError(parseApiError(err, "No se pudo actualizar tu foto de perfil."));
		} finally {
			setIsSavingAvatar(false);
		}
	};

	const onClearAvatar = async () => {
		setIsSavingAvatar(true);
		try {
			const updated = await accountService.updateAvatar(null);
			updateUser(updated);
			setAvatarUrlInput("");
			setIsEditingAvatar(false);
			setSuccessMsg("Foto de perfil eliminada.");
		} catch (err) {
			setError(parseApiError(err, "No se pudo eliminar tu foto de perfil."));
		} finally {
			setIsSavingAvatar(false);
		}
	};

	// --- Abrir factura SAR desde Pedidos o Mis Facturas ---
	const handleOpenInvoiceById = async (idFactura: number) => {
		const cached = invoices.find((inv) => inv.id_factura === idFactura);
		if (cached) {
			setSelectedInvoice(cached);
			return;
		}

		setLoadingInvoiceId(idFactura);
		try {
			const inv = await invoiceService.getById(idFactura);
			setSelectedInvoice(inv);
		} catch (err) {
			setError(parseApiError(err, "No se pudo cargar el detalle de la factura SAR."));
		} finally {
			setLoadingInvoiceId(null);
		}
	};

	// --- Perfil cliente ---
	const onSaveProfile = profileForm.handleSubmit(async (payload) => {
		try {
			const res = profile
				? await accountService.updateProfile(payload)
				: await accountService.createProfile(payload);

			setProfile(res.perfil);
			updateUser(res.usuario);
			syncProfileToForm(res.perfil, res.usuario.email ?? "");
			if (editingCardId === null) {
				cardForm.reset(getDefaultCardValues(res.perfil));
			}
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

	// --- Direcciones ---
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

	// --- Tarjetas ---
	const resetCardForm = useCallback(() => {
		setEditingCardId(null);
		setEditingCardLast4("");
		cardForm.reset(getDefaultCardValues(profile));
	}, [cardForm, profile]);

	const handleEditCard = (card: Card) => {
		const digits = (card.numero_tarjeta || "").replace(/\D/g, "");
		setEditingCardId(card.id_tarjeta);
		setEditingCardLast4(digits.slice(-4));
		cardForm.reset({
			nombre_titular: card.nombre_titular,
			numero_tarjeta: "",
			fecha_vencimiento: card.fecha_vencimiento,
			cvv: "",
			tipo_tarjeta: card.tipo_tarjeta,
		});
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const onSaveCard = cardForm.handleSubmit(async (data) => {
		if (editingCardId === null) {
			if (!data.numero_tarjeta) {
				cardForm.setError("numero_tarjeta", {
					type: "manual",
					message: "El número de tarjeta es obligatorio (13 a 19 dígitos).",
				});
				return;
			}
			if (!data.cvv) {
				cardForm.setError("cvv", {
					type: "manual",
					message: "El código de seguridad (CVV) es obligatorio.",
				});
				return;
			}
		}

		try {
			if (editingCardId !== null) {
				const patchPayload: Partial<NewCardPayload> = {
					nombre_titular: data.nombre_titular.toUpperCase(),
					fecha_vencimiento: data.fecha_vencimiento,
					tipo_tarjeta: data.tipo_tarjeta,
				};
				if (data.numero_tarjeta) patchPayload.numero_tarjeta = data.numero_tarjeta;
				if (data.cvv) patchPayload.cvv = data.cvv;

				await cardService.updateCard(editingCardId, patchPayload);
				setSuccessMsg(`Tarjeta #${editingCardId} actualizada correctamente.`);
			} else {
				await cardService.createCard({
					nombre_titular: data.nombre_titular.toUpperCase(),
					numero_tarjeta: data.numero_tarjeta,
					fecha_vencimiento: data.fecha_vencimiento,
					cvv: data.cvv,
					tipo_tarjeta: data.tipo_tarjeta,
				});
				setSuccessMsg("Tarjeta registrada correctamente.");
			}

			const updatedCards = await cardService.getMyCards();
			setCards(updatedCards);
			resetCardForm();
		} catch (err) {
			setError(parseApiError(err, "No se pudo guardar la tarjeta."));
		}
	});

	const handleDeleteCard = async (id: number) => {
		const confirmed = await confirmDialog({
			title: "Eliminar tarjeta",
			message:
				"¿Seguro que deseas eliminar esta tarjeta? Si ya fue utilizada en un pago anterior no podrá eliminarse por integridad fiscal.",
			confirmText: "Sí, eliminar",
			cancelText: "Cancelar",
			variant: "danger",
		});
		if (!confirmed) return;

		setDeletingCardId(id);

		try {
			await cardService.deleteCard(id);
			if (editingCardId === id) resetCardForm();
			const updatedCards = await cardService.getMyCards();
			setCards(updatedCards);
			setSuccessMsg("Tarjeta eliminada correctamente.");
		} catch (err) {
			setError(
				parseApiError(
					err,
					"No se pudo eliminar esta tarjeta. Es posible que esté asociada a un pago registrado.",
				),
			);
		} finally {
			setDeletingCardId(null);
		}
	};

	return {
		user,
		activeTab,
		setActiveTab,
		profile,
		addresses,
		cards,
		orders,
		invoices,
		cities,
		loading,
		recargar: loadAll,
		// Foto de perfil
		isEditingAvatar,
		setIsEditingAvatar,
		avatarUrlInput,
		setAvatarUrlInput,
		isSavingAvatar,
		onSaveAvatar,
		onClearAvatar,
		// Modal factura SAR
		selectedInvoice,
		setSelectedInvoice,
		loadingInvoiceId,
		handleOpenInvoiceById,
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
		// Formulario de tarjetas
		cardRegister: cardForm.register,
		cardErrors: cardForm.formState.errors,
		isSavingCard: cardForm.formState.isSubmitting,
		editingCardId,
		editingCardLast4,
		deletingCardId,
		resetCardForm,
		handleEditCard,
		onSaveCard,
		handleDeleteCard,
	};
}
