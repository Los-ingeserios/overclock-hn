import secrets

from django.db.models import Count, Q

from apps.gestion_empresarial.models import DireccionCliente
from apps.pedidos.models import Envio, Pedido, Repartidor

from .exceptions import CheckoutError, SinRepartidoresError

ESTADOS_ENVIO_ACTIVOS = (
    Envio.EstadoEnvio.EN_PREPARACION,
    Envio.EstadoEnvio.EN_CAMINO,
)


def _generar_numero_guia() -> str:
    return f"GUI-{secrets.token_hex(8).upper()}"


def _seleccionar_repartidor() -> Repartidor:
    repartidor = (
        Repartidor.objects.filter(estado=True)
        .filter(Q(id_empresa__isnull=True) | Q(id_empresa__estado=True))
        .annotate(
            envios_activos=Count("envios", filter=Q(envios__estado__in=ESTADOS_ENVIO_ACTIVOS))
        )
        .order_by("envios_activos", "id_repartidor")
        .first()
    )

    if repartidor is None:
        raise SinRepartidoresError("No hay repartidores disponibles para asignar el envío.")

    return repartidor


def registrar_envio_si_aplica(
    pedido: Pedido,
    direccion_cliente: DireccionCliente | None,
    entrega_domicilio: bool,
    observaciones: str | None,
) -> Envio | None:
    if not entrega_domicilio:
        return None

    if direccion_cliente is None:
        raise CheckoutError(
            "Se requiere una dirección válida para el envío a domicilio.",
            field="id_direccion_envio",
            code="direccion_requerida",
        )

    return Envio.objects.create(
        id_pedido=pedido,
        id_repartidor=_seleccionar_repartidor(),
        id_direccion=direccion_cliente.id_direccion,
        numero_guia=_generar_numero_guia(),
        observaciones=observaciones or None,
        estado=Envio.EstadoEnvio.EN_PREPARACION,
    )