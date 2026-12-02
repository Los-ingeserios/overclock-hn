# apps/checkout/validators.py
from dataclasses import dataclass

from django.utils import timezone

from apps.gestion_empresarial.models import (
    Cliente,
    DireccionCliente,
    Sucursal,
    Vendedor,
)
from apps.pagos.models import MetodoPago, Tarjeta

from .exceptions import CheckoutError


@dataclass(frozen=True)
class CheckoutContext:
    cliente: Cliente
    direccion_cliente: DireccionCliente | None
    metodo_pago: MetodoPago
    tarjeta: Tarjeta | None
    sucursal: Sucursal | None
    vendedor: Vendedor | None


def validar_cliente_activo(usuario) -> Cliente:
    cliente = getattr(usuario, "cliente", None)

    if cliente is None and getattr(usuario, "email", None):
        cliente = Cliente.objects.filter(correo__iexact=usuario.email).first()

    if cliente is None or not cliente.estado:
        raise CheckoutError(
            "El usuario no tiene un perfil de cliente activo asociado.",
            field="cliente",
            code="cliente_no_encontrado",
        )

    return cliente


def validar_direccion_envio(cliente: Cliente, data: dict) -> DireccionCliente | None:
    if not data.get("entrega_domicilio", False):
        return None

    id_direccion = data.get("id_direccion_envio")
    if not id_direccion:
        raise CheckoutError(
            "Este campo es obligatorio cuando se selecciona entrega a domicilio.",
            field="id_direccion_envio",
            code="direccion_requerida",
        )

    direccion_cliente = (
        DireccionCliente.objects.select_related("id_direccion", "id_direccion__id_ciudad")
        .filter(id_cliente=cliente, id_direccion=id_direccion)
        .first()
    )
    if direccion_cliente is None:
        raise CheckoutError(
            "La dirección indicada no existe o no pertenece al cliente.",
            field="id_direccion_envio",
            code="direccion_invalida",
        )

    return direccion_cliente


def validar_metodo_pago_y_tarjeta(cliente: Cliente, data: dict) -> tuple[MetodoPago, Tarjeta | None]:
    metodo_pago = MetodoPago.objects.filter(pk=data["id_metodo_pago"]).first()
    if metodo_pago is None:
        raise CheckoutError(
            "El método de pago seleccionado no existe.",
            field="id_metodo_pago",
            code="metodo_pago_invalido",
        )

    if not metodo_pago.pago_con_tarjeta:
        return metodo_pago, None

    id_tarjeta = data.get("id_tarjeta")
    if not id_tarjeta:
        raise CheckoutError(
            "La tarjeta es obligatoria para el método de pago seleccionado.",
            field="id_tarjeta",
            code="tarjeta_requerida",
        )

    tarjeta = Tarjeta.objects.filter(pk=id_tarjeta, id_cliente=cliente).first()
    if tarjeta is None:
        raise CheckoutError(
            "La tarjeta no existe o no pertenece al cliente.",
            field="id_tarjeta",
            code="tarjeta_invalida",
        )

    if tarjeta.fecha_vencimiento <= timezone.localdate():
        raise CheckoutError(
            "La tarjeta está vencida o vence hoy y no puede utilizarse.",
            field="id_tarjeta",
            code="tarjeta_vencida",
        )

    return metodo_pago, tarjeta


def validar_sucursal(data: dict) -> Sucursal | None:
    if data.get("entrega_domicilio", False):
        return None

    id_sucursal = data.get("id_sucursal")
    if id_sucursal is None:
        raise CheckoutError(
            "Debe indicar la sucursal donde se retirará el pedido.",
            field="id_sucursal",
            code="sucursal_requerida",
        )

    sucursal = Sucursal.objects.filter(pk=id_sucursal, estado=True).first()
    if sucursal is None:
        raise CheckoutError(
            "La sucursal indicada no existe o no está activa.",
            field="id_sucursal",
            code="sucursal_invalida",
        )
    return sucursal


def obtener_vendedor(usuario) -> Vendedor | None:
    vendedor = getattr(usuario, "vendedor", None)
    if vendedor is not None and not vendedor.estado:
        raise CheckoutError(
            "El vendedor asociado al usuario no está activo.",
            field="vendedor",
            code="vendedor_inactivo",
        )
    return vendedor


def validar_checkout(usuario, data: dict) -> CheckoutContext:
    cliente = validar_cliente_activo(usuario)
    direccion_cliente = validar_direccion_envio(cliente, data)
    metodo_pago, tarjeta = validar_metodo_pago_y_tarjeta(cliente, data)
    sucursal = validar_sucursal(data)
    vendedor = obtener_vendedor(usuario)

    return CheckoutContext(
        cliente=cliente,
        direccion_cliente=direccion_cliente,
        metodo_pago=metodo_pago,
        tarjeta=tarjeta,
        sucursal=sucursal,
        vendedor=vendedor,
    )