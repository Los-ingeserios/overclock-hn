from rest_framework import serializers
from apps.garantias.models import Garantia

class GarantiasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Garantia
        fields = [
            "id_garantia", 
            "id_cliente",
            "id_producto", 
            "fecha_inicio", 
            "fecha_vencimiento", 
            "estado"
        ]
        read_only_fields = ["id_garantia", "fecha_inicio"]

    def validate(self, attrs):
        instance = self.instance

        fecha_inicio = attrs.get(
            "fecha_inicio",
            instance.fecha_inicio if instance else None
        )

        fecha_vencimiento = attrs.get(
            "fecha_vencimiento",
            instance.fecha_vencimiento if instance else None
        )

        if fecha_inicio and fecha_vencimiento and fecha_vencimiento < fecha_inicio:
            raise serializers.ValidationError(
                {
                    "error": (
                        "La fecha de vencimiento no puede ser antes que la fecha de inicio"
                    )   
                }
            )

        return attrs

# Esta clase esta destinada solamente a la actualizar de los campos necesarios de una garantia
class GarantiaUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Garantia
        fields = [
            "fecha_inicio",
            "fecha_vencimiento",
            "estado"
        ]
        read_only_fields = ["fecha_inicio"]

    def validate(self, attrs):
        instance = self.instance

        fecha_inicio = attrs.get(
            "fecha_inicio",
            instance.fecha_inicio if instance else None
        )

        fecha_vencimiento = attrs.get(
            "fecha_vencimiento",
            instance.fecha_vencimiento if instance else None
        )

        if fecha_inicio and fecha_vencimiento and fecha_inicio > fecha_vencimiento:
            raise serializers.ValidationError(
                {
                    "fecha_vencimiento": "La fecha de vencimiento no puede ser anterior a la fecha de inicio de la garantia"
                }
            )
        return attrs
