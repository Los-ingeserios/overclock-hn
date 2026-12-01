import { z } from "zod";

export const ESTADOS_PEDIDO = [
	"Pendiente",
	"Atrasado",
	"Completado",
	"Cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

const decimalField = (label: string, minVal = 0) =>
	z
		.union([z.number(), z.string()])
		.refine(
			(val) => val !== "" && val !== null && val !== undefined,
			`${label} es obligatorio`,
		)
		.refine(
			(val) => !Number.isNaN(Number(val)) && Number(val) >= minVal,
			`${label} debe ser un número válido mayor o igual a ${minVal}`,
		)
		.transform((val) => Number(Number(val).toFixed(4)));


export const detallePedidoSchema = z.object({
	id_producto: z.number().int().positive("El producto es obligatorio"),
	id_promocion: z.number().int().nullable().optional(),
	precio_venta: z.union([z.number(), z.string()]),
	cantidad: z.number().int().positive("La cantidad debe ser mayor a 0"),
	subtotal: z.union([z.number(), z.string()]),
	descuento: z.union([z.number(), z.string()]).default(0),
	monto_descuento: z.union([z.number(), z.string()]).default(0),
	subtotal_descuento: z.union([z.number(), z.string()]),
});


export const orderSchema = z
	.object({
		id_factura: z
			.union([z.number(), z.string()])
			.refine(
				(val) => val !== "" && val !== null && val !== undefined,
				"Debe seleccionar una factura asociada",
			)
			.refine(
				(val) => Number.isInteger(Number(val)) && Number(val) > 0,
				"Factura seleccionada inválida",
			)
			.transform(Number),

		fecha_emision: z
			.string()
			.min(1, "La fecha de emisión es obligatoria"),

		fecha_completacion: z
			.string()
			.trim()
			.nullable()
			.optional()
			.transform((val) => (val && val.trim().length > 0 ? val.trim() : null)),

		importe_exonerado: decimalField("El importe exonerado", 0),
		importe_exento: decimalField("El importe exento", 0),
		importe_gravado: decimalField("El importe gravado", 0),
		descuentos: decimalField("El monto de descuentos", 0),
		subtotal: decimalField("El subtotal", 0.0001),
		isv: decimalField("El porcentaje de ISV", 0).default(0.15),
		monto_isv: decimalField("El monto de ISV", 0),
		total: decimalField("El total del pedido", 0.0001),

		entrega_domicilio: z.boolean().default(false),

		estado: z.enum(ESTADOS_PEDIDO).default("Pendiente"),

		detalles_pedidos: z.array(detallePedidoSchema).optional().default([]),
	})
	.transform((data) => {

		if (data.estado !== "Completado") {
			return {
				...data,
				fecha_completacion: null,
			};
		}
		return data;
	})
	.refine(
		(data) => {
			if (data.estado === "Completado" && !data.fecha_completacion) {
				return false;
			}
			return true;
		},
		{
			message: "Debe indicar la fecha de completación cuando el pedido está completado",
			path: ["fecha_completacion"],
		},
	)
	.refine(
		(data) => {
			if (!data.fecha_completacion || !data.fecha_emision) return true;
			return data.fecha_completacion >= data.fecha_emision;
		},
		{
			message: "La fecha de completación no puede ser anterior a la fecha de emisión",
			path: ["fecha_completacion"],
		},
	)
	.refine(
		(data) => data.descuentos <= data.subtotal,
		{
			message: "El monto de descuentos no puede superar el subtotal",
			path: ["descuentos"],
		},
	);


export type OrderFormInput = z.input<typeof orderSchema>;
export type OrderPayload = z.output<typeof orderSchema>;
