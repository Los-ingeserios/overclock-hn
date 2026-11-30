import { createCrudService } from "./createCrudService";
import type { TaxReceipt, TaxReceiptPayload } from "../types/taxReceipt";

export const taxReceiptService = createCrudService<TaxReceipt, TaxReceiptPayload>(
	"/comprobantes-fiscales/",
);