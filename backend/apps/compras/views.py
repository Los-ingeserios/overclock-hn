from rest_framework import viewsets, mixins

from apps.compras.models import Compra, DetallesCompra
from apps.compras.serializers import CompraSerializer, DetalleCompraSerializer

# Create your views here.

# Vista de soporte
class ListRetrieveCreateViewSet(mixins.ListModelMixin,
                         mixins.RetrieveModelMixin,
                         mixins.CreateModelMixin,
                         viewsets.GenericViewSet):
    pass

# Solamente se pueden consultar y crear compra, mas no modificar ni eliminar
class CompraViewSet(ListRetrieveCreateViewSet):
    queryset = Compra.objects.all()

    serializer_class = CompraSerializer

class DetallesCompraViewSet(ListRetrieveCreateViewSet):
    queryset = (
        DetallesCompra.objects
        .all()
        .select_related("id_compra", "id_producto")
        .order_by("id_detalles_compras")
    )

    serializer_class = DetalleCompraSerializer
