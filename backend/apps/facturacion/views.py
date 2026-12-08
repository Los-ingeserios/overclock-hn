from django.db.models import Q
from rest_framework import permissions, viewsets

from apps.facturacion.models import (
    ComprobanteFiscal,
    Factura,
)
from apps.facturacion.serializers import (
    ComprobanteFiscalSerializer,
    FacturaSerializer,
)
from core.permissions import (
    IsAdminOrHasAClient,
    IsEmployeeOrManagerOrSupervisor,
    IsManagerOrSupervisor,
)


# -- ADMINISTRADOR --
class ComprobanteFiscalViewSet(viewsets.ModelViewSet):
    queryset = (
        ComprobanteFiscal.objects
        .all()
        .order_by("id_comprobante_fiscal")
    )

    serializer_class = ComprobanteFiscalSerializer
    permission_classes = [IsEmployeeOrManagerOrSupervisor]

    def get_permissions(self):
        if self.request.method not in permissions.SAFE_METHODS:
            return [IsManagerOrSupervisor()]
        return super().get_permissions()


# Lectura para administradores (todas) y clientes autenticados (solo las propias)
class FacturaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = FacturaSerializer
    permission_classes = [IsAdminOrHasAClient]

    def get_queryset(self):
        user = self.request.user
        qs = (
            Factura.objects
            .select_related(
                "id_comprobante_fiscal",
                "id_sucursal",
                "id_vendedor",
                "id_cliente",
            )
            .prefetch_related(
                "detalles_facturas__id_producto",
                "detalles_facturas__id_promocion",
                "pedidos",
            )
            .order_by("-fecha_emision", "-id_factura")
        )

        is_staff_role = bool(user.is_admin and user.rol_admin in ("EMPL", "GEN", "SUP"))
        if not is_staff_role:
            if not user.cliente_id:
                return qs.none()
            qs = qs.filter(id_cliente_id=user.cliente_id)

        search = (self.request.query_params.get("search") or "").strip()
        if search:
            qs = qs.filter(
                Q(numero_factura__icontains=search)
                | Q(cai__icontains=search)
                | Q(id_cliente__primer_nombre__icontains=search)
                | Q(id_cliente__primer_apellido__icontains=search)
                | Q(id_cliente__razon_social__icontains=search)
                | Q(id_cliente__dni__icontains=search)
                | Q(id_cliente__rtn__icontains=search)
            )

        return qs