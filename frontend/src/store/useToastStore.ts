import { create } from "zustand";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastItem {
	id: number;
	variant: ToastVariant;
	title: string;
	message: string;
}

interface ToastState {
	toasts: ToastItem[];
	add: (variant: ToastVariant, message: string, title?: string, durationMs?: number) => void;
	remove: (id: number) => void;
	clear: () => void;
}

const DEFAULT_TITLES: Record<ToastVariant, string> = {
	success: "Operación exitosa",
	error: "Ocurrió un error",
	warning: "Atención",
	info: "Aviso",
};

const DEFAULT_DURATIONS: Record<ToastVariant, number> = {
	success: 3800,
	info: 3500,
	warning: 4500,
	error: 6500,
};

let nextToastId = 1;
const timers = new Map<number, number>();

export const useToastStore = create<ToastState>((set, get) => ({
	toasts: [],

	add: (variant, message, title, durationMs) => {
		const id = nextToastId++;
		const item: ToastItem = {
			id,
			variant,
			title: title ?? DEFAULT_TITLES[variant],
			message,
		};

		set((state) => ({
			// Conserva máximo 3 toasts en pantalla
			toasts: [...state.toasts.slice(-2), item],
		}));

		const delay = durationMs ?? DEFAULT_DURATIONS[variant];
		const timerId = window.setTimeout(() => {
			get().remove(id);
		}, delay);
		timers.set(id, timerId);
	},

	remove: (id) => {
		const timerId = timers.get(id);
		if (timerId !== undefined) {
			window.clearTimeout(timerId);
			timers.delete(id);
		}
		set((state) => ({
			toasts: state.toasts.filter((t) => t.id !== id),
		}));
	},

	clear: () => {
		timers.forEach((timerId) => window.clearTimeout(timerId));
		timers.clear();
		set({ toasts: [] });
	},
}));

// Helper Globales
export const toast = {
	success: (message: string, title?: string) => useToastStore.getState().add("success", message, title),
	error: (message: string, title?: string) => useToastStore.getState().add("error", message, title),
	warning: (message: string, title?: string) => useToastStore.getState().add("warning", message, title),
	info: (message: string, title?: string) => useToastStore.getState().add("info", message, title),
	clear: () => useToastStore.getState().clear(),
};
