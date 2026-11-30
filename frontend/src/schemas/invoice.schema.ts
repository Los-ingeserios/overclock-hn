import { z } from "zod";

const optionalNullableId = z
	.string()
	.nullable()
	.optional()
	.transform((val) => {
		if (!val || val.trim() === "") return null;
		const n = Number(val);
		return Number.isFinite(n) && n > 0 ? n : null;
	});

const nonNegativeDecimal = (label: string, allowZero = true) =>
	z
		.union([z.string(), z.number()])
		.transform((val) => (val === "" || val === null || val === undefined ? 0 : Number(val)))
		.refine(
			(n) => Number.isFinite(n) && (allowZero ? n >= 0 : n > 0),
			allowZero ? `${label} no puede ser negativo` : `${label} debe ser mayor a 0`,
		);

export const invoiceSchema = z.object({
	id_comprobante_fiscal: optionalNullableId,
	cai: z
		.string()
		.trim()
		.length(37, "El CAI debe tener exactamente 37 caracteres (ej. 2A3B4C5D-6E7F-8G9H-0I1J-2K3L4M5N6O7P)"),
	id_sucursal: optionalNullableId,
	id_vendedor: optionalNullableId,
	id_cliente: optionalNullableId,
	numero_factura: z
		.string()
		.trim()
		.min(1, "El número de factura es requerido (ej. 000-001-01-00000001)")
		.max(50, "El número de factura no puede exceder 50 caracteres"),
	fecha_emision: z.string().optional(),
	importe_exonerado: nonNegativeDecimal("El importe exonerado", true),
	importe_exento: nonNegativeDecimal("El importe exento", true),
	importe_gravado: nonNegativeDecimal("El importe gravado", true),
	descuentos: nonNegativeDecimal("El descuento", true),
	subtotal: nonNegativeDecimal("El subtotal", false),
	isv: nonNegativeDecimal("El porcentaje de ISV", true),
	monto_isv: nonNegativeDecimal("El monto de ISV", true),
	total: nonNegativeDecimal("El total", false),
});

export type InvoiceFormInput = z.input<typeof invoiceSchema>;
export type InvoicePayload = z.output<typeof invoiceSchema>;