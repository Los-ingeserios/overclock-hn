from rest_framework import permissions

from apps.garantias.models import Garantia
from apps.garantias.serializers import GarantiaUpdateSerializer, GarantiasSerializer
from core.permissions import IsAdminOrRegisteredUser, IsManagerOrSupervisor
from core.viewsets import ListRetrieveCreateUpdateViewSet


class GarantiasViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = (
        Garantia.objects
        .select_related("id_cliente", "id_producto")
        .order_by("-fecha_inicio", "-id_garantia")
    )
    serializer_class = GarantiasSerializer
    permission_classes = [IsAdminOrRegisteredUser]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user

        if getattr(self, "swagger_fake_view", False) or not user.is_authenticated:
            return qs.none()

        if not user.is_admin:
            if not user.cliente_id:
                return qs.none()
            return qs.filter(id_cliente_id=user.cliente_id)

        return qs

    def get_serializer_class(self):
        if self.action in ("update", "partial_update"):
            return GarantiaUpdateSerializer
        return super().get_serializer_class()

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()