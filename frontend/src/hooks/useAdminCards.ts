import { useCallback, useMemo, useState } from "react";
import { useCrudResource, type CrudMessages } from "./useCrudResource";
import { cardService } from "../services/cardService";
import type { Card, TipoTarjeta } from "../types/card";

const CARD_MESSAGES: CrudMessages = {
	loadError: "No se pudieron cargar los registros de tarjetas.",
	createSuccess: "Tarjeta registrada.",
	createError: "El administrador no puede registrar tarjetas directamente.",
	updateSuccess: (id) => `Tarjeta #${id} actualizada.`,
	updateError: "No se puede modificar la información de una tarjeta.",
	deleteConfirm: (id) => `¿Eliminar la tarjeta #${id}?`,
	deleteSuccess: (id) => `Tarjeta #${id} eliminada.`,
	deleteError: "El administrador no puede eliminar tarjetas registradas por los clientes.",
};

export const TIPOS_TARJETA: TipoTarjeta[] = ["Credito", "Debito"];

export function useAdminCards() {
	const [tipoFilter, setTipoFilter] = useState<string>("TODOS");
	const [selectedCard, setSelectedCard] = useState<Card | null>(null);

	const filterItem = useCallback((item: Card, query: string) => {
		const q = query.toLowerCase();
		const titular = (item.nombre_titular || "").toLowerCase();
		const numero = (item.numero_tarjeta || "").toLowerCase();
		const idTarjeta = `tarjeta #${item.id_tarjeta} ${item.id_tarjeta}`.toLowerCase();
		const idCliente = item.id_cliente ? `cliente #${item.id_cliente} ${item.id_cliente}`.toLowerCase() : "";
		const tipo = (item.tipo_tarjeta || "").toLowerCase();

		return (
			titular.includes(q) ||
			numero.includes(q) ||
			idTarjeta.includes(q) ||
			idCliente.includes(q) ||
			tipo.includes(q)
		);
	}, []);

	const crud = useCrudResource<Card, never>({
		service: cardService,
		filterItem,
		messages: CARD_MESSAGES,
	});

	const filtered = useMemo(() => {
		if (tipoFilter === "TODOS") return crud.filtered;
		return crud.filtered.filter((item) => item.tipo_tarjeta === tipoFilter);
	}, [crud.filtered, tipoFilter]);

	const stats = useMemo(() => {
		let creditoCount = 0;
		let debitoCount = 0;

		for (const item of crud.items) {
			if (item.tipo_tarjeta === "Credito") {
				creditoCount++;
			} else if (item.tipo_tarjeta === "Debito") {
				debitoCount++;
			}
		}

		return {
			totalRegistros: crud.totalCount,
			creditoCount,
			debitoCount,
		};
	}, [crud.items, crud.totalCount]);

	return {
		items: crud.items,
		filtered,
		totalCount: crud.totalCount,
		search: crud.search,
		setSearch: crud.setSearch,
		page: crud.page,
		setPage: crud.setPage,
		hasNext: crud.hasNext,
		hasPrevious: crud.hasPrevious,
		loading: crud.loading,
		error: crud.error,
		successMsg: crud.successMsg,
		clearMessages: crud.clearMessages,
		recargar: crud.recargar,
		tipoFilter,
		setTipoFilter,
		TIPOS_TARJETA,
		selectedCard,
		setSelectedCard,
		stats,
	};
}
