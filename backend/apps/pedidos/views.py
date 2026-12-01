from rest_framework import viewsets, permissions

from core.viewsets import ListRetrieveCreateUpdateViewSet
from apps.pedidos.models import (
    EmpresaRepartidora, 
    Envio, 
    Pedido, 
    Repartidor
)

from apps.pedidos.serializers import (
    EmpresaRepartidoraSerializer,
    EnvioSerializer,
    PedidoSerializer,
    # PedidoUpdateSerializer,
    RepartidorSerializer,
)

# Create your views here.
# -- ADMINISTRADOR --
# Endpoints para la gestion de los pedidos para los administradores
class EmpresaRepartidoraViewSet(viewsets.ModelViewSet):
    queryset = (
        EmpresaRepartidora.objects
        .select_related("id_direccion")
        .order_by("nombre", "id_empresa")
    )
    
    serializer_class = EmpresaRepartidoraSerializer
    permission_classes = [permissions.IsAdminUser]

class RepartidorViewSet(viewsets.ModelViewSet):
    queryset = (
        Repartidor.objects
        .select_related("id_empresa")
        .order_by("primer_nombre", "primer_apellido", "id_repartidor")
    )
    serializer_class = RepartidorSerializer
    permission_classes = [permissions.IsAdminUser]

# No se permite el metodo DELETE para pedidos, pero si PUT O PATCH
# Debido a que su fecha de completacion y su estado pueden cambiar
class PedidoViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = (
        Pedido.objects
        .select_related("id_factura")   
        .order_by("fecha_emision", "id_pedido")
    )

    serializer_class = PedidoSerializer
    #permission_classes = [permissions.IsAdminUser]

class EnvioViewSet(viewsets.ModelViewSet):
    queryset = Envio.objects.all().order_by("id_envio")
    serializer_class = EnvioSerializer

# -- CLIENTE --
# Es el historial de pedidos relacionados al cliente
class HistorialPedidoViewSet(viewsets.ReadOnlyModelViewSet):
    pass
