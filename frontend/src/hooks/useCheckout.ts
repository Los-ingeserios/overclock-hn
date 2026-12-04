
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore, calculateCartTotals } from "../store/useCartStore";
import { useAuthStore } from "../store/useAuthStore";
import { toast } from "../store/useToastStore";
import { checkoutService } from "../services/checkoutService";
import { promotionService } from "../services/promotionService";
import type { ActivePromoProduct } from "../types/promotion";
import { parseApiError } from "../lib/apiError";
import type {
	CheckoutPayload,
	CheckoutResponse,
	MyAddress,
	NewAddressPayload,
	NewCardPayload,
} from "../types/checkout";
import type { Card } from "../types/card";
import type { Branch } from "../types/branch";
import type { PaymentMethod } from "../types/paymentMethod";
import type { City } from "../types/city";

export function useCheckout() {
	const navigate = useNavigate();
	const { items, clearCart } = useCartStore();
	const user = useAuthStore((state) => state.user);

	const [direcciones, setDirecciones] = useState<MyAddress[]>([]);
	const [tarjetas, setTarjetas] = useState<Card[]>([]);
	const [sucursales, setSucursales] = useState<Branch[]>([]);
	const [metodosPago, setMetodosPago] = useState<PaymentMethod[]>([]);
	const [ciudades, setCiudades] = useState<City[]>([]);
	const [activePromosMap, setActivePromosMap] = useState<Record<number, ActivePromoProduct>>({});

	const [loading, setLoading] = useState<boolean>(true);
	const [submitting, setSubmitting] = useState<boolean>(false);
	const [savingModal, setSavingModal] = useState<boolean>(false);

	const [entregaDomicilio, setEntregaDomicilio] = useState<boolean>(true);
	const [selectedDireccionId, setSelectedDireccionId] = useState<number | null>(null);
	const [selectedSucursalId, setSelectedSucursalId] = useState<number | null>(null);
	const [observacionesEnvio, setObservacionesEnvio] = useState<string>("");
	const [selectedMetodoPagoId, setSelectedMetodoPagoId] = useState<number | null>(null);
	const [selectedTarjetaId, setSelectedTarjetaId] = useState<number | null>(null);

	const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
	const [isCardModalOpen, setIsCardModalOpen] = useState<boolean>(false);

	const hasClientProfile = Boolean(user?.id_cliente);
	const totals = useMemo(() => calculateCartTotals(items, activePromosMap), [items, activePromosMap]);

	useEffect(() => {
		let active = true;

		async function loadInitialData() {
			try {
				const [dirs, cards, branchList, payMethods, cityList, promosMap] = await Promise.all([
					checkoutService.getMisDirecciones(),
					checkoutService.getMisTarjetas(),
					checkoutService.getSucursales(),
					checkoutService.getMetodosPago(),
					checkoutService.getCiudades(),
					promotionService.getActivePromotionsMap().catch(() => ({})),
				]);

				if (!active) return;

				setDirecciones(dirs);
				setTarjetas(cards);
				setSucursales(branchList);
				setMetodosPago(payMethods);
				setCiudades(cityList);
				setActivePromosMap(promosMap);

				const defaultDir = dirs.find((d) => d.predeterminada) || dirs[0];
				if (defaultDir) setSelectedDireccionId(defaultDir.id_direccion);

				if (branchList.length > 0) setSelectedSucursalId(branchList[0].id_sucursal);
				if (payMethods.length > 0) setSelectedMetodoPagoId(payMethods[0].id_metodo_pago);
				if (cards.length > 0) setSelectedTarjetaId(cards[0].id_tarjeta);
			} catch (err) {
				if (active) {
					toast.error(parseApiError(err, "Error al cargar las opciones del checkout."));
				}
			} finally {
				if (active) {
					setLoading(false);
				}
			}
		}

		void loadInitialData();

		return () => {
			active = false;
		};
	}, []);

	const selectedMetodoPago = useMemo(() => {
		return metodosPago.find((m) => m.id_metodo_pago === selectedMetodoPagoId) || null;
	}, [metodosPago, selectedMetodoPagoId]);

	const handleCreateAddress = useCallback(async (data: NewAddressPayload): Promise<string | null> => {
		setSavingModal(true);
		try {
			const newDir = await checkoutService.crearMiDireccion(data);
			const updatedDirs = await checkoutService.getMisDirecciones();
			setDirecciones(updatedDirs);
			setSelectedDireccionId(newDir.id_direccion);
			setIsAddressModalOpen(false);
			toast.success("Dirección registrada correctamente.");
			return null;
		} catch (err) {
			return parseApiError(err, "No se pudo registrar la dirección.");
		} finally {
			setSavingModal(false);
		}
	}, []);

	const handleCreateCard = useCallback(async (data: NewCardPayload): Promise<string | null> => {
		setSavingModal(true);
		try {
			const newCard = await checkoutService.crearMiTarjeta(data);
			const updatedCards = await checkoutService.getMisTarjetas();
			setTarjetas(updatedCards);
			setSelectedTarjetaId(newCard.id_tarjeta);
			setIsCardModalOpen(false);
			toast.success("Tarjeta registrada correctamente.");
			return null;
		} catch (err) {
			return parseApiError(err, "No se pudo registrar la tarjeta.");
		} finally {
			setSavingModal(false);
		}
	}, []);

	const handleRealizarPedido = useCallback(async () => {
		if (items.length === 0) {
			toast.warning("El carrito de compras está vacío.");
			return;
		}

		if (!hasClientProfile) {
			toast.warning("Debes completar tu perfil fiscal de cliente en Mi Cuenta antes de finalizar la compra.");
			return;
		}

		if (!selectedMetodoPagoId) {
			toast.warning("Debe seleccionar un método de pago.");
			return;
		}

		if (entregaDomicilio && !selectedDireccionId) {
			toast.warning("Debe seleccionar o registrar una dirección de entrega.");
			return;
		}

		if (!entregaDomicilio && !selectedSucursalId) {
			toast.warning("Debe seleccionar una sucursal para el retiro.");
			return;
		}

		if (selectedMetodoPago?.pago_con_tarjeta && !selectedTarjetaId) {
			toast.warning("Este método requiere seleccionar o agregar una tarjeta de crédito/débito.");
			return;
		}

		const payload: CheckoutPayload = {
			items: items.map((item) => ({
				id_producto: item.id_producto,
				cantidad: item.quantity,
			})),
			entrega_domicilio: entregaDomicilio,
			id_direccion_envio: entregaDomicilio ? selectedDireccionId : null,
			id_sucursal: !entregaDomicilio ? selectedSucursalId : null,
			observaciones_envio: entregaDomicilio ? observacionesEnvio.trim() || null : null,
			id_metodo_pago: selectedMetodoPagoId,
			id_tarjeta: selectedMetodoPago?.pago_con_tarjeta ? selectedTarjetaId : null,
		};

		setSubmitting(true);

		try {
			const res: CheckoutResponse = await checkoutService.procesarCheckout(payload);
			clearCart();
			toast.success(`Pedido #${res.pedido.id_pedido} procesado correctamente.`);
			navigate("/checkout/confirmacion", { state: { resultado: res } });
		} catch (err) {
			toast.error(parseApiError(err, "Ocurrió un error al procesar el checkout. Intente de nuevo."));
		} finally {
			setSubmitting(false);
		}
	}, [
		items,
		hasClientProfile,
		selectedMetodoPagoId,
		entregaDomicilio,
		selectedDireccionId,
		selectedSucursalId,
		selectedMetodoPago,
		selectedTarjetaId,
		observacionesEnvio,
		clearCart,
		navigate,
	]);

	return {
		items,
		totals,
		hasClientProfile,
		direcciones,
		tarjetas,
		sucursales,
		metodosPago,
		ciudades,
		loading,
		submitting,
		savingModal,
		entregaDomicilio,
		setEntregaDomicilio,
		selectedDireccionId,
		setSelectedDireccionId,
		selectedSucursalId,
		setSelectedSucursalId,
		observacionesEnvio,
		setObservacionesEnvio,
		selectedMetodoPagoId,
		setSelectedMetodoPagoId,
		selectedTarjetaId,
		setSelectedTarjetaId,
		selectedMetodoPago,
		isAddressModalOpen,
		setIsAddressModalOpen,
		isCardModalOpen,
		setIsCardModalOpen,
		handleCreateAddress,
		handleCreateCard,
		handleRealizarPedido,
	};
}
