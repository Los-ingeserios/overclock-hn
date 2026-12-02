from rest_framework import viewsets, permissions, exceptions
from core.permissions import (
    IsEmployeeOrManagerOrSupervisor, 
    IsManagerOrSupervisor,
    IsAdminOrRegisteredUser
)
from core.viewsets import ListRetrieveUpdateViewSet, ListRetrieveCreateUpdateViewSet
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
    RepartidorSerializer,
    PedidoHistorialSerializer,
    PedidoUpdateSerializer,
    EnvioUpdateSerializer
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
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()

class RepartidorViewSet(viewsets.ModelViewSet):
    queryset = (
        Repartidor.objects
        .select_related("id_empresa")
        .order_by("primer_nombre", "primer_apellido", "id_repartidor")
    )
    serializer_class = RepartidorSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()

# No se permite el metodo DELETE para pedidos, pero si PUT O PATCH
# Debido a que su fecha de completacion y su estado pueden cambiar
class PedidoViewSet(ListRetrieveUpdateViewSet):
    queryset = (
        Pedido.objects
        .select_related("id_factura")   
        .order_by("fecha_emision", "id_pedido")
    )

    serializer_class = PedidoSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]
    
    def get_serializer_class(self):
        if self.action == "update" or self.action == "partial_update":
            return PedidoUpdateSerializer
        return super().get_serializer_class()

class EnvioViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = (
        Envio.objects
        .select_related("id_pedido", "id_repartidor", "id_direccion")
        .order_by("numero_guia", "id_envio")
    )
    serializer_class = EnvioSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_serializer_class(self):
        if self.action == "update" or self.action == "partial_update":
            return EnvioUpdateSerializer
        return super().get_serializer_class()

# -- ADMINISTRADOR Y CLIENTE --
class HistorialPedidoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Pedido.objects
        .select_related(
            "id_factura",
            "id_factura__id_cliente",
            "id_factura__id_vendedor",
            "id_factura__id_sucursal",
        )
        .order_by("fecha_emision", "id_pedido")
    )
    serializer_class = PedidoHistorialSerializer
    # Permite solamente usuarios autenticados que sean administradores o usuarios 
    # que posean un cliente, vendedor o sucursal registrados
    permission_classes = [IsAdminOrRegisteredUser]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user

        if user.is_authenticated:
            if user.cliente:
                qs = qs.filter(id_factura__id_cliente=user.cliente)
            if user.vendedor:
                qs = qs.filter(id_factura__id_vendedor=user.vendedor)
            if user.vendedor and user.sucursal:
                qs = qs.filter(id_factura__id_vendedor=user.vendedor,
                               id_factura__id_sucursal=user.sucursal)
            if user.sucursal:
                qs = qs.filter(id_factura__id_sucursal=user.sucursal)
        else:
            raise exceptions.NotAuthenticated(
                "El usuario no esta autorizado"
            )

        return qs
