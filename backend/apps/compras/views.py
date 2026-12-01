from rest_framework import permissions
from core.permissions import IsAdminAndHasARole, IsEmployeeOrManagerOrSupervisor, IsManagerOrSupervisor
from core.viewsets import ListRetrieveCreateViewSet
from apps.compras.models import Compra
from apps.compras.serializers import CompraSerializer

# Create your views here.
# -- ADMINISTRADOR --
# Debido a que las compras son a los proveedores, todas seran para el panel administrativo
class CompraViewSet(ListRetrieveCreateViewSet):
    queryset = (
        Compra.objects
        .all()
        .select_related("id_proveedor")
        .order_by("fecha_compra", "id_compra")
    )

    serializer_class = CompraSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminAndHasARole]

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsEmployeeOrManagerOrSupervisor()
            ]
        if self.action == "create":
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor()
            ]

        return super().get_permissions()
