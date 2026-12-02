import { Loader2, Pencil, Trash2 } from "lucide-react";

interface CrudRowActionsProps {
	canEdit?: boolean;
	canDelete?: boolean;
	onEdit?: () => void;
	onDelete?: () => void;
	loadingEdit?: boolean;
	deleting?: boolean;
	disabled?: boolean;
}

export function CrudRowActions({
	canEdit = true,
	canDelete = true,
	onEdit,
	onDelete,
	loadingEdit = false,
	deleting = false,
	disabled = false,
}: CrudRowActionsProps) {
	if (!canEdit && !canDelete) return null;

	const isBusy = disabled || loadingEdit || deleting;

	return (
		<div className="flex items-center justify-end gap-2">
			{canEdit && onEdit && (
				<button
					type="button"
					onClick={() => {
						onEdit();
						window.scrollTo({ top: 0, behavior: "smooth" });
					}}
					disabled={isBusy}
					className="p-2 rounded-lg text-brand-muted hover:text-brand-primary hover:bg-brand-primary/10 transition-colors cursor-pointer disabled:opacity-40"
					title="Editar"
				>
					{loadingEdit ? <Loader2 size={16} className="animate-spin" /> : <Pencil size={16} />}
				</button>
			)}

			{canDelete && onDelete && (
				<button
					type="button"
					onClick={onDelete}
					disabled={isBusy}
					className="p-2 rounded-lg text-brand-muted hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
					title="Eliminar"
				>
					{deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
				</button>
			)}
		</div>
	);
}
