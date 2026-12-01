import { create } from "zustand";

export type ConfirmVariant = "danger" | "warning" | "info";

export interface ConfirmOptions {
	title: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	variant?: ConfirmVariant;
}

interface ConfirmState {
	isOpen: boolean;
	options: ConfirmOptions | null;
	resolver: ((value: boolean) => void) | null;
	open: (options: ConfirmOptions) => Promise<boolean>;
	respond: (confirmed: boolean) => void;
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
	isOpen: false,
	options: null,
	resolver: null,

	open: (options) =>
		new Promise<boolean>((resolve) => {
			// Si había un diálogo previo abierto, lo cancela antes de abrir el nuevo
			const prevResolver = get().resolver;
			if (prevResolver) prevResolver(false);

			set({
				isOpen: true,
				options: {
					confirmText: "Confirmar",
					cancelText: "Cancelar",
					variant: "danger",
					...options,
				},
				resolver: resolve,
			});
		}),

	respond: (confirmed) => {
		const resolver = get().resolver;
		set({ isOpen: false, options: null, resolver: null });
		if (resolver) resolver(confirmed);
	},
}));

/** Helper global estilo SweetAlert: const ok = await confirmDialog({ ... }) */
export function confirmDialog(options: ConfirmOptions): Promise<boolean> {
	return useConfirmStore.getState().open(options);
}
