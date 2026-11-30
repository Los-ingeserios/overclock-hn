import secrets
from rest_framework import serializers

from apps.gestion_empresarial.models import DireccionCliente
from apps.pedidos.models import Envio, Pedido, Repartidor


def _generar_numero_guia() -> str:
    for _ in range(20):
        guia = f"GUI-{secrets.token_hex(8).upper()}"[:20]
        if not Envio.objects.filter(numero_guia=guia).exists():
            return guia

    raise serializers.ValidationError({
        "numero_guia": "No se pudo generar un número de guía único."
    })


def registrar_envio_si_aplica(
    pedido: Pedido,
    direccion_cliente: DireccionCliente | None,
    data: dict,
) -> Envio | None:
    entrega_domicilio = bool(data.get("entrega_domicilio", False))
    if not entrega_domicilio:
        return None

    if direccion_cliente is None:
        raise serializers.ValidationError({
            "id_direccion": "Se requiere una dirección válida para registrar el envío a domicilio."
        })

    id_repartidor = data.get("id_repartidor")
    if id_repartidor is not None:
        repartidor = Repartidor.objects.filter(pk=id_repartidor, estado=True).first()
        if repartidor is None:
            raise serializers.ValidationError({
                "id_repartidor": "El repartidor indicado no existe o no está activo."
            })
    else:
        repartidor = Repartidor.objects.filter(estado=True).order_by("id_repartidor").first()
        if repartidor is None:
            raise serializers.ValidationError({
                "repartidor": "No hay repartidores activos disponibles para asignar el envío."
            })

    numero_guia = _generar_numero_guia()
    observaciones = data.get("observaciones")

    envio = Envio.objects.create(
        id_pedido=pedido,
        id_repartidor=repartidor,
        id_direccion=direccion_cliente.id_direccion,
        numero_guia=numero_guia,
        observaciones=observaciones,
        estado=Envio.EstadoEnvio.EN_PREPARACION,
    )
    return envio