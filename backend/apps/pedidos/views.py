from rest_framework import permissions, viewsets

from apps.pedidos.models import EmpresaRepartidora, Envio, Pedido, Repartidor
from apps.pedidos.serializers import (
    EmpresaRepartidoraSerializer,
    EnvioSerializer,
    EnvioUpdateSerializer,
    PedidoHistorialSerializer,
    PedidoSerializer,
    PedidoUpdateSerializer,
    RepartidorSerializer,
)
from core.permissions import (
    IsAdminOrRegisteredUser,
    IsEmployeeOrManagerOrSupervisor,
    IsManagerOrSupervisor,
)
from core.viewsets import ListRetrieveCreateUpdateViewSet, ListRetrieveUpdateViewSet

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


class PedidoViewSet(ListRetrieveUpdateViewSet):
    queryset = (
        Pedido.objects
        .select_related("id_factura")
        .prefetch_related("detalles_pedidos")
        .order_by("-fecha_emision", "-id_pedido")
    )
    serializer_class = PedidoSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_serializer_class(self):
        if self.action in ("update", "partial_update"):
            return PedidoUpdateSerializer
        return super().get_serializer_class()


class EnvioViewSet(ListRetrieveCreateUpdateViewSet):
    queryset = (
        Envio.objects
        .select_related("id_pedido", "id_repartidor", "id_direccion")
        .order_by("-id_envio")
    )
    serializer_class = EnvioSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_serializer_class(self):
        if self.action in ("update", "partial_update"):
            return EnvioUpdateSerializer
        return super().get_serializer_class()


class HistorialPedidoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Pedido.objects
        .select_related(
            "id_factura",
            "id_factura__id_cliente",
            "id_factura__id_vendedor",
            "id_factura__id_sucursal",
        )
        .prefetch_related("envios")
        .order_by("-fecha_emision", "-id_pedido")
    )
    serializer_class = PedidoHistorialSerializer
    permission_classes = [IsAdminOrRegisteredUser]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user

        if getattr(self, "swagger_fake_view", False) or not user.is_authenticated:
            return qs.none()

        if user.cliente_id:
            return qs.filter(id_factura__id_cliente_id=user.cliente_id)

        if user.vendedor_id and user.sucursal_id:
            return qs.filter(
                id_factura__id_vendedor_id=user.vendedor_id,
                id_factura__id_sucursal_id=user.sucursal_id,
            )
        if user.vendedor_id:
            return qs.filter(id_factura__id_vendedor_id=user.vendedor_id)
        if user.sucursal_id:
            return qs.filter(id_factura__id_sucursal_id=user.sucursal_id)

        if user.is_admin and user.rol_admin:
            return qs

        return qs.none()