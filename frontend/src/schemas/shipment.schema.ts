import { z } from "zod";

export const ESTADOS_ENVIO = ["En preparacion", "En camino", "Entregado", "Cancelado",] as const;

export type EstadoEnvio = (typeof ESTADOS_ENVIO)[number];

export const shipmentSchema = z.object({
    id_pedido: z
        .union([z.number(), z.string()])
        .refine((val) => val !== "" && val !== null && val !== undefined, "Debe seleccionar un pedido")
        .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Pedido seleccionado inválido")
        .transform(Number),

    id_repartidor: z
        .union([z.number(), z.string()])
        .refine((val) => val !== "" && val !== null && val !== undefined, "Debe seleccionar un repartidor")
        .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Repartidor seleccionado inválido")
        .transform(Number),

    id_direccion: z
        .union([z.number(), z.string()])
        .refine((val) => val !== "" && val !== null && val !== undefined, "Debe seleccionar una dirección de entrega")
        .refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Dirección de entrega inválida")
        .transform(Number),

    numero_guia: z
        .string()
        .trim()
        .min(1, "El número de guía es obligatorio")
        .max(20, "El número de guia no puede superar los 20 caracteres"),

    observaciones: z
        .string()
        .trim()
        .max(500, "Las observaciones no pueden superar los 500 caracteres")
        .optional()
        .transform((val) => (val && val.length > 0 ? val : null)),

    estado: z.enum(ESTADOS_ENVIO).default("En preparacion"),
});

export type ShipmentFormInput = z.input<typeof shipmentSchema>;
export type ShipmentPayload = z.output<typeof shipmentSchema>;