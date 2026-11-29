import type { DeliveryCompanyPayload } from "../schemas/deliveryCompany.schema";

export type { DeliveryCompanyPayload };

export interface DeliveryCompany extends DeliveryCompanyPayload {
     id_empresa: number; 
}

export type DeliveryCompanyOption = Pick<DeliveryCompany, "id_empresa" | "nombre">;