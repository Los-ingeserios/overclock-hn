import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";

import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/useAuthStore";
import { parseApiError } from "../lib/apiError";
import type { ApiErrorResponse } from "../types/api";

export function useLogin() {
	const navigate = useNavigate();
	const location = useLocation();
	const setSession = useAuthStore((state) => state.setSession);

	const [showPassword, setShowPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [needsVerification, setNeedsVerification] = useState(false);

	const from = (location.state as { from?: string } | null)?.from ?? "/";

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			username: "",
			password: "",
		},
	});

	const onSubmit = handleSubmit(async (values) => {
		setServerError(null);
		setNeedsVerification(false);

		try {
			const response = await authService.login(values);
			setSession(response.usuario, {
				access: response.access,
				refresh: response.refresh,
			});
			navigate(response.usuario.is_admin ? "/admin" : from, { replace: true });
		} catch (err) {
			if (isAxiosError<ApiErrorResponse>(err) && err.response?.data?.code === "EMAIL_NOT_VERIFIED") {
				setNeedsVerification(true);
			}
			setServerError(parseApiError(err, "No se pudo iniciar sesión. Intenta nuevamente."));
		}
	});

	return {
		register,
		errors,
		isSubmitting,
		showPassword,
		togglePassword: () => setShowPassword((prev) => !prev),
		serverError,
		needsVerification,
		onSubmit,
	};
}
