import { useCallback, useEffect, useState } from "react";
import { catalogService } from "../services/catalogService";
import { parseApiError } from "../lib/apiError";
import type { Category } from "../types/category";
import type { Brand } from "../types/brand";
import type { CatalogProduct } from "../types/products";


export function useCatalog() {
	const [products, setProducts] = useState<CatalogProduct[]>([]);
	const [categories, setCategories] = useState<Category[]>([]);
	const [brands, setBrands] = useState<Brand[]>([]);

	const [busqueda, setBusquedaState] = useState("");
	const [categoriaSel, setCategoriaSelState] = useState<number | "Todas">("Todas");
	const [marcaSel, setMarcaSelState] = useState<number | "Todas">("Todas");
	const [ordenamiento, setOrdenamientoState] = useState<string>("");

	const [page, setPage] = useState(1);
	const [totalCount, setTotalCount] = useState(0);
	const [hasNext, setHasNext] = useState(false);
	const [hasPrevious, setHasPrevious] = useState(false);

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);


	useEffect(() => {
		let active = true;

		Promise.all([
			catalogService.getCategories().catch(() => ({ results: [] })),
			catalogService.getBrands().catch(() => ({ results: [] })),
		]).then(([catRes, brandRes]) => {
			if (!active) return;
			setCategories(catRes.results || []);
			setBrands(brandRes.results || []);
		});

		return () => {
			active = false;
		};
	}, []);

	// Obtener los productos si cambia de pagina
	const fetchProducts = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const res = await catalogService.getProducts({
				page,
				search: busqueda,
				id_categoria: categoriaSel !== "Todas" ? categoriaSel : undefined,
				id_marca: marcaSel !== "Todas" ? marcaSel : undefined,
				ordering: ordenamiento || undefined,
			});

			setProducts(res.results || []);
			setTotalCount(res.count || 0);
			setHasNext(Boolean(res.next));
			setHasPrevious(Boolean(res.previous));
		} catch (err) {
			setError(
				parseApiError(
					err,
					"No se pudo cargar el catálogo desde el servidor. Verificar que Django esté corriendo.",
				),
			);
		} finally {
			setLoading(false);
		}
	}, [page, busqueda, categoriaSel, marcaSel, ordenamiento]);

	useEffect(() => {
		let active = true;

		const timer = setTimeout(() => {
			if (active) {
				fetchProducts();
			}
		}, 300); // 300ms para evitar saturar 

		return () => {
			active = false;
			clearTimeout(timer);
		};
	}, [fetchProducts]);

	
	const setBusqueda = (val: string) => {
		setBusquedaState(val);
		setPage(1);
	};

	const setCategoriaSel = (val: number | "Todas") => {
		setCategoriaSelState(val);
		setPage(1);
	};

	const setMarcaSel = (val: number | "Todas") => {
		setMarcaSelState(val);
		setPage(1);
	};

	const setOrdenamiento = (val: string) => {
		setOrdenamientoState(val);
		setPage(1);
	};

	const limpiarFiltros = () => {
		setBusquedaState("");
		setCategoriaSelState("Todas");
		setMarcaSelState("Todas");
		setOrdenamientoState("");
		setPage(1);
	};

	return {
		products,
		categories,
		brands,
		busqueda,
		setBusqueda,
		categoriaSel,
		setCategoriaSel,
		marcaSel,
		setMarcaSel,
		ordenamiento,
		setOrdenamiento,
		limpiarFiltros,
		page,
		setPage,
		totalCount,
		hasNext,
		hasPrevious,
		loading,
		error,
		recargar: fetchProducts,
	};
}
