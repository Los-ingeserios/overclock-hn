import { z } from "zod";

export const userSchema = z
	.object({
		username: z
			.string()
			.min(3, "El nombre de usuario debe tener al menos 3 caracteres")
			.max(150, "El nombre de usuario no puede exceder 150 caracteres"),
		email: z.string().email("Ingresa un correo electrónico válido"),
		password: z.string().optional(),
		url_img: z.string().url("Debe ser una URL válida").or(z.literal("")).nullable().optional(),
		is_admin: z.boolean().default(false),
		rol_admin: z.enum(["EMPL", "SUP", "GEN"]).nullable().optional(),
		is_active: z.boolean().default(true),
		vendedor: z
			.string()
			.transform((val) => (val ? Number(val) : null))
			.nullable()
			.optional(),
		sucursal: z
			.string()
			.transform((val) => (val ? Number(val) : null))
			.nullable()
			.optional(),
	})
	.refine(
		(data) => {
			if (data.is_admin && !data.rol_admin) {
				return false;
			}
			return true;
		},
		{
			message: "Debes seleccionar un rol administrativo (Empleado, Supervisor o Gerente) si el usuario es administrador.",
			path: ["rol_admin"],
		},
	);

export type UserFormInput = z.input<typeof userSchema>;
export type UserPayload = z.output<typeof userSchema>;