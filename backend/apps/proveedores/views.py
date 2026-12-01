from rest_framework import viewsets, permissions
from core.permissions import IsEmployeeOrManagerOrSupervisor, IsManagerOrSupervisor
from apps.proveedores.models import Proveedor
from apps.proveedores.serializers import ProveedorSerializer

# Create your views here.
# -- ADMINISTRADOR --
class ProveedoresViewSet(viewsets.ModelViewSet):
    queryset = (
        Proveedor.objects
        .select_related("id_direccion")
        .order_by("nombre", "id_proveedor")
    )
    serializer_class = ProveedorSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        request = self.request
        if request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()
