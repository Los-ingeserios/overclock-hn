from rest_framework import viewsets, permissions
from core.permissions import IsAdminAndHasARole, IsManagerOrSupervisor, IsManagerOrSupervisorOrReadOnly
from apps.direcciones.models import (
    Pais,
    Departamento,
    Ciudad,
    Direccion
)

from apps.direcciones.serializers import (
    PaisSerializer,
    DepartamentoSerializer,
    CiudadSerializer,
    DireccionSerializer
)

# -- ADMINISTRADOR --
# Para las direcciones, paises, departamentos y ciudades se usan todos los metodos del CRUD
class PaisViewSet(viewsets.ModelViewSet):
    queryset = (
        Pais.objects
        .all()
        .order_by("nombre", "id_pais")
    )

    serializer_class = PaisSerializer
    permission_classes = [IsManagerOrSupervisorOrReadOnly]

class DepartamentoViewSet(viewsets.ModelViewSet):
    queryset = (
        Departamento.objects
        .select_related("id_pais")
        .order_by("nombre", "id_departamento")
    )
    serializer_class = DepartamentoSerializer
    permission_classes = [IsManagerOrSupervisorOrReadOnly]

class CiudadViewSet(viewsets.ModelViewSet):
    queryset = (
        Ciudad.objects
        .select_related("id_departamento")
        .order_by("nombre", "id_ciudad")
    )

    serializer_class = CiudadSerializer
    permission_classes = [IsManagerOrSupervisorOrReadOnly]

class DireccionViewSet(viewsets.ModelViewSet):
    queryset = (
        Direccion.objects
        .select_related("id_ciudad")
        .order_by("calle", "id_direccion")
    )

    serializer_class = DireccionSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor(),
            ]
        return super().get_permissions()
