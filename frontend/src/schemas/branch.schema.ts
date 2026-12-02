import { z } from "zod";

export const branchSchema = z
	.object({
		id_direccion: z
			.string()
			.min(1, "Selecciona una dirección")
			.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Dirección inválida")
			.transform(Number),
		rtn: z
			.string()
			.trim()
			.length(14, "El RTN debe tener exactamente 14 dígitos")
			.regex(/^\d+$/, "El RTN solo debe contener números"),
		correo: z
			.string()
			.trim()
			.email("Ingresa un correo electrónico válido")
			.max(30, "El correo no puede superar los 30 caracteres"),
		hora_apertura: z.string().min(1, "La hora de apertura es requerida"),
		hora_cierre: z.string().min(1, "La hora de cierre es requerida"),
		telefono: z
			.string()
			.trim()
			.min(8, "El teléfono debe tener al menos 8 dígitos")
			.max(20, "El teléfono no puede superar los 20 caracteres"),
		fecha_inauguracion: z.string().min(1, "La fecha de inauguración es requerida"),
		estado: z.boolean().default(true),
	})
	.refine(
		(data) => {
			if (data.hora_apertura && data.hora_cierre) {
				return data.hora_cierre > data.hora_apertura;
			}
			return true;
		},
		{
			message: "La hora de cierre debe ser posterior a la hora de apertura",
			path: ["hora_cierre"],
		},
	);

export type BranchFormInput = z.input<typeof branchSchema>;
export type BranchPayload = z.output<typeof branchSchema>;