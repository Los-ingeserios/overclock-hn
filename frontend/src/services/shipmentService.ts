import { createCrudService } from "./createCrudService";
import type { Shipment, ShipmentPayload, OrderOption, DriverOption, AddressOption, } from "../types/shipment";

const ordersLookupService = createCrudService<OrderOption, never>("/pedidos/");
const driversLookupService = createCrudService<DriverOption, never>("/repartidores/");
const addressesLookupService = createCrudService<AddressOption, never>("/direcciones/");

export const shipmentService = {
    ...createCrudService<Shipment, ShipmentPayload>("/envios/"),
    getOrdersOptions: ordersLookupService.getAllPages,
    getDriversOptions: driversLookupService.getAllPages,
    getAddressesOptions: addressesLookupService.getAllPages,
}