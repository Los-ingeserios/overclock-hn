import { createCrudService } from "./createCrudService";
import type { MyOrder } from "../types/myOrder";

const baseMyOrdersService = createCrudService<MyOrder, never>("/mis-pedidos/");

export const myOrdersService = {
	getMyOrders: baseMyOrdersService.getAllPages,
};
