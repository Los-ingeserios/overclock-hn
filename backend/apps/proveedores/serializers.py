from rest_framework import serializers
from apps.proveedores.models import Proveedor
from core.validators import validar_telefono

class ProveedorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proveedor
        fields = [
            "id_proveedor", 
            "id_direccion",
            "rtn" , 
            "nombre",
            "telefono",
            "correo",
            "estado"
        ]
        read_only_fields = ["id_proveedor"]

        def validate_telefono(self, value):
            return validar_telefono(value)
        