import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface CrudAlertsProps {
	error: string | null;
	successMsg: string | null;
	onClear: () => void;
}

export function CrudAlerts({ error, successMsg, onClear }: CrudAlertsProps) {
	useEffect(() => {
		if (!error && !successMsg) return;
		const delay = error ? 6500 : 4000;
		const timer = window.setTimeout(onClear, delay);
		return () => window.clearTimeout(timer);
	}, [error, successMsg, onClear]);

	if (!error && !successMsg) return null;

	return (
		<div
			className="fixed top-20 right-5 z-90 flex flex-col gap-3 w-[calc(100vw-2.5rem)] max-w-md pointer-events-none"
			role="status"
			aria-live="polite"
		>
			{error && (
				<div className="pointer-events-auto p-4 rounded-2xl bg-brand-bg/95 backdrop-blur-md border border-red-500/45 shadow-2xl flex items-start justify-between gap-3 text-sm text-red-200">
					<div className="flex items-start gap-3">
						<div className="p-1.5 rounded-xl bg-red-500/15 text-red-400 shrink-0">
							<AlertCircle size={18} />
						</div>
						<div>
							<p className="font-semibold text-red-300 text-xs uppercase tracking-wider">
								Ocurrió un error
							</p>
							<p className="mt-0.5 leading-snug">{error}</p>
						</div>
					</div>
					<button
						type="button"
						onClick={onClear}
						className="text-red-300/70 hover:text-red-200 cursor-pointer shrink-0 p-1"
						aria-label="Cerrar error"
					>
						<X size={16} />
					</button>
				</div>
			)}

			{successMsg && (
				<div className="pointer-events-auto p-4 rounded-2xl bg-brand-bg/95 backdrop-blur-md border border-emerald-500/45 shadow-2xl flex items-start justify-between gap-3 text-sm text-emerald-200">
					<div className="flex items-start gap-3">
						<div className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
							<CheckCircle2 size={18} />
						</div>
						<div>
							<p className="font-semibold text-emerald-300 text-xs uppercase tracking-wider">
								Operación exitosa
							</p>
							<p className="mt-0.5 leading-snug">{successMsg}</p>
						</div>
					</div>
					<button
						type="button"
						onClick={onClear}
						className="text-emerald-300/70 hover:text-emerald-200 cursor-pointer shrink-0 p-1"
						aria-label="Cerrar aviso"
					>
						<X size={16} />
					</button>
				</div>
			)}
		</div>
	);
}
