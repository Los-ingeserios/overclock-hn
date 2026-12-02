import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore, calculateCartTotals } from "../store/useCartStore";
import { checkoutService } from "../services/checkoutService";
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

	const [direcciones, setDirecciones] = useState<MyAddress[]>([]);
	const [tarjetas, setTarjetas] = useState<Card[]>([]);
	const [sucursales, setSucursales] = useState<Branch[]>([]);
	const [metodosPago, setMetodosPago] = useState<PaymentMethod[]>([]);
	const [ciudades, setCiudades] = useState<City[]>([]);

	const [loading, setLoading] = useState<boolean>(true);
	const [submitting, setSubmitting] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	// Form State
	const [entregaDomicilio, setEntregaDomicilio] = useState<boolean>(true);
	const [selectedDireccionId, setSelectedDireccionId] = useState<number | null>(null);
	const [selectedSucursalId, setSelectedSucursalId] = useState<number | null>(null);
	const [observacionesEnvio, setObservacionesEnvio] = useState<string>("");
	const [selectedMetodoPagoId, setSelectedMetodoPagoId] = useState<number | null>(null);
	const [selectedTarjetaId, setSelectedTarjetaId] = useState<number | null>(null);

	// Modals
	const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
	const [isCardModalOpen, setIsCardModalOpen] = useState<boolean>(false);

	const totals = useMemo(() => calculateCartTotals(items), [items]);

	const loadInitialData = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const [dirs, cards, branchList, payMethods, cityList] = await Promise.all([
				checkoutService.getMisDirecciones(),
				checkoutService.getMisTarjetas(),
				checkoutService.getSucursales(),
				checkoutService.getMetodosPago(),
				checkoutService.getCiudades(),
			]);

			setDirecciones(dirs);
			setTarjetas(cards);
			setSucursales(branchList);
			setMetodosPago(payMethods);
			setCiudades(cityList);

			// Auto select defaults
			const defaultDir = dirs.find((d) => d.predeterminada) || dirs[0];
			if (defaultDir) setSelectedDireccionId(defaultDir.id_direccion);

			if (branchList.length > 0) setSelectedSucursalId(branchList[0].id_sucursal);

			const defaultPayMethod = payMethods[0];
			if (defaultPayMethod) setSelectedMetodoPagoId(defaultPayMethod.id_metodo_pago);

			if (cards.length > 0) setSelectedTarjetaId(cards[0].id_tarjeta);
		} catch (err) {
			setError(parseApiError(err, "Error al cargar las opciones del checkout. Se cargaron valores estándar."));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		loadInitialData();
	}, [loadInitialData]);

	const selectedMetodoPago = useMemo(() => {
		return metodosPago.find((m) => m.id_metodo_pago === selectedMetodoPagoId) || metodosPago[0] || null;
	}, [metodosPago, selectedMetodoPagoId]);

	const handleCreateAddress = async (data: NewAddressPayload) => {
		try {
			const newDir = await checkoutService.crearMiDireccion(data);
			const updatedDirs = await checkoutService.getMisDirecciones();
			setDirecciones(updatedDirs);
			setSelectedDireccionId(newDir.id_direccion);
			setIsAddressModalOpen(false);
			return true;
		} catch (err) {
			setError(parseApiError(err, "No se pudo registrar la dirección."));
			return false;
		}
	};

	const handleCreateCard = async (data: NewCardPayload) => {
		try {
			const newCard = await checkoutService.crearMiTarjeta(data);
			const updatedCards = await checkoutService.getMisTarjetas();
			setTarjetas(updatedCards);
			setSelectedTarjetaId(newCard.id_tarjeta);
			setIsCardModalOpen(false);
			return true;
		} catch (err) {
			setError(parseApiError(err, "No se pudo registrar la tarjeta."));
			return false;
		}
	};

	const handleRealizarPedido = async () => {
		if (items.length === 0) {
			setError("El carrito de compras está vacío.");
			return;
		}

		if (!selectedMetodoPagoId) {
			setError("Debe seleccionar un método de pago.");
			return;
		}

		if (entregaDomicilio && !selectedDireccionId) {
			setError("Debe seleccionar o registrar una dirección de entrega.");
			return;
		}

		if (!entregaDomicilio && !selectedSucursalId) {
			setError("Debe seleccionar una sucursal para el retiro.");
			return;
		}

		if (selectedMetodoPago?.pago_con_tarjeta && !selectedTarjetaId) {
			setError("Este método requiere seleccionar o agregar una tarjeta de crédito/débito.");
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
			observaciones_envio: observacionesEnvio.trim() || null,
			id_metodo_pago: selectedMetodoPagoId,
			id_tarjeta: selectedMetodoPago?.pago_con_tarjeta ? selectedTarjetaId : null,
		};

		setSubmitting(true);
		setError(null);

		try {
			const res: CheckoutResponse = await checkoutService.procesarCheckout(payload);
			clearCart();
			navigate("/checkout/confirmacion", { state: { resultado: res } });
		} catch (err) {
			setError(parseApiError(err, "Ocurrió un error al procesar el checkout. Intente de nuevo."));
		} finally {
			setSubmitting(false);
		}
	};

	return {
		items,
		totals,
		direcciones,
		tarjetas,
		sucursales,
		metodosPago,
		ciudades,
		loading,
		submitting,
		error,
		setError,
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
