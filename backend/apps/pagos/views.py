from rest_framework import permissions, viewsets

from apps.pagos.models import MetodoPago, Pago, Tarjeta
from apps.pagos.serializers import (
    MetodosPagoSerializer,
    PagoSerializer,
    TarjetaSerializer,
)
from core.permissions import (
    IsAdminOrRegisteredUser,
    IsEmployeeOrManagerOrSupervisor,
    IsManagerOrSupervisor,
)


class IsClientForCardWrite(permissions.BasePermission):
    message = "Solo los clientes con perfil registrado pueden administrar sus tarjetas."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user.is_admin or request.user.cliente_id)
        return bool(not request.user.is_admin and request.user.cliente_id)


class TarjetaViewSet(viewsets.ModelViewSet):
    queryset = (
        Tarjeta.objects
        .select_related("id_cliente")
        .order_by("nombre_titular", "id_tarjeta")
    )
    serializer_class = TarjetaSerializer
    permission_classes = [permissions.IsAuthenticated, IsClientForCardWrite]

    def get_queryset(self):
        qs = super().get_queryset()
        if getattr(self, "swagger_fake_view", False) or not self.request.user.is_authenticated:
            return qs.none()
        if not self.request.user.is_admin:
            qs = qs.filter(id_cliente_id=self.request.user.cliente_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(id_cliente=self.request.user.cliente)


class MetodosPagoViewSet(viewsets.ModelViewSet):
    queryset = MetodoPago.objects.all().order_by("nombre", "id_metodo_pago")
    serializer_class = MetodosPagoSerializer
    permission_classes = [IsAdminOrRegisteredUser]

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsManagerOrSupervisor()]
        return super().get_permissions()


class PagoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Pago.objects
        .select_related("id_metodo_pago")
        .prefetch_related("detalles_pagos_tarjetas")
        .order_by("-fecha_emision", "id_pago")
    )
    serializer_class = PagoSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]