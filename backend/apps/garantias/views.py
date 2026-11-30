from rest_framework import permissions
from core.viewsets import ListRetrieveUpdateViewSet
from core.permissions import IsAdminAndHasARole, IsManagerOrSupervisor
from apps.garantias.models import Garantia
from apps.garantias.serializers import GarantiasSerializer, GarantiaUpdateSerializer

# Create your views here.
# -- ADMINISTRADOR Y CLIENTE--
# En esta vista el administrador es capaz de ver las garantias de todos los clientes, asi como editar su estado
# Los clientes solo pueden consultar sus garantias
class GarantiasViewSet(ListRetrieveUpdateViewSet):
    queryset = (
        Garantia.objects
        .select_related("id_cliente", "id_producto")
        .order_by("fecha_inicio", "id_garantia")
    )

    serializer_class = GarantiasSerializer
    permission_classes = [permissions.IsAuthenticated]

    # Para los usuarios no administradores filtra solamente sus garantias
    def get_queryset(self):
        qs = super().get_queryset()

        if not self.request.user.is_admin:
            qs = qs.filter(id_cliente=self.request.user.cliente)

        return qs

    def get_serializer_class(self):
        if self.action == "update" or self.action == "partial_update":
            return GarantiaUpdateSerializer
        return super().get_serializer_class()

    def get_permissions(self):
        if self.action == "update" or self.action == "partial_update":
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor(),
            ]
        return super().get_permissions()
