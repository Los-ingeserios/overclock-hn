import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { authService } from "../services/authService";
import { parseApiError } from "../lib/apiError";

type VerifyStatus = "idle" | "verifying" | "success" | "error";

export function useVerifyEmail() {
	const [searchParams] = useSearchParams();
	const token = searchParams.get("token")?.trim() ?? "";

	const [status, setStatus] = useState<VerifyStatus>(token ? "verifying" : "idle");
	const [message, setMessage] = useState<string>(
		token
			? "Verificando tu enlace de confirmación..."
			: "Ingresa el correo con el que te registraste para recibir un nuevo enlace de confirmación.",
	);
	const [resendEmail, setResendEmail] = useState("");
	const [isResending, setIsResending] = useState(false);
	const [resendFeedback, setResendFeedback] = useState<{
		type: "success" | "error";
		text: string;
	} | null>(null);

	useEffect(() => {
		if (!token) return;
		let active = true;

		Promise.resolve()
			.then(() => {
				if (!active) return null;
				setStatus("verifying");
				return authService.verifyEmail(token);
			})
			.then((res) => {
				if (!active || !res) return;
				setStatus("success");
				setMessage(res.mensaje);
			})
			.catch((err) => {
				if (!active) return;
				setStatus("error");
				setMessage(parseApiError(err, "El enlace de verificación no es válido o ha expirado."));
			});

		return () => {
			active = false;
		};
	}, [token]);

	const handleResend = async (e: FormEvent) => {
		e.preventDefault();
		const cleanEmail = resendEmail.trim();
		if (!cleanEmail) return;

		setIsResending(true);
		setResendFeedback(null);

		try {
			const res = await authService.resendVerification(cleanEmail);
			setResendFeedback({ type: "success", text: res.mensaje });
			setResendEmail("");
		} catch (err) {
			setResendFeedback({
				type: "error",
				text: parseApiError(err, "No se pudo reenviar el correo de verificación."),
			});
		} finally {
			setIsResending(false);
		}
	};

	return {
		status,
		message,
		resendEmail,
		setResendEmail,
		isResending,
		resendFeedback,
		handleResend,
	};
}
