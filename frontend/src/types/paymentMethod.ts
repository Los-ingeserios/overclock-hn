import type {
	CondicionPago,
	PaymentMethodFormInput,
	PaymentMethodPayload,
} from "../schemas/paymentMethod.schema";

export type { CondicionPago, PaymentMethodFormInput, PaymentMethodPayload };

export interface PaymentMethod extends PaymentMethodPayload {
	id_metodo_pago: number;
}