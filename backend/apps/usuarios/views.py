from django.contrib.auth import get_user_model
from django.core.signing import BadSignature, SignatureExpired
from django.db import transaction
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.usuarios.emails import decode_verification_token, send_verification_email
from apps.usuarios.serializers import (
    CustomTokenObtainPairSerializer,
    RegistroSerializer,
    UsuarioAllSerializer,
    UsuarioPerfilSerializer,
)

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

# Este metodo pensado para el administrador hacer todo el CRUD de usuarios
class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.order_by("username", "id")
    serializer_class = UsuarioAllSerializer
    permission_classes = [permissions.IsAdminUser]
