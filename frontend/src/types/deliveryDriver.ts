import type { DeliveryDriverPayload } from "../schemas/deliveryDriver.schema";

export type { DeliveryDriverPayload };

export interface DeliveryDriver extends DeliveryDriverPayload {
    id_repartidor: number;
}