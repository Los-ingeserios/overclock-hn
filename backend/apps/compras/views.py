from apps.compras.models import Compra
from apps.compras.serializers import CompraSerializer
from core.permissions import IsEmployeeOrManagerOrSupervisor, IsManagerOrSupervisor
from core.viewsets import ListRetrieveCreateViewSet


class CompraViewSet(ListRetrieveCreateViewSet):
    queryset = (
        Compra.objects
        .select_related("id_proveedor")
        .prefetch_related("detalles_compras")
        .order_by("-fecha_compra", "-id_compra")
    )
    serializer_class = CompraSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.action == "create":
            return [IsManagerOrSupervisor()]
        return super().get_permissions()