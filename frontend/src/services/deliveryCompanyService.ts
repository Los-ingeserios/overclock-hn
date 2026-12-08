import { createCrudService }   from "./createCrudService";
import type { DeliveryCompany, DeliveryCompanyPayload } from "../types/deliveryCompany";

export const deliveryCompanyService = createCrudService <DeliveryCompany, DeliveryCompanyPayload>("/empresas-repartidoras/");
