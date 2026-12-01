import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useToastStore, type ToastVariant } from "../../store/useToastStore";

const TOAST_STYLES: Record<
	ToastVariant,
	{
		icon: typeof CheckCircle2;
		border: string;
		iconWrap: string;
		title: string;
		text: string;
	}
> = {
	success: {
		icon: CheckCircle2,
		border: "border-emerald-500/45",
		iconWrap: "bg-emerald-500/15 text-emerald-400",
		title: "text-emerald-300",
		text: "text-emerald-100",
	},
	error: {
		icon: AlertCircle,
		border: "border-red-500/45",
		iconWrap: "bg-red-500/15 text-red-400",
		title: "text-red-300",
		text: "text-red-100",
	},
	warning: {
		icon: AlertTriangle,
		border: "border-amber-500/45",
		iconWrap: "bg-amber-500/15 text-amber-400",
		title: "text-amber-300",
		text: "text-amber-100",
	},
	info: {
		icon: Info,
		border: "border-brand-primary/50",
		iconWrap: "bg-brand-primary/20 text-brand-primary",
		title: "text-brand-primary",
		text: "text-brand-white",
	},
};

export function ToastContainer() {
	const toasts = useToastStore((state) => state.toasts);
	const remove = useToastStore((state) => state.remove);

	if (toasts.length === 0) return null;

	return (
		<div
			className="fixed top-20 right-5 z-90 flex flex-col gap-3 w-[calc(100vw-2.5rem)] max-w-md pointer-events-none"
			role="status"
			aria-live="polite"
		>
			{toasts.map((item) => {
				const style = TOAST_STYLES[item.variant];
				const Icon = style.icon;

				return (
					<div
						key={item.id}
						className={`pointer-events-auto p-4 rounded-2xl bg-brand-bg/95 backdrop-blur-md border shadow-2xl flex items-start justify-between gap-3 text-sm ${style.border}`}
					>
						<div className="flex items-start gap-3">
							<div className={`p-1.5 rounded-xl shrink-0 ${style.iconWrap}`}>
								<Icon size={18} />
							</div>
							<div>
								<p className={`font-semibold text-xs uppercase tracking-wider ${style.title}`}>
									{item.title}
								</p>
								<p className={`mt-0.5 leading-snug ${style.text}`}>{item.message}</p>
							</div>
						</div>

						<button
							type="button"
							onClick={() => remove(item.id)}
							className="text-brand-muted hover:text-brand-white cursor-pointer shrink-0 p-1 transition-colors"
							aria-label="Cerrar notificación"
						>
							<X size={16} />
						</button>
					</div>
				);
			})}
		</div>
	);
}
