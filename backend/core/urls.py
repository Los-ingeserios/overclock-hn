"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
# from django.contrib import admin
from django.urls import include, path, re_path
from rest_framework.routers import DefaultRouter

# Rutas de autentication provistas por SimpleJWT
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

# Se importan los routers individuales de cada aplicacion
from apps.inventario.urls import inventario_router
from apps.direcciones.urls import direcciones_router
from apps.gestion_empresarial.urls import gestion_empresarial_router
from apps.pedidos.urls import pedidos_router
from apps.facturacion.urls import facturacion_router
from apps.usuarios.urls import usuarios_router

from apps.usuarios.views import (
    CustomTokenObtainPairView,
    MeView,
    ResendVerificationView,
    VerifyEmailView,
    MiPerfilClienteView,
    MiDireccionListCreateView,
    MiDireccionDetailView
)
from apps.proveedores.urls import proveedores_router
from apps.garantias.urls import garantias_router
from apps.pagos.urls import pagos_router
from apps.compras.urls import compras_router

# Se crea un router unico para cada version de la api, al cual se agregan los routers de las aplicaciones
api_v1_router = DefaultRouter()
api_v1_router.registry.extend(inventario_router.registry)
api_v1_router.registry.extend(direcciones_router.registry)
api_v1_router.registry.extend(gestion_empresarial_router.registry)
api_v1_router.registry.extend(pedidos_router.registry)
api_v1_router.registry.extend(facturacion_router.registry)
api_v1_router.registry.extend(usuarios_router.registry)
api_v1_router.registry.extend(proveedores_router.registry)
api_v1_router.registry.extend(garantias_router.registry)
api_v1_router.registry.extend(pagos_router.registry)
api_v1_router.registry.extend(compras_router.registry)

urlpatterns = [
    # path('admin/', admin.site.urls),

    # Rutas de autentication
    path('api/v1/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/v1/token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('api/v1/verificar-correo/', VerifyEmailView.as_view(), name='verify_email'),
    path('api/v1/reenviar-verificacion/', ResendVerificationView.as_view(), name='resend_verification'),
    path('api/v1/me/', MeView.as_view(), name='auth_me'),

    # Rutas de informacion del usuario
    path('api/v1/mi-perfil-cliente/', MiPerfilClienteView.as_view(), name='my_client_profile'),
    path('api/v1/mis-direcciones/', MiDireccionListCreateView.as_view(), name='my_addresses'),
    path('api/v1/mis-direcciones/<int:pk>/', MiDireccionDetailView.as_view(), name='my_address_detail'),

    # Ruta de checkout para procesar pagos y finalizar compras
    path('api/v1/', include('apps.checkout.urls')),

    # URL para documentacion y schemas
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/schema/swagger-ui/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/schema/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # Rutas del dashboard gerencial
    path('api/v1/dashboard/', include('apps.dashboard.urls')),

    # Se incluye unicamente las urls del router de la api
    # El atributo namespace debe ser unico, y cada nuevo registro debe corresponder a una nueva version 'v2', 'v3'...
    re_path(r'^api/v1/', include((api_v1_router.urls, 'api_v1'), namespace='v1')),
]

