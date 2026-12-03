from django.utils import timezone
from rest_framework import serializers

from apps.garantias.models import Garantia


def _validar_fechas_garantia(instance, attrs):
    fecha_inicio = (
        instance.fecha_inicio if instance else timezone.localdate()
    )
    fecha_vencimiento = attrs.get(
        "fecha_vencimiento",
        instance.fecha_vencimiento if instance else None,
    )

    if fecha_inicio and fecha_vencimiento and fecha_vencimiento < fecha_inicio:
        raise serializers.ValidationError(
            {
                "fecha_vencimiento": (
                    "La fecha de vencimiento no puede ser anterior a la fecha de inicio de la garantía."
                )
            }
        )


class GarantiasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Garantia
        fields = [
            "id_garantia",
            "id_cliente",
            "id_producto",
            "fecha_inicio",
            "fecha_vencimiento",
            "estado",
        ]
        read_only_fields = ["id_garantia", "fecha_inicio"]

    def validate(self, attrs):
        _validar_fechas_garantia(self.instance, attrs)
        return attrs


class GarantiaUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Garantia
        fields = [
            "id_garantia",
            "id_cliente",
            "id_producto",
            "fecha_inicio",
            "fecha_vencimiento",
            "estado",
        ]
        read_only_fields = ["id_garantia", "id_cliente", "id_producto", "fecha_inicio"]

    def validate(self, attrs):
        _validar_fechas_garantia(self.instance, attrs)
        return attrs