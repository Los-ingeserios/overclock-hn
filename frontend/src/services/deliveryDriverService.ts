import { createCrudService } from "./createCrudService";
import { deliveryCompanyService } from "./deliveryCompanyService";

import type { DeliveryDriver, DeliveryDriverPayload } from "../types/deliveryDriver";

export const deliveryDriverService = {
    ...createCrudService <DeliveryDriver, DeliveryDriverPayload>("/repartidores/"),
    getCompanyOptions: deliveryCompanyService.getAllPages,
}