import secrets
from django.utils import timezone
from rest_framework import serializers

from apps.facturacion.models import Factura
from apps.pagos.models import DetallesPagoTarjeta, MetodoPago, Pago, Tarjeta


def _generar_codigo_unico(modelo, campo: str, prefijo: str, longitud_total: int) -> str:
    for _ in range(20):
        aleatorio = secrets.token_hex(longitud_total).upper()
        candidato = f"{prefijo}{aleatorio}"[:longitud_total]
        if not modelo.objects.filter(**{campo: candidato}).exists():
            return candidato

    raise serializers.ValidationError({
        campo: f"No se pudo generar un valor único para '{campo}'."
    })


def registrar_pago(cliente, factura: Factura, data: dict):
    hoy = timezone.localdate()
    id_metodo_pago = data.get("id_metodo_pago")

    if not id_metodo_pago:
        raise serializers.ValidationError({
            "id_metodo_pago": "El método de pago es obligatorio."
        })

    metodo_pago = MetodoPago.objects.filter(pk=id_metodo_pago).first()
    if metodo_pago is None:
        raise serializers.ValidationError({
            "id_metodo_pago": "El método de pago indicado no existe."
        })

    codigo_pago = _generar_codigo_unico(Pago, "codigo_pago", "PAG-", 20)

    if metodo_pago.pago_con_tarjeta:
        id_tarjeta = data.get("id_tarjeta")
        if not id_tarjeta:
            raise serializers.ValidationError({
                "id_tarjeta": "La tarjeta es obligatoria cuando el método de pago es con tarjeta."
            })

        tarjeta = Tarjeta.objects.filter(pk=id_tarjeta, id_cliente=cliente).first()
        if tarjeta is None:
            raise serializers.ValidationError({
                "id_tarjeta": "La tarjeta no existe o no pertenece al cliente."
            })

        # Alineado con Tarjeta.clean(): debe vencer después de hoy
        if tarjeta.fecha_vencimiento <= hoy:
            raise serializers.ValidationError({
                "id_tarjeta": "La tarjeta está vencida o vence hoy y no puede utilizarse."
            })

        pago = Pago.objects.create(
            id_factura=factura,
            id_metodo_pago=metodo_pago,
            codigo_pago=codigo_pago,
            monto_pagado=factura.total,
            estado=Pago.COMPLETADO,
        )

        codigo_autorizacion = data.get("codigo_autorizacion")
        if codigo_autorizacion:
            if DetallesPagoTarjeta.objects.filter(codigo_autorizacion=codigo_autorizacion).exists():
                raise serializers.ValidationError({
                    "codigo_autorizacion": "El código de autorización ya existe."
                })
        else:
            codigo_autorizacion = _generar_codigo_unico(
                DetallesPagoTarjeta,
                "codigo_autorizacion",
                "AUT-",
                50,
            )

        detalle_tarjeta = DetallesPagoTarjeta.objects.create(
            id_pago=pago,
            id_tarjeta=tarjeta,
            codigo_autorizacion=codigo_autorizacion,
        )
        return pago, detalle_tarjeta

    pago = Pago.objects.create(
        id_factura=factura,
        id_metodo_pago=metodo_pago,
        codigo_pago=codigo_pago,
        monto_pagado=factura.total,
        estado=Pago.PENDIENTE,
    )
    return pago, None