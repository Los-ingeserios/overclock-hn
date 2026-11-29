import { z } from "zod";

export const TODAY_DATE = new Date().toISOString().split("T")[0];

export const deliveryCompanySchema = z.object({
    id_direccion: z
        .preprocess(
            (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
            z.number().nullable().optional()
        ),
    rtn: z
        .string()
        .trim()
        .length(14, "El RTN debe tener exactamente 14 digitos numericos")
        .regex(/^\d+$/, "El RTN solo debe contener números"),
    nombre: z
        .string()
        .trim()
        .min(1, "El nombre de la empresa es obligatorio")
        .max(100, "El nombre no puede superar los 100 caracteres"),
    correo: z
        .string()
        .trim()
        .min(1, "El correo electrónico es obligatorio")
        .email("El correo electrónico no es valido")
        .max(50, "El correo no puede superar los 50 caracteres"),
    telefono: z
        .string()
        .trim()
        .min(8, "El teléfono debe tener al menos 8 digitos")
        .max(20, "El teléfono no puede superar los 20 caracteres"),
    fecha_registro: z
        .string()
        .min(1, "La fecha de registro es obligatoria")
        .refine(
            (val) => val <= TODAY_DATE,
            "La fecha de registro no puede ser posterior a la fecha actual"
        ),
    estado: z.boolean().default(true),
});

export type DeliveryCompanyPayload = z.infer<typeof deliveryCompanySchema>;