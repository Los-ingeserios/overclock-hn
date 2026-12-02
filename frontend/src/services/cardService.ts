import { createCrudService } from "./createCrudService";
import type { Card } from "../types/card";

export const cardService = {
	...createCrudService<Card, never>("/tarjetas/"),
};
