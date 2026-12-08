from django_filters import FilterSet

from apps.inventario.models import Producto


class ProductoFilter(FilterSet):
    class Meta:
        model = Producto
        fields = {
            "modelo": ["exact", "contains", "icontains"],
            "precio_venta": ["exact", "lt", "lte", "gt", "gte", "range"],
            "stock": ["exact", "gt", "gte", "lt", "lte"],
            "id_categoria": ["exact"],
            "id_marca": ["exact"],
        }