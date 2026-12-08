from typing import Any

from rest_framework import exceptions, serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from datetime import date

from apps.direcciones.models import Ciudad, Direccion
from apps.gestion_empresarial.models import Cliente, DireccionCliente

# Se toma el usuario actual con el metodo get_user_model()
# Esto permite evitar errores si a futuro se usa otro modelo de usuario
CustomUsuario = get_user_model()

class UsuarioPerfilSerializer(serializers.ModelSerializer):
    id_cliente = serializers.IntegerField(source="cliente_id", read_only=True)
    id_vendedor = serializers.IntegerField(source="vendedor_id", read_only=True)
    id_sucursal = serializers.IntegerField(source="sucursal_id", read_only=True)

    class Meta:
        model = CustomUsuario
        fields = ["id", "username", "email", "date_joined", "url_img", "is_admin", "rol_admin", "is_active", "id_cliente", "id_vendedor", "id_sucursal"]
        read_only_fields = fields

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        identificador = attrs.get(self.username_field, "").strip()
        password = attrs.get("password", "")

        user = (
            CustomUsuario.objects.filter(username__iexact=identificador).first()
            or CustomUsuario.objects.filter(email__iexact=identificador).first()
        )

        if user is None or not user.check_password(password):
            raise exceptions.AuthenticationFailed(
                {"code": "INVALID_CREDENTIALS", "detail": "Usuario o contraseña incorrectos."}
            )

        if not user.is_active:
            raise exceptions.PermissionDenied(
                {
                    "code": "EMAIL_NOT_VERIFIED",
                    "detail": "Debes confirmar tu correo electrónico antes de iniciar sesión.",
                }
            )

        attrs[self.username_field] = user.username
        data = super().validate(attrs)
        data["usuario"] = UsuarioPerfilSerializer(user).data
        return data

class RegistroSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True, max_length=100)
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if CustomUsuario.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("Ya existe una cuenta registrada con este correo.")
        return normalized

    def create(self, validated_data):
        password = validated_data.pop("password")
        # Se crea inactivo hasta confirmar el enlace enviado por SMTP
        user = CustomUsuario(is_active=False, is_admin=False, **validated_data)
        user.set_password(password)
        user.save()
        return user

    class Meta:
        model = CustomUsuario
        fields = ["id", "username", "email", "password"]
        # Esta linea especifica que el usuario no pueda ver la contrasena despues de crearla
        extra_kwargs = {"password": {"write_only": True}}

class UsuarioAllSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    def validate(self, attrs):
        is_admin = attrs.get("is_admin", getattr(self.instance, "is_admin", False))
        rol_admin = attrs.get("rol_admin", getattr(self.instance, "rol_admin", None))

        if not is_admin:
            attrs["rol_admin"] = None
            attrs["vendedor"] = None
            attrs["sucursal"] = None
        elif not rol_admin:
            raise serializers.ValidationError(
                {"rol_admin": "Todo usuario administrativo debe tener un rol asignado (EMPL, SUP o GEN)."}
            )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        if not password:
            raise serializers.ValidationError({"password": "La contraseña es requerida al crear un usuario."})
        user = CustomUsuario(**validated_data)
        user.set_password(password)
        user.save()
        return user

    # Actualiza todos los campos
    def update(self, instance, validated_data):
        instance.username = validated_data.get("username", instance.username)
        instance.email = validated_data.get("email", instance.email)
        instance.url_img = validated_data.get("url_img", instance.url_img)
        instance.is_admin = validated_data.get("is_admin", instance.is_admin)
        instance.rol_admin = validated_data.get("rol_admin", instance.rol_admin)
        instance.vendedor = validated_data.get("vendedor", instance.vendedor)
        instance.sucursal = validated_data.get("sucursal", instance.sucursal)
        instance.is_active = validated_data.get("is_active", instance.is_active)

        if validated_data.get("password"):
            # Llamada al metodo de usuario, debido a que se trata de una instancia de este
            instance.set_password(validated_data["password"])

        instance.save()
        return instance

    class Meta:
        model = CustomUsuario
        fields = [
            "id",
            "username",
            "email",
            "password",
            "date_joined",
            "url_img",
            "is_admin",
            "rol_admin",
            "is_active",
            "vendedor",
            "sucursal"
        ]
        extra_kwargs = {
            "password": {"write_only": True},
            "date_joined": {"read_only": True},
            "cliente": {"read_only": True},
        }

class MiPerfilClienteSerializer(serializers.ModelSerializer):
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
            "razon_social",
            "fecha_registro",
        ]
        read_only_fields = ["id_cliente", "fecha_registro"]

    def validate_dni(self, value):
        clean = value.strip()
        if len(clean) != 13 or not clean.isdigit():
            raise serializers.ValidationError("El DNI debe tener exactamente 13 dígitos numéricos.")
        return clean

    def validate_rtn(self, value):
        if value is None or value.strip() == "":
            return None
        clean = value.strip()
        if len(clean) != 14 or not clean.isdigit():
            raise serializers.ValidationError("El RTN debe tener exactamente 14 dígitos numéricos.")
        return clean

    def validate_fecha_nacimiento(self, value):
        if date.today().year - value.year < 18:
            raise serializers.ValidationError("Debes ser mayor de 18 años para registrarte como cliente.")
        return value

    def validate(self, attrs):
        for optional_field in ("segundo_nombre", "segundo_apellido", "razon_social"):
            if optional_field in attrs and isinstance(attrs[optional_field], str):
                attrs[optional_field] = attrs[optional_field].strip() or None
        return attrs


class MiDireccionWriteSerializer(serializers.Serializer):
    id_ciudad = serializers.PrimaryKeyRelatedField(queryset=Ciudad.objects.all())
    calle = serializers.CharField(max_length=100, trim_whitespace=True)
    referencias = serializers.CharField(
        max_length=500, required=False, allow_blank=True, allow_null=True, trim_whitespace=True
    )
    predeterminada = serializers.BooleanField(default=False)

    def validate_referencias(self, value):
        return value or None


def serialize_mi_direccion(rel: DireccionCliente) -> dict:
    direccion: Direccion = rel.id_direccion
    ciudad = direccion.id_ciudad
    departamento = ciudad.id_departamento if ciudad else None
    pais = departamento.id_pais if departamento else None

    return {
        "id_direccion_cliente": rel.id_direccion_cliente,
        "id_direccion": direccion.id_direccion,
        "id_ciudad": direccion.id_ciudad_id,
        "ciudad_nombre": ciudad.nombre if ciudad else None,
        "departamento_nombre": departamento.nombre if departamento else None,
        "pais_nombre": pais.nombre if pais else None,
        "calle": direccion.calle,
        "referencias": direccion.referencias,
        "predeterminada": rel.predeterminada,
    }

class UsuarioAvatarUpdateSerializer(serializers.ModelSerializer):
    url_img = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    class Meta:
        model = CustomUsuario
        fields = ["url_img"]

    def validate_url_img(self, value):
        if value is None:
            return None
        clean = value.strip()
        if not clean:
            return None
        if not (clean.startswith("http://") or clean.startswith("https://")):
            raise serializers.ValidationError(
                "La URL de la imagen debe comenzar con http:// o https://"
            )
        return clean