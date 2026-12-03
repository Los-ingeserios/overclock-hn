from django.urls import path

from apps.dashboard.views import (
    AlertasStockBajoApiView,
    ClientesRegistradosApiView,
    ClientesRegistradosDesdeFechaApiView,
    ClientesTopApiView,
    DashboardGeneralApiView,
    EstadoPedidosApiView,
    HistorialComprasProveedoresApiView,
    ProductosAgotadosApiView,
    ProductosMasVendidosApiView,
    VentasDiaApiView,
    VentasMesApiView,
    VentasPorSucursalApiView,
    VentasPorVendedorApiView,
)

urlpatterns = [
    path("general/", DashboardGeneralApiView.as_view(), name="dashboard-general"),
    path("ventas-dia/", VentasDiaApiView.as_view(), name="ventas-dia"),
    path("ventas-mes/", VentasMesApiView.as_view(), name="ventas-mes"),
    path("estado-pedidos/", EstadoPedidosApiView.as_view(), name="estado-pedidos"),
    path("productos-agotados/", ProductosAgotadosApiView.as_view(), name="productos-agotados"),
    path("clientes-registrados/", ClientesRegistradosApiView.as_view(), name="clientes-registrados"),
    path(
        "clientes-registrados-desde-fecha/",
        ClientesRegistradosDesdeFechaApiView.as_view(),
        name="clientes-registrados-desde-fecha",
    ),
    path(
        "productos-mas-vendidos/",
        ProductosMasVendidosApiView.as_view(),
        name="productos-mas-vendidos",
    ),
    path("clientes-top/", ClientesTopApiView.as_view(), name="clientes-top"),
    path("ventas-por-sucursal/", VentasPorSucursalApiView.as_view(), name="ventas-por-sucursal"),
    path("ventas-por-vendedor/", VentasPorVendedorApiView.as_view(), name="ventas-por-vendedor"),
    path("alertas-stock-bajo/", AlertasStockBajoApiView.as_view(), name="alertas-stock-bajo"),
    path(
        "historial-compras-proveedores/",
        HistorialComprasProveedoresApiView.as_view(),
        name="historial-compras-proveedores",
    ),
]