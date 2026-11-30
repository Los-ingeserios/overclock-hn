from rest_framework import serializers
from apps.direcciones.models import DireccionCliente


def validar_cliente_activo(usuario):
    cliente = getattr(usuario, "cliente", None)
    if cliente is None or not cliente.estado:
        raise serializers.ValidationError({
            "cliente": "El usuario no tiene un perfil de cliente activo asociado."
        })
    return cliente


def validar_direccion_envio(cliente, data: dict):
    entrega_domicilio = data.get("entrega_domicilio", False)
    id_direccion = data.get("id_direccion")

    if not entrega_domicilio:
        return None

    if not id_direccion:
        raise serializers.ValidationError({
            "id_direccion": "Este campo es obligatorio cuando se selecciona entrega a domicilio."
        })

    direccion_cliente = (
        DireccionCliente.objects.select_related("direccion")
        .filter(cliente=cliente, direccion_id=id_direccion)
        .first()
    )

    if direccion_cliente is None:
        raise serializers.ValidationError({
            "id_direccion": "La dirección indicada no existe o no pertenece al cliente."
        })

    return direccion_cliente