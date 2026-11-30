from rest_framework import viewsets, permissions

from core.permissions import IsAdminAndHasARole, IsManagerOrSupervisor

from apps.inventario.models import (
    Categoria, Marca, Producto, Especificacion,
    TipoPromocion, Promocion, PromocionProducto
)

from apps.inventario.serializers import (
    CategoriaSerializer, MarcaSerializer, ProductoAllSerializer, EspecificacionSerializer, ProductoListSerializer,
    ProductoDetailSerializer, TipoPromocionSerializer, PromocionSerializer, PromocionProductoSerializer
)

# -- ADMINISTRADOR Y CLIENTE --
# La clase ModelViewSet provee todos los metodos para un CRUD
# Los administradores pueden realizar todo el CRUD
# Los clientes pueden solamente pueden consultar los datos
class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = (
        Categoria.objects
        .all()
        .order_by("nombre", "id_categoria")
    )
    serializer_class = CategoriaSerializer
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

class MarcaViewSet(viewsets.ModelViewSet):
    queryset = (
        Marca.objects
        .select_related("id_pais")
        .order_by("nombre", "id_marca")
    )

    serializer_class = MarcaSerializer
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

class ProductoAdminViewSet(viewsets.ModelViewSet):
    queryset = (
        Producto.objects
        .select_related("id_categoria", "id_marca")
        .order_by("codigo_sku", "id_producto")
    )
    serializer_class = ProductoAllSerializer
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

class EspecificacionViewSet(viewsets.ModelViewSet):
    queryset = (
        Especificacion.objects
        .select_related("id_producto")
        .order_by("especificacion", "id_especificacion")
    )

    serializer_class = EspecificacionSerializer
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

class TipoPromocionViewSet(viewsets.ModelViewSet):
    queryset = (
        TipoPromocion.objects
        .all()
        .order_by("nombre", "id_tipo_promocion")
    )
    serializer_class = TipoPromocionSerializer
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

class PromocionViewSet(viewsets.ModelViewSet):
    queryset = (
        Promocion.objects
        .select_related("id_tipo_promocion")
        .order_by("id_promocion")
    )

    serializer_class = PromocionSerializer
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

class PromocionProductoViewSet(viewsets.ModelViewSet):
    queryset = (
        PromocionProducto.objects
        .select_related("id_promocion", "id_producto")
        .order_by("rol_producto", "id_promocion_producto")
    )

    serializer_class = PromocionProductoSerializer
    permission_classes = [permissions.IsAdminUser]

# -- CLIENTES --
# Vista publica para la tienda (solo productos activos y solo lectura)
class ProductoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = (
        Producto.objects
        .select_related("id_categoria", "id_marca")
        .filter(estado=True)
        .order_by("codigo_sku", "id_producto")
    )

    serializer_class = ProductoListSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action == "retrieve":
            return qs.prefetch_related("especificaciones")
        return qs

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ProductoDetailSerializer
        return super().get_serializer_class()

    permission_classes = [permissions.AllowAny]
