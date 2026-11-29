from rest_framework import viewsets
from apps.garantias.models import Garantia
from apps.garantias.serializers import GarantiasSerializer

# Create your views here.
class GarantiasViewSet(viewsets.ModelViewSet):
    queryset = Garantia.objects.all().order_by("id_garantia")
    serializer_class = GarantiasSerializer
    