from django.contrib.auth import get_user_model
from django.core.signing import BadSignature, SignatureExpired
from django.db import transaction, IntegrityError
from django.db.models import ProtectedError, RestrictedError
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.direcciones.models import Direccion
from apps.gestion_empresarial.models import DireccionCliente
from apps.usuarios.emails import decode_verification_token, send_verification_email
from apps.usuarios.serializers import (
    CustomTokenObtainPairSerializer,
    RegistroSerializer,
    UsuarioAllSerializer,
    UsuarioPerfilSerializer,
    MiDireccionWriteSerializer,
    MiPerfilClienteSerializer,
    serialize_mi_direccion,
    UsuarioAvatarUpdateSerializer
)
from core.permissions import IsManagerOnly

CustomUser = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]

# Vistas de soporte
class CreateViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    pass

# El endpoint de registro tiene unicamente el metodo POST permitido, para enviar los datos
class RegistroViewSet(CreateViewSet):
    queryset = CustomUser.objects.all()
    serializer_class = RegistroSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            with transaction.atomic():
                user = serializer.save()
                send_verification_email(user)
        except Exception as exc:
            return Response(
                {"detail": f"No se pudo enviar el correo de confirmación: {exc}"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "mensaje": "Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta.",
                "email": user.email,
                "requiere_verificacion": True,
            },
            status=status.HTTP_201_CREATED,
        )

class VerifyEmailView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = (request.data.get("token") or "").strip()
        if not token:
            return Response(
                {"code": "TOKEN_MISSING", "detail": "Falta el token de verificación."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_id = decode_verification_token(token)
        except SignatureExpired:
            return Response(
                {"code": "TOKEN_EXPIRED", "detail": "El enlace de verificación expiró. Solicita uno nuevo."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except (BadSignature, ValueError):
            return Response(
                {"code": "TOKEN_INVALID", "detail": "El enlace de verificación no es válido."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = CustomUser.objects.filter(pk=user_id).first()
        if not user:
            return Response(
                {"code": "USER_NOT_FOUND", "detail": "No se encontró una cuenta asociada a este enlace."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.is_active:
            return Response(
                {"mensaje": "Tu cuenta ya estaba confirmada. Ya puedes iniciar sesión."},
                status=status.HTTP_200_OK,
            )

        user.is_active = True
        user.save(update_fields=["is_active"])
        return Response(
            {"mensaje": "Cuenta confirmada correctamente. Ya puedes iniciar sesión."},
            status=status.HTTP_200_OK,
        )


class ResendVerificationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = (request.data.get("email") or "").strip().lower()
        if not email:
            return Response(
                {"detail": "Debes ingresar tu correo electrónico."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = CustomUser.objects.filter(email__iexact=email).first()
        if not user:
            return Response(
                {"detail": "No existe una cuenta registrada con ese correo electrónico."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.is_active:
            return Response(
                {"detail": "Esta cuenta ya está confirmada. Puedes iniciar sesión directamente."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            send_verification_email(user)
        except Exception as exc:
            return Response(
                {"detail": f"No se pudo reenviar el correo: {exc}"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {"mensaje": f"Se ha enviado un nuevo enlace de confirmación a {user.email}."},
            status=status.HTTP_200_OK,
        )


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UsuarioPerfilSerializer(request.user).data, status=status.HTTP_200_OK)

    def patch(self, request):
        serializer = UsuarioAvatarUpdateSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            UsuarioPerfilSerializer(request.user).data,
            status=status.HTTP_200_OK,
        )

# Este metodo pensado para el administrador hacer todo el CRUD de usuarios
class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.order_by("username", "id")
    serializer_class = UsuarioAllSerializer
    # Permiso para que solo el GEN pueda crear o modificar cuentas de staff y asignar vendedor + sucursal
    permission_classes = [permissions.IsAuthenticated, IsManagerOnly]

class MiPerfilClienteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cliente = request.user.cliente
        if not cliente:
            return Response(
                {
                    "perfil": None,
                    "usuario": UsuarioPerfilSerializer(request.user).data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "perfil": MiPerfilClienteSerializer(cliente).data,
                "usuario": UsuarioPerfilSerializer(request.user).data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        if request.user.cliente:
            return Response(
                {"detail": "Tu cuenta ya tiene un perfil de cliente asociado. Usa PATCH para actualizarlo."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payload = request.data.copy()
        if request.user.email and not payload.get("correo"):
            payload["correo"] = request.user.email

        serializer = MiPerfilClienteSerializer(data=payload)
        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            cliente = serializer.save(estado=True)
            request.user.cliente = cliente
            request.user.save(update_fields=["cliente"])

        return Response(
            {
                "mensaje": "Perfil de cliente guardado y vinculado correctamente.",
                "perfil": MiPerfilClienteSerializer(cliente).data,
                "usuario": UsuarioPerfilSerializer(request.user).data,
            },
            status=status.HTTP_201_CREATED,
        )

    def patch(self, request):
        cliente = request.user.cliente
        if not cliente:
            return Response(
                {"detail": "Aún no tienes un perfil de cliente registrado."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = MiPerfilClienteSerializer(cliente, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        cliente = serializer.save()

        return Response(
            {
                "mensaje": "Perfil de cliente actualizado correctamente.",
                "perfil": MiPerfilClienteSerializer(cliente).data,
                "usuario": UsuarioPerfilSerializer(request.user).data,
            },
            status=status.HTTP_200_OK,
        )


class MiDireccionListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cliente = request.user.cliente
        if not cliente:
            return Response([], status=status.HTTP_200_OK)

        relaciones = (
            DireccionCliente.objects.filter(id_cliente=cliente)
            .select_related("id_direccion__id_ciudad__id_departamento__id_pais")
            .order_by("-predeterminada", "id_direccion_cliente")
        )
        return Response([serialize_mi_direccion(r) for r in relaciones], status=status.HTTP_200_OK)

    def post(self, request):
        cliente = request.user.cliente
        if not cliente:
            return Response(
                {"detail": "Completa primero tu perfil de cliente antes de agregar direcciones."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = MiDireccionWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            has_existing = DireccionCliente.objects.filter(id_cliente=cliente).exists()
            es_predeterminada = data["predeterminada"] or not has_existing

            if es_predeterminada:
                DireccionCliente.objects.filter(id_cliente=cliente, predeterminada=True).update(
                    predeterminada=False
                )

            direccion = Direccion.objects.create(
                id_ciudad=data["id_ciudad"],
                calle=data["calle"],
                referencias=data.get("referencias"),
            )
            rel = DireccionCliente.objects.create(
                id_cliente=cliente,
                id_direccion=direccion,
                predeterminada=es_predeterminada,
            )

        rel = DireccionCliente.objects.select_related(
            "id_direccion__id_ciudad__id_departamento__id_pais"
        ).get(pk=rel.pk)
        return Response(serialize_mi_direccion(rel), status=status.HTTP_201_CREATED)


class MiDireccionDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _get_relation(self, request, pk: int):
        if not request.user.cliente:
            return None
        return (
            DireccionCliente.objects.filter(pk=pk, id_cliente=request.user.cliente)
            .select_related("id_direccion__id_ciudad__id_departamento__id_pais")
            .first()
        )

    def patch(self, request, pk: int):
        rel = self._get_relation(request, pk)
        if not rel:
            return Response({"detail": "Dirección no encontrada."}, status=status.HTTP_404_NOT_FOUND)

        serializer = MiDireccionWriteSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            direccion = rel.id_direccion
            if "id_ciudad" in data:
                direccion.id_ciudad = data["id_ciudad"]
            if "calle" in data:
                direccion.calle = data["calle"]
            if "referencias" in data:
                direccion.referencias = data["referencias"]
            direccion.save()

            if "predeterminada" in data:
                if data["predeterminada"]:
                    DireccionCliente.objects.filter(
                        id_cliente=request.user.cliente, predeterminada=True
                    ).exclude(pk=rel.pk).update(predeterminada=False)
                rel.predeterminada = data["predeterminada"]
                rel.save(update_fields=["predeterminada"])

        rel.refresh_from_db()
        return Response(serialize_mi_direccion(rel), status=status.HTTP_200_OK)

    def delete(self, request, pk: int):
        rel = self._get_relation(request, pk)
        if not rel:
            return Response({"detail": "Dirección no encontrada."}, status=status.HTTP_404_NOT_FOUND)

        was_default = rel.predeterminada
        direccion = rel.id_direccion

        try:
            with transaction.atomic():
                rel.delete()
                direccion.delete()

                if was_default:
                    fallback = (
                        DireccionCliente.objects.filter(id_cliente=request.user.cliente)
                        .order_by("id_direccion_cliente")
                        .first()
                    )
                    if fallback:
                        fallback.predeterminada = True
                        fallback.save(update_fields=["predeterminada"])
        except (ProtectedError, RestrictedError, IntegrityError):
            return Response(
                {"detail": "No puedes eliminar esta dirección porque está asociada a un pedido o envío."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(status=status.HTTP_204_NO_CONTENT)