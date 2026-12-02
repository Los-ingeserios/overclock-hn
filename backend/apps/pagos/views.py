from rest_framework import viewsets, mixins, permissions, exceptions
from core.viewsets import ListRetrieveCreateDestroyViewSet, ListRetrieveCreateViewSet
from core.permissions import (
    IsAdminOrHasAClient, 
    IsEmployeeOrManagerOrSupervisor, 
    IsManagerOrSupervisor,
    IsAdminOrRegisteredUser,
)
from apps.pagos.models import (
    Tarjeta, 
    MetodoPago, 
    Pago,
)
from apps.pagos.serializers import (
    TarjetaSerializer,
    MetodosPagoSerializer,  # <--- Coincide exactamente con el serializer
    PagoSerializer,
)

# -- ADMINISTRADORES Y CLIENTES --
# Los administradores solo pueden visualizar tarjetas
# Los clientes pueden manejar sus propias tarjetas, crearlas y eliminarlas
class TarjetaViewSet(ListRetrieveCreateDestroyViewSet):
    queryset = (
        Tarjeta.objects
        .select_related("id_cliente")
        .order_by("nombre_titular", "id_tarjeta")
    )

    serializer_class = TarjetaSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrHasAClient]
    pagination_class = None
    # Filtra las tarjetas de los usuarios no administradores por su cliente asignado
    def get_queryset(self):
        qs = super().get_queryset()
        
        if not self.request.user.is_admin:
            qs = qs.filter(id_cliente=self.request.user.cliente)

        return qs

    # Se bloquea el acceso de los metodos create, delete a los administradores
    def get_permissions(self):
        if self.request.user.is_authenticated:
            if self.action == "create" and self.request.user.is_admin:
                raise exceptions.MethodNotAllowed("create", "El administrador no puede crear tarjetas")
            
            if self.action == "destroy" and self.request.user.is_admin:
                raise exceptions.MethodNotAllowed("destroy", "El administrador no puede eliminar tarjetas existentes")
            
        return super().get_permissions()

    # Cuando un usuario crea una tarjeta, se le asigna el id del cliente que tiene registrado
    def perform_create(self, serializer):
        serializer.save(id_cliente=self.request.user.cliente)

# -- ADMINISTRADOR --
class MetodosPagoViewSet(ListRetrieveCreateViewSet):
    queryset = (
        MetodoPago.objects
        .all()
        .order_by("nombre", "id_metodo_pago")
    )
    serializer_class = MetodosPagoSerializer
    permission_classes = [IsAdminOrRegisteredUser]

    def get_permission(self):
        if self.action == "create":
            return [IsManagerOrSupervisor()]
        return super().get_permissions()

# Vista unificada para visualizar todos los pagos
class PagoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Pago.objects
        .select_related("id_metodo_pago")
        .order_by("codigo_pago", "id_pago")
    )
    serializer_class = PagoSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]
