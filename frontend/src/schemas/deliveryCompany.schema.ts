import { z } from "zod";

export const TODAY_DATE = new Date().toISOString().split("T")[0];

export const deliveryCompanySchema = z.object({
    id_direccion: z
        .string()
        .optional()
        .nullable()
        .transform((val) => (val && val.trim() !== "" ? Number(val) : null )),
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

export type DeliveryCompanyFormInput = z.input<typeof deliveryCompanySchema>;
export type DeliveryCompanyPayload = z.output<typeof deliveryCompanySchema>;