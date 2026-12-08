import { z } from "zod";

export const loginSchema = z.object({
	username: z.string().trim().min(3, "Ingresa tu usuario o correo electrónico"),
	password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
	.object({
		username: z
			.string()
			.trim()
			.min(3, "Mínimo 3 caracteres")
			.max(20, "Máximo 20 caracteres")
			.regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guion bajo"),
		email: z
			.email("Ingresa un correo electrónico válido")
			.refine((val) => val.length <= 100, "El correo no puede superar los 100 caracteres"),
		password: z
			.string()
			.min(8, "Mínimo 8 caracteres")
			.regex(/[A-Z]/, "Debe incluir al menos una mayúscula")
			.regex(/[0-9]/, "Debe incluir al menos un número"),
		confirm_password: z.string().min(1, "Confirma tu contraseña"),
	})
	.refine((data) => data.password === data.confirm_password, {
		message: "Las contraseñas no coinciden",
		path: ["confirm_password"],
	});

export type RegisterFormValues = z.infer<typeof registerSchema>;
