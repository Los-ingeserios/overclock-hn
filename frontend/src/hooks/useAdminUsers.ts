import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userService } from "../services/userService";
import type { UserItem, UserPayload } from "../types/user";
import type { Seller } from "../types/seller";
import type { Branch } from "../types/branch";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { userSchema, type UserFormInput } from "../schemas/user.schema";
import { parseApiError } from "../lib/apiError";
import { useAuthStore } from "../store/useAuthStore";

const USER_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los usuarios del sistema.",
	createSuccess: "Usuario creado correctamente.",
	createError: "No se pudo crear el usuario. Verifica que el nombre de usuario y correo sean únicos.",
	updateSuccess: (id) => `Usuario #${id} actualizado correctamente.`,
	updateError: "No se pudo actualizar la información del usuario.",
	deleteConfirm: (id) => `¿Seguro que deseas eliminar la cuenta de usuario #${id}?`,
	deleteSuccess: (id) => `Usuario #${id} eliminado correctamente.`,
	deleteError: "No se pudo eliminar el usuario. Verifica que no tenga registros o ventas vinculadas.",
};

export function useAdminUsers() {
	const [sellers, setSellers] = useState<Seller[]>([]);
	const [branches, setBranches] = useState<Branch[]>([]);
	const [loadingLookups, setLoadingLookups] = useState(true);

	const currentUserId = useAuthStore((state) => state.user?.id ?? null);

	const sellerMap = useMemo(() => {
		const map = new Map<number, Seller>();
		for (const s of sellers) map.set(s.id_vendedor, s);
		return map;
	}, [sellers]);

	const branchMap = useMemo(() => {
		const map = new Map<number, Branch>();
		for (const b of branches) map.set(b.id_sucursal, b);
		return map;
	}, [branches]);

	const getSellerLabel = useCallback(
		(id?: number | null) => {
			if (!id) return "Sin ficha de vendedor";
			const s = sellerMap.get(id);
			return s ? `${s.primer_nombre} ${s.primer_apellido} (DNI: ${s.dni})` : `Vendedor #${id}`;
		},
		[sellerMap],
	);

	const getBranchLabel = useCallback(
		(id?: number | null) => {
			if (!id) return "Sin sucursal asignada";
			const b = branchMap.get(id);
			return b ? `Sucursal #${b.id_sucursal} (RTN: ${b.rtn})` : `Sucursal #${id}`;
		},
		[branchMap],
	);

	const filterUser = useCallback(
		(item: UserItem, q: string) =>
			item.username.toLowerCase().includes(q) ||
			item.email.toLowerCase().includes(q) ||
			(item.rol_admin && item.rol_admin.toLowerCase().includes(q)) ||
			String(item.id).includes(q),
		[],
	);

	const crud = useCrudResource<UserItem, UserPayload>({
		service: userService,
		filterItem: filterUser,
		messages: USER_MESSAGES,
	});

	const { setError, setEditingId, clearMessages } = crud;

	useEffect(() => {
		let active = true;

		async function loadLookups() {
			try {
				const [sellerList, branchList] = await Promise.all([
					userService.getAllSellers(),
					userService.getAllBranches(),
				]);
				if (!active) return;
				if (sellerList) setSellers(sellerList);
				if (branchList) setBranches(branchList);
			} catch (err) {
				if (active) setError(parseApiError(err, "No se pudieron cargar los vendedores o sucursales."));
			} finally {
				if (active) setLoadingLookups(false);
			}
		}

		void loadLookups();

		return () => {
			active = false;
		};
	}, [setError]);

	const {
		register,
		control,
		handleSubmit,
		reset,
		setError: setFieldError,
		formState: { errors: fieldErrors, isSubmitting },
	} = useForm<UserFormInput, unknown, UserPayload>({
		resolver: zodResolver(userSchema),
		defaultValues: {
			username: "",
			email: "",
			password: "",
			url_img: "",
			is_admin: false,
			rol_admin: null,
			is_active: true,
			vendedor: null,
			sucursal: null,
		},
	});

	const isAdminWatch = useWatch({ control, name: "is_admin" });

	const resetForm = useCallback(() => {
		setEditingId(null);
		reset({
			username: "",
			email: "",
			password: "",
			url_img: "",
			is_admin: false,
			rol_admin: null,
			is_active: true,
			vendedor: null,
			sucursal: null,
		});
	}, [setEditingId, reset]);

	const handleEdit = useCallback(
		(item: UserItem) => {
			clearMessages();
			setEditingId(item.id);
			reset({
				username: item.username,
				email: item.email,
				password: "",
				url_img: item.url_img ?? "",
				is_admin: item.is_admin,
				rol_admin: item.rol_admin ?? null,
				is_active: item.is_active,
				vendedor: item.vendedor ? String(item.vendedor) : null,
				sucursal: item.sucursal ? String(item.sucursal) : null,
			});
		},
		[clearMessages, setEditingId, reset],
	);

	const onSubmit = handleSubmit(async (payload) => {
		if (crud.editingId === null && (!payload.password || payload.password.trim().length < 8)) {
			setFieldError("password", {
				type: "manual",
				message: "La contraseña es requerida al crear un nuevo usuario (mínimo 8 caracteres).",
			});
			return;
		}

		if (payload.is_admin && !payload.rol_admin) {
			setFieldError("rol_admin", {
				type: "manual",
				message: "Debes seleccionar un rol administrativo.",
			});
			return;
		}

		const cleanPayload: UserPayload = payload.is_admin
			? { ...payload }
			: {
					...payload,
					rol_admin: null,
					sucursal: null,
					vendedor: null,
				};

		if (crud.editingId !== null && (!cleanPayload.password || cleanPayload.password.trim() === "")) {
			delete cleanPayload.password;
		}

		const saved = await crud.saveItem(cleanPayload);
		if (saved) resetForm();
	});

	const handleDelete = (id: number) => crud.deleteItem(id, resetForm);

	return {
		register,
		fieldErrors,
		isSubmitting,
		currentUserId,
		onSubmit,
		isAdminWatch,
		filtered: crud.filtered,
		totalCount: crud.totalCount,
		search: crud.search,
		setSearch: crud.setSearch,
		editingId: crud.editingId,
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		deletingId: crud.deletingId,
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages,
		resetForm,
		handleEdit,
		handleDelete,
		recargar: crud.recargar,
		sellers,
		branches,
		loadingLookups,
		getSellerLabel,
		getBranchLabel,
	};
}
