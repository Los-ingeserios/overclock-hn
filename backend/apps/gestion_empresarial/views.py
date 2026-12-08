from http import HTTPMethod

from drf_spectacular.utils import extend_schema
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.gestion_empresarial.models import (
    Cliente,
    DireccionCliente,
    Sucursal,
    Vendedor,
)
from apps.gestion_empresarial.serializers import (
    ClienteHistorialSerializer,
    ClienteSerializer,
    DireccionClienteSerializer,
    SucursalSerializer,
    VendedorSerializer,
)
from core.permissions import (
    IsEmployeeOrManagerOrSupervisor,
    IsManagerOrSupervisor,
    IsManagerOrSupervisorOrReadOnly,
)


class ClienteViewSet(viewsets.ModelViewSet):
    queryset = (
        Cliente.objects
        .all()
        .order_by("primer_nombre", "primer_apellido", "id_cliente")
    )
    serializer_class = ClienteSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == "facturas":
            return qs.prefetch_related(
                "direcciones_clientes__id_direccion",
                "facturas__detalles_facturas",
            )
        return qs

    def get_permissions(self):
        if self.action in ("update", "partial_update", "destroy"):
            return [IsManagerOrSupervisor()]
        return super().get_permissions()

    @extend_schema(responses=ClienteHistorialSerializer)
    @action(detail=True, methods=[HTTPMethod.GET])
    def facturas(self, request, pk=None):
        cliente = self.get_object()
        serializer = ClienteHistorialSerializer(cliente)
        return Response(serializer.data)


class VendedorViewSet(viewsets.ModelViewSet):
    queryset = (
        Vendedor.objects
        .all()
        .order_by("primer_nombre", "primer_apellido", "id_vendedor")
    )
    serializer_class = VendedorSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()


class SucursalViewSet(viewsets.ModelViewSet):
    queryset = (
        Sucursal.objects
        .all()
        .order_by("fecha_inauguracion", "id_sucursal")
    )
    serializer_class = SucursalSerializer
    permission_classes = [IsManagerOrSupervisorOrReadOnly]


class DireccionClienteViewSet(viewsets.ModelViewSet):
    queryset = (
        DireccionCliente.objects
        .select_related("id_direccion", "id_cliente")
        .order_by("id_direccion_cliente")
    )
    serializer_class = DireccionClienteSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()