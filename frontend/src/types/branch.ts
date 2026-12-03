import type { BranchPayload } from "../schemas/branch.schema";
import type { Address } from "./address";

export type { BranchPayload };

export interface Branch extends Omit<BranchPayload, "id_direccion"> {
	id_sucursal: number;
	id_direccion: number;
}

export type AddressOption = Address;