import { z } from "zod";

export const MAX_BIRTH_DATE = `${new Date().getFullYear() - 18}-12-31`;


export const deliveryDriverSchema = z.object({
    id_empresa: z
        .string()
        .min(1, "Debe seleccionar una empresa repartidora")
        .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Empresa repartidora inválida")
        .transform(Number),
    dni: z
        .string()
        .trim()
        .length(13, "El DNI debe tener exactamente 13 dígitos numéricos")
        .regex(/^\d+$/, "El DNI solo debe contener números"),
    primer_nombre: z
        .string()
        .trim()
        .min(1, "El primer nombre es obligatorio")
        .max(100, "El primer nombre no puede superar los 100 caracteres"),
    segundo_nombre: z
        .string()
        .trim()
        .max(100, "El segundo nombre no puede superar los 100 caracteres")
        .optional()
        .transform((val) => val || null),
    primer_apellido: z
        .string()
        .trim()
        .min(1, "El primer apellido es obligatorio")
        .max(100, "El primer apellido no puede superar los 100 caracteres"),
    segundo_apellido: z
        .string()
        .trim()
        .max(100, "El segundo apellido no puede superar los 100 caracteres")
        .optional()
        .transform((val) => val || null),
    fecha_nacimiento: z
        .string()
        .min(1, "La fecha de nacimiento es obligatoria")
        .refine(
            (val) => val <= MAX_BIRTH_DATE,
            "El repartidor debe ser mayor de 18 años"
        ),
    telefono: z
        .string()
        .trim()
        .min(8, "El teléfono debe tener al menos 8 dígitos")
        .max(20, "El teléfono no puede superar los 20 caracteres"),
    estado: z.boolean().default(true),
});

export type DeliveryDriverFormInput = z.input<typeof deliveryDriverSchema>;
export type DeliveryDriverPayload = z.output<typeof deliveryDriverSchema>;