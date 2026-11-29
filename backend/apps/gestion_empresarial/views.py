from django.db.models.query import QuerySet
from rest_framework import mixins, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from http import HTTPMethod, HTTPStatus

from apps.gestion_empresarial.models import (
    Cliente,
    DireccionCliente,
    Vendedor,
    Sucursal,
)
from apps.gestion_empresarial.serializers import (
    ClienteSerializer,
    ClienteHistorialSerializer,
    DireccionClienteSerializer,
    VendedorSerializer,
    SucursalSerializer,
)

# Create your views here.
class ListRetrieveCreateUpdateViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    pass

# Vista administrativa para visualizar todos los clientes
class ClienteViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = Cliente.objects.all().order_by("primer_nombre", "primer_apellido", "id_cliente")
    serializer_class = ClienteSerializer

    def get_queryset(self):
        qs = super().get_queryset()

        # Si el endpoint termina por historial-pedidos, entonces utiliza la funcion prefetch_related
        # debido a que solo en este endpoint se realizan JOINS para traer datos de otras tablas
        if self.action == "historial-pedidos":
            return qs.prefetch_related("direcciones_clientes__direcciones", "facturas")
        return qs

    # Se agrega un endpoint extra al de cliente, que seria /clientes/{pk}/facturas
    # Muestra un serializar distinto para dicho endpoint
    @action(detail=True, methods=[HTTPMethod.GET])
    def facturas(self, request, pk=None):
        cliente = self.get_object()
        serializer = ClienteHistorialSerializer(cliente)

        return Response(serializer.data)

class DireccionClienteViewSet(viewsets.ModelViewSet):
    queryset = DireccionCliente.objects.all()
    serializer_class = DireccionClienteSerializer


class VendedorViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = Vendedor.objects.all()
    serializer_class = VendedorSerializer


class SucursalViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = Sucursal.objects.all()
    serializer_class = SucursalSerializer