from rest_framework import viewsets, permissions
from core.permissions import IsAdminAndHasARole, IsManagerOrSupervisor
from apps.facturacion.models import (
    ComprobanteFiscal,
    Factura,
)
from apps.facturacion.serializers import (
    ComprobanteFiscalSerializer,
    FacturaSerializer,
)
# Create your views here.
# -- ADMINISTRADOR --
# Se considera un CRUD para los comprobantes, debido a que es la planilla que debe insertar nuevos
class ComprobanteFiscalViewSet(viewsets.ModelViewSet):
    queryset = (
        ComprobanteFiscal.objects
        .all()
        .order_by("id_comprobante_fiscal")
    )

    serializer_class = ComprobanteFiscalSerializer
    permission_classes = [
        permissions.IsAuthenticated, 
        IsAdminAndHasARole, 
        IsManagerOrSupervisor
    ]

# Las facturas solamente seran de lectura para el administrador
class FacturaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Factura.objects
        .select_related(
            "id_comprobante_fiscal",
            "id_sucursal",
            "id_vendedor",
            "id_cliente",
        )
        .order_by("-id_factura")
    )
    serializer_class = FacturaSerializer
    permission_classes = [
        permissions.IsAdminUser
    ]
