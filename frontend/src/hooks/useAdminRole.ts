import { useAuthStore } from "../store/useAuthStore";
import type { AdminRole } from "../types/auth";

export function useAdminRole() {
	const role = useAuthStore((state) => state.user?.rol_admin ?? null);

	const isManager = role === "GEN";
	const isSupervisor = role === "SUP";
	const isEmployee = role === "EMPL";
	const isManagerOrSupervisor = isManager || isSupervisor;

	const hasRole = (...allowed: AdminRole[]) => role !== null && allowed.includes(role);

	return {
		role,
		isManager,
		isSupervisor,
		isEmployee,
		isManagerOrSupervisor,
		hasRole,
	};
}
