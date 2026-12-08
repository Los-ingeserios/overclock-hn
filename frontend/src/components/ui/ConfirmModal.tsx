import { useEffect } from "react";
import { AlertTriangle, HelpCircle, Info, X } from "lucide-react";
import { useConfirmStore, type ConfirmVariant } from "../../store/useConfirmStore";

const VARIANT_STYLES: Record<ConfirmVariant, { icon: typeof AlertTriangle; iconWrap: string; confirmBtn: string }> = {
	danger: {
		icon: AlertTriangle,
		iconWrap: "bg-red-500/15 border-red-500/35 text-red-400",
		confirmBtn: "bg-red-500 hover:bg-red-600 text-white",
	},
	warning: {
		icon: HelpCircle,
		iconWrap: "bg-amber-500/15 border-amber-500/35 text-amber-400",
		confirmBtn: "bg-amber-500 hover:bg-amber-600 text-brand-bg font-bold",
	},
	info: {
		icon: Info,
		iconWrap: "bg-brand-primary/15 border-brand-primary/35 text-brand-primary",
		confirmBtn: "bg-brand-primary hover:bg-brand-primary-hover text-brand-white",
	},
};

export function ConfirmModal() {
	const isOpen = useConfirmStore((state) => state.isOpen);
	const options = useConfirmStore((state) => state.options);
	const respond = useConfirmStore((state) => state.respond);

	useEffect(() => {
		if (!isOpen) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") respond(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [isOpen, respond]);

	if (!isOpen || !options) return null;

	const style = VARIANT_STYLES[options.variant ?? "danger"];
	const Icon = style.icon;

	return (
		<div
			className="fixed inset-0 z-100 flex items-center justify-center p-4"
			role="dialog"
			aria-modal="true"
			aria-labelledby="confirm-modal-title"
		>
			{/* Backdrop */}
			<button
				type="button"
				aria-label="Cerrar confirmación"
				onClick={() => respond(false)}
				className="fixed inset-0 bg-black/70 backdrop-blur-xs cursor-default"
			/>

			{/* Tarjeta */}
			<div className="relative z-10 w-full max-w-md bg-brand-bg border border-brand-divider rounded-3xl p-6 sm:p-7 shadow-2xl text-center">
				<button
					type="button"
					onClick={() => respond(false)}
					className="absolute top-4 right-4 p-1.5 rounded-lg text-brand-muted hover:text-brand-white hover:bg-brand-surface/60 transition-colors cursor-pointer"
					aria-label="Cerrar"
				>
					<X size={18} />
				</button>

				<div
					className={`w-14 h-14 mx-auto mb-4 rounded-2xl border flex items-center justify-center ${style.iconWrap}`}
				>
					<Icon size={28} />
				</div>

				<h2 id="confirm-modal-title" className="text-xl font-bold text-brand-white">
					{options.title}
				</h2>
				<p className="text-sm text-brand-muted mt-2 leading-relaxed">{options.message}</p>

				<div className="flex flex-col-reverse sm:flex-row gap-3 mt-7">
					<button
						type="button"
						onClick={() => respond(false)}
						className="flex-1 px-5 py-2.5 rounded-full border border-brand-divider text-sm font-medium text-brand-muted hover:text-brand-white hover:border-brand-glass transition-colors cursor-pointer"
					>
						{options.cancelText ?? "Cancelar"}
					</button>
					<button
						type="button"
						onClick={() => respond(true)}
						className={`flex-1 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${style.confirmBtn}`}
					>
						{options.confirmText ?? "Confirmar"}
					</button>
				</div>
			</div>
		</div>
	);
}
