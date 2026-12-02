from django_filters import FilterSet
from apps.inventario.models import Producto

class ProductoFilter(FilterSet):
    class Meta:
        model = Producto
        fields = {
            'modelo': ['exact', 'contains'],
            'precio_venta': ['exact', 'lt', 'gt', 'range']
        }
