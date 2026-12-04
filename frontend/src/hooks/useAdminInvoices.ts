import { useCallback, useEffect, useMemo, useState } from "react";
import { invoiceService } from "../services/invoiceService";
import { parseApiError } from "../lib/apiError";
import { toast } from "../store/useToastStore";
import type { Invoice } from "../types/invoice";

export function useAdminInvoices() {
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [count, setCount] = useState(0);
	const [page, setPage] = useState(1);
	const [hasNext, setHasNext] = useState(false);
	const [hasPrev, setHasPrev] = useState(false);
	const [searchInput, setSearchInput] = useState("");
	const [appliedSearch, setAppliedSearch] = useState("");
	const [loading, setLoading] = useState(true);
	const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
	const [reloadTick, setReloadTick] = useState(0);

	const fetchInvoicesPage = useCallback(async (targetPage: number, query: string, isCurrent: () => boolean) => {
		try {
			const res = await invoiceService.getPage(targetPage, query);
			if (!isCurrent()) return;
			setInvoices(res.results);
			setCount(res.count);
			setHasNext(Boolean(res.next));
			setHasPrev(Boolean(res.previous));
		} catch (err) {
			if (!isCurrent()) return;
			toast.error(parseApiError(err, "No se pudieron cargar las facturas SAR."));
		} finally {
			if (isCurrent()) {
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		let active = true;
		const isCurrent = () => active;

		Promise.resolve().then(() => {
			if (!active) return;
			setLoading(true);
			void fetchInvoicesPage(page, appliedSearch, isCurrent);
		});

		return () => {
			active = false;
		};
	}, [fetchInvoicesPage, page, appliedSearch, reloadTick]);

	const handleSearchSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setPage(1);
		setAppliedSearch(searchInput.trim());
	};

	const clearSearch = () => {
		setSearchInput("");
		setAppliedSearch("");
		setPage(1);
	};

	const recargar = useCallback(() => {
		setReloadTick((t) => t + 1);
	}, []);

	const pageStats = useMemo(() => {
		return invoices.reduce(
			(acc, inv) => ({
				totalFacturado: acc.totalFacturado + Number(inv.total ?? 0),
				totalIsv: acc.totalIsv + Number(inv.monto_isv ?? 0),
			}),
			{ totalFacturado: 0, totalIsv: 0 },
		);
	}, [invoices]);

	return {
		invoices,
		count,
		page,
		setPage,
		hasNext,
		hasPrev,
		searchInput,
		setSearchInput,
		appliedSearch,
		handleSearchSubmit,
		clearSearch,
		loading,
		pageStats,
		selectedInvoice,
		setSelectedInvoice,
		recargar,
	};
}
