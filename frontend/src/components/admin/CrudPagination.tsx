import { ChevronLeft, ChevronRight } from "lucide-react";

interface CrudPaginationProps {
	page: number;
	hasPrevious: boolean;
	hasNext: boolean;
	loading?: boolean;
	onPrevious: () => void;
	onNext: () => void;
}

export function CrudPagination({
	page,
	hasPrevious,
	hasNext,
	loading = false,
	onPrevious,
	onNext,
}: CrudPaginationProps) {
	return (
		<div className="flex items-center justify-between pt-5 mt-4 border-t border-brand-divider text-sm">
			<span className="text-xs text-brand-muted">Página {page}</span>
			<div className="flex gap-2">
				<button
					type="button"
					disabled={!hasPrevious || loading}
					onClick={onPrevious}
					className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
				>
					<ChevronLeft size={14} /> Anterior
				</button>
				<button
					type="button"
					disabled={!hasNext || loading}
					onClick={onNext}
					className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-divider text-xs text-brand-white hover:border-brand-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
				>
					Siguiente <ChevronRight size={14} />
				</button>
			</div>
		</div>
	);
}
