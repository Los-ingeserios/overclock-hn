import re

from django.utils import timezone
from rest_framework import serializers
from apps.gestion_empresarial.models import (
    Cliente,
    DireccionCliente,
    Vendedor,
    Sucursal)

from apps.direcciones.serializers import DireccionSerializer
from apps.facturacion.serializers import FacturaSerializer

PHONE_REGEX = re.compile(r"^\+?[\d\s\-()]{8,20}$")

def validar_telefono(value: str) -> str:
    clean = value.strip()
    digits = re.sub(r"\D", "", clean)
    if not PHONE_REGEX.fullmatch(clean) or not (8 <= len(digits) <= 15):
        raise serializers.ValidationError(
            "El número de teléfono no es válido (usa entre 8 y 15 dígitos, ej. +504 9812-3456)."
        )
    return clean

class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = [
            "id_cliente",
            "dni",
            "rtn",
            "primer_nombre",
            "segundo_nombre",
            "primer_apellido",
            "segundo_apellido",
            "fecha_nacimiento",
            "telefono",
            "correo",
            "fecha_registro",
            "razon_social",
            "estado",
        ]
        read_only_fields = ["id_cliente", "fecha_registro"]

    def validate_fecha_nacimiento(self, value):
        hoy = timezone.localdate()
        edad = hoy.year - value.year - ((hoy.month, hoy.day) < (value.month, value.day))
        if edad < 18:
            raise serializers.ValidationError("El cliente debe tener al menos 18 años.")
        return value

     # Validacion para telefono con expresion regular
    def validate_telefono(self, value):
        return validar_telefono(value)

class DireccionClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = DireccionCliente
        fields = [
            "id_direccion_cliente",
            "id_direccion",
            "id_cliente",
            "predeterminada",
        ]
        read_only_fields = ["id_direccion_cliente"]

# Clase Serializer que hereda del serializer original para la tabla intermedia direcciones_clientes
# Unicamente se sobreescribe el atributo fields para escoger los campos requeridos
class SoloDireccionClienteSerializer(serializers.ModelSerializer):
    id_direccion = DireccionSerializer(read_only=True)

    class Meta:
        model = DireccionCliente
        fields = [
            "id_direccion",
            "predeterminada",
        ]
        read_only_fields = ["predeterminada"]

# Clase pensada para la administracion, mostrando las direcciones registradas del cliente y sus facturas
class ClienteHistorialSerializer(ClienteSerializer):
    direcciones_clientes = SoloDireccionClienteSerializer(many=True, read_only=True)
    facturas = FacturaSerializer(many=True, read_only=True)

    class Meta(ClienteSerializer.Meta):
        fields = ClienteSerializer.Meta.fields + ["get_nombre_completo", "direcciones_clientes", "facturas"]

class VendedorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendedor
        fields = [
            "id_vendedor",
            "dni",
            "primer_nombre",
            "segundo_nombre",
            "primer_apellido",
            "segundo_apellido",
            "fecha_contratacion",
            "fecha_nacimiento",
            "telefono",
            "estado",
        ]
        read_only_fields = ["id_vendedor"]

    def validate_fecha_contratacion(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "La fecha de contratación no puede ser futura."
            )
        return value

    def validate_fecha_nacimiento(self, value):
        hoy = timezone.localdate()
        edad = hoy.year - value.year - ((hoy.month, hoy.day) < (value.month, value.day))
        if edad < 18:
            raise serializers.ValidationError("El vendedor debe tener al menos 18 años.")
        return value

    # Validacion para telefono con expresion regular
    def validate_telefono(self, value):
        return validar_telefono(value)

class SucursalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sucursal
        fields = [
            "id_sucursal",
            "id_direccion",
            "rtn",
            "correo",
            "hora_apertura",
            "hora_cierre",
            "telefono",
            "fecha_inauguracion",
            "estado",
        ]
        read_only_fields = ["id_sucursal"]

    # Validacion para telefono con expresion regular
    def validate_telefono(self, value):
        return validar_telefono(value)

    def validate(self, attrs):
        hora_apertura = attrs.get(
            "hora_apertura",
            getattr(self.instance, "hora_apertura", None),
        )
        hora_cierre = attrs.get(
            "hora_cierre",
            getattr(self.instance, "hora_cierre", None),
        )

        if hora_apertura and hora_cierre and hora_cierre <= hora_apertura:
            raise serializers.ValidationError(
                {"hora_cierre": "La hora de cierre debe ser mayor que la hora de apertura."}
            )
        return attrs
