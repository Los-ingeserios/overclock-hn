import { z } from "zod";

export const purchaseDetailSchema = z.object({
	id_producto: z
		.string()
		.min(1, "Selecciona un producto")
		.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Producto inválido")
		.transform(Number),
	cantidad: z
		.string()
		.min(1, "La cantidad es requerida")
		.refine((val) => Number.isInteger(Number(val)) && Number(val) >= 1, "La cantidad debe ser al menos 1")
		.transform(Number),
	precio_compra: z
		.string()
		.min(1, "El precio es requerido")
		.refine((val) => !isNaN(Number(val)) && Number(val) >= 0, "El precio no puede ser negativo")
		.transform(Number),
	subtotal: z
		.number()
		.or(z.string().transform(Number))
		.refine((val) => val >= 0, "Subtotal inválido"),
});

export const purchaseSchema = z.object({
	id_proveedor: z
		.string()
		.min(1, "Selecciona un proveedor")
		.refine((val) => Number.isInteger(Number(val)) && Number(val) > 0, "Proveedor inválido")
		.transform(Number),
	numero_compra: z
		.string()
		.min(1, "El número de factura/compra es requerido")
		.max(20, "El número de compra no puede exceder 20 caracteres"),
	isv: z.number().default(0.15),
	subtotal: z.number().min(0, "El subtotal no puede ser negativo"),
	monto_isv: z.number().min(0, "El ISV no puede ser negativo"),
	total: z.number().min(0, "El total no puede ser negativo"),
	detalles_compras: z
		.array(purchaseDetailSchema)
		.min(1, "Debes agregar al menos un producto a la orden de compra"),
});

export type PurchaseDetailFormInput = z.input<typeof purchaseDetailSchema>;
export type PurchaseDetailPayload = z.output<typeof purchaseDetailSchema>;

export type PurchaseFormInput = z.input<typeof purchaseSchema>;
export type PurchasePayload = z.output<typeof purchaseSchema>;