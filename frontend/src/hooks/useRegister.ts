import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { registerSchema, type RegisterFormValues } from "../schemas/auth.schema";
import { authService } from "../services/authService";
import { parseApiError } from "../lib/apiError";

export function useRegister() {
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
	const [resendMessage, setResendMessage] = useState<string | null>(null);
	const [isResending, setIsResending] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<RegisterFormValues>({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			username: "",
			email: "",
			password: "",
			confirm_password: "",
		},
	});

	const onSubmit = handleSubmit(async (values) => {
		setServerError(null);
		setResendMessage(null);

		try {
			const response = await authService.register({
				username: values.username,
				email: values.email,
				password: values.password,
			});
			setRegisteredEmail(response.email);
		} catch (err) {
			setServerError(
				parseApiError(
					err,
					"No se pudo crear la cuenta. Verifica que el usuario o correo no estén registrados.",
				),
			);
		}
	});

	const handleResend = async () => {
		if (!registeredEmail) return;
		setIsResending(true);
		setResendMessage(null);

		try {
			const res = await authService.resendVerification(registeredEmail);
			setResendMessage(res.mensaje);
		} catch (err) {
			setResendMessage(parseApiError(err, "No se pudo reenviar el correo. Intenta más tarde."));
		} finally {
			setIsResending(false);
		}
	};

	return {
		register,
		errors,
		isSubmitting,
		showPassword,
		togglePassword: () => setShowPassword((prev) => !prev),
		showConfirmPassword,
		toggleConfirmPassword: () => setShowConfirmPassword((prev) => !prev),
		serverError,
		registeredEmail,
		resendMessage,
		isResending,
		handleResend,
		onSubmit,
	};
}
