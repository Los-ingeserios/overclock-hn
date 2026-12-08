import { z } from "zod";
import { clientSchema } from "./client.schema";
import { addressSchema } from "./address.schema";
import { newCardSchema } from "./checkout.schema";

export const myProfileSchema = clientSchema.omit({ estado: true });

export type MyProfileFormInput = z.input<typeof myProfileSchema>;
export type MyProfilePayload = z.output<typeof myProfileSchema>;

export const myAddressSchema = addressSchema.extend({
	predeterminada: z.boolean(),
});

export type MyAddressFormInput = z.input<typeof myAddressSchema>;
export type MyAddressPayload = z.output<typeof myAddressSchema>;

export const myCardSchema = newCardSchema.extend({
	numero_tarjeta: z
		.string()
		.trim()
		.refine(
			(val) => val === "" || newCardSchema.shape.numero_tarjeta.safeParse(val).success,
			"El número de tarjeta debe contener entre 13 y 19 dígitos",
		),
	cvv: z
		.string()
		.trim()
		.refine(
			(val) => val === "" || newCardSchema.shape.cvv.safeParse(val).success,
			"El CVV debe contener 3 o 4 dígitos",
		),
});

export type MyCardFormInput = z.input<typeof myCardSchema>;
export type MyCardPayload = z.output<typeof myCardSchema>;
