import { createCrudService } from "./createCrudService";
import type { PaymentMethod, PaymentMethodPayload } from "../types/paymentMethod";

export const paymentMethodService = createCrudService<PaymentMethod, PaymentMethodPayload>(
	"/metodos-pago/",
);