from rest_framework.routers import SimpleRouter
from django.urls import path, include

from apps.compras.views import (
    CompraViewSet,
)

compras_router = SimpleRouter()
compras_router.register(r"compras", CompraViewSet)

urlpatterns = [
    path('', include((compras_router.urls, 'compras')))
]
