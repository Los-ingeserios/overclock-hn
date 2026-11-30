from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from http import HTTPMethod

from core.permissions import (
    IsAdminAndHasARole, 
    IsEmployeeOrManagerOrSupervisor, 
    IsManagerOrSupervisor
)

from apps.gestion_empresarial.models import (
    Cliente,
    Vendedor,
    Sucursal,
)
from apps.gestion_empresarial.serializers import (
    ClienteSerializer,
    ClienteHistorialSerializer,
    VendedorSerializer,
    SucursalSerializer,
)

# Create your views here.
# -- ADMINISTRADOR --
# Vista administrativa para visualizar todos los clientes
class ClienteViewSet(viewsets.ModelViewSet):
    queryset = (
        Cliente.objects
        .all()
        .order_by("primer_nombre", "primer_apellido", "id_cliente")
    )

    serializer_class = ClienteSerializer
    permission_classes = [
        permissions.IsAdminUser
    ]

    def get_queryset(self):
        qs = super().get_queryset()

        # Si el endpoint termina por historial-pedidos, entonces utiliza la funcion prefetch_related
        # debido a que solo en este endpoint se realizan JOINS para traer datos de otras tablas
        if self.action == "historial-pedidos":
            return qs.prefetch_related("direcciones_clientes__direcciones", "facturas")
        return qs

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor(),
            ]
        return super().get_permissions()

    # Se agrega un endpoint extra al de cliente, que seria /clientes/{pk}/facturas
    # Muestra un serializar distinto para dicho endpoint
    @action(detail=True, methods=[HTTPMethod.GET])
    def facturas(self, request, pk=None):
        cliente = self.get_object()
        serializer = ClienteHistorialSerializer(cliente)

        return Response(serializer.data)

# Vistas de vendedores y sucursales
class VendedorViewSet(viewsets.ModelViewSet):
    queryset = (
        Vendedor.objects
        .all()
        .order_by("primer_nombre", "primer_apellido", "id_vendedor")
    )

    serializer_class = VendedorSerializer
    permission_classes = [
        permissions.IsAdminUser
    ]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor(),
            ]
        return super().get_permissions()

# -- ADMINISTRADOR Y CLIENTE --
# Los administradores pueden manejar el CRUD completo de las sucursales
# Mientras que los clientes pueden consultar las sucursales disponibles incluso sin autenticacion
class SucursalViewSet(viewsets.ModelViewSet):
    queryset = (
        Sucursal.objects
        .all()
        .order_by("fecha_inauguracion", "id_sucursal")
    )

    serializer_class = SucursalSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly
    ]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [
                permissions.IsAuthenticated(),
                IsAdminAndHasARole(),
                IsManagerOrSupervisor(),
            ]
        return super().get_permissions()
    