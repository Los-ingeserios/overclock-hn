import z from "zod";
import { clientSchema } from "./client.schema";
import { addressSchema } from "./address.schema";

export const myProfileSchema = clientSchema.omit({ estado: true });

export type MyProfileFormInput = z.input<typeof myProfileSchema>;
export type MyProfilePayload = z.output<typeof myProfileSchema>;

export const myAddressSchema = addressSchema.extend({
	predeterminada: z.boolean(),
});

export type MyAddressFormInput = z.input<typeof myAddressSchema>;
export type MyAddressPayload = z.output<typeof myAddressSchema>;
