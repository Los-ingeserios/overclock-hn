from django.core.exceptions import ValidationError as DjangoValidationError
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.dashboard.serializers import (
    AlertasStockBajoResponseSerializer,
    ClientesDesdeFechaQuerySerializer,
    ClientesDesdeFechaResponseSerializer,
    ClientesRegistradosResponseSerializer,
    ClientesTopResponseSerializer,
    DashboardGeneralResponseSerializer,
    EstadoPedidosResponseSerializer,
    HistorialComprasProveedoresResponseSerializer,
    LimiteQuerySerializer,
    ProductosAgotadosResponseSerializer,
    ProductosMasVendidosResponseSerializer,
    StockBajoQuerySerializer,
    VentasDiaQuerySerializer,
    VentasDiaResponseSerializer,
    VentasMesQuerySerializer,
    VentasMesResponseSerializer,
    VentasPorSucursalResponseSerializer,
    VentasPorVendedorResponseSerializer,
)
from apps.dashboard.services import (
    obtener_alertas_stock_bajo,
    obtener_clientes_registrados,
    obtener_clientes_registrados_desde_fecha,
    obtener_clientes_top,
    obtener_estado_pedidos,
    obtener_historial_compras_proveedores,
    obtener_productos_agotados,
    obtener_top_productos_mas_vendidos,
    obtener_ventas_impuestos_por_dia,
    obtener_ventas_impuestos_por_mes,
    obtener_ventas_por_sucursal,
    obtener_ventas_por_vendedor,
)
from core.permissions import IsManagerOrSupervisor


class BaseDashboardAPIView(APIView):
    permission_classes = [IsManagerOrSupervisor]

    def _ok(self, serializer_cls, data):
        serializer = serializer_cls({"status": "success", "data": data})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def _error(self, exc):
        message = exc.messages[0] if hasattr(exc, "messages") and exc.messages else str(exc)
        return Response(
            {"status": "error", "message": message},
            status=status.HTTP_400_BAD_REQUEST,
        )


class DashboardGeneralApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[VentasDiaQuerySerializer],
        responses=DashboardGeneralResponseSerializer,
    )
    def get(self, request):
        query = VentasDiaQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        anio = query.validated_data.get("anio")
        mes = query.validated_data.get("mes")
        dia = query.validated_data.get("dia")

        try:
            payload = {
                "ventas_dia": obtener_ventas_impuestos_por_dia(anio, mes, dia),
                "ventas_mes": obtener_ventas_impuestos_por_mes(anio, mes),
                "estado_pedidos": obtener_estado_pedidos(),
                "productos_mas_vendidos": obtener_top_productos_mas_vendidos(),
                "clientes_top": obtener_clientes_top(),
                "ventas_por_sucursal": obtener_ventas_por_sucursal(),
                "ventas_por_vendedor": obtener_ventas_por_vendedor(),
                "alertas_stock_bajo": obtener_alertas_stock_bajo(),
                "historial_compras_proveedores": obtener_historial_compras_proveedores(),
            }
        except DjangoValidationError as exc:
            return self._error(exc)

        return self._ok(DashboardGeneralResponseSerializer, payload)


class VentasDiaApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[VentasDiaQuerySerializer],
        responses=VentasDiaResponseSerializer,
    )
    def get(self, request):
        query = VentasDiaQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        try:
            resultado = obtener_ventas_impuestos_por_dia(
                query.validated_data.get("anio"),
                query.validated_data.get("mes"),
                query.validated_data.get("dia"),
            )
        except DjangoValidationError as exc:
            return self._error(exc)

        return self._ok(VentasDiaResponseSerializer, resultado)


class VentasMesApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[VentasMesQuerySerializer],
        responses=VentasMesResponseSerializer,
    )
    def get(self, request):
        query = VentasMesQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        try:
            resultado = obtener_ventas_impuestos_por_mes(
                query.validated_data.get("anio"),
                query.validated_data.get("mes"),
            )
        except DjangoValidationError as exc:
            return self._error(exc)

        return self._ok(VentasMesResponseSerializer, resultado)


class EstadoPedidosApiView(BaseDashboardAPIView):
    @extend_schema(responses=EstadoPedidosResponseSerializer)
    def get(self, request):
        return self._ok(EstadoPedidosResponseSerializer, obtener_estado_pedidos())


class ProductosAgotadosApiView(BaseDashboardAPIView):
    @extend_schema(responses=ProductosAgotadosResponseSerializer)
    def get(self, request):
        return self._ok(ProductosAgotadosResponseSerializer, obtener_productos_agotados())


class ClientesRegistradosApiView(BaseDashboardAPIView):
    @extend_schema(responses=ClientesRegistradosResponseSerializer)
    def get(self, request):
        return self._ok(ClientesRegistradosResponseSerializer, obtener_clientes_registrados())


class ClientesRegistradosDesdeFechaApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[ClientesDesdeFechaQuerySerializer],
        responses=ClientesDesdeFechaResponseSerializer,
    )
    def get(self, request):
        query = ClientesDesdeFechaQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        try:
            resultado = obtener_clientes_registrados_desde_fecha(
                query.validated_data.get("fecha_inicio")
            )
        except DjangoValidationError as exc:
            return self._error(exc)

        return self._ok(ClientesDesdeFechaResponseSerializer, resultado)


class ProductosMasVendidosApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[LimiteQuerySerializer],
        responses=ProductosMasVendidosResponseSerializer,
    )
    def get(self, request):
        query = LimiteQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        limite = query.validated_data.get("limite", 10)
        return self._ok(
            ProductosMasVendidosResponseSerializer,
            obtener_top_productos_mas_vendidos(limite=limite),
        )


class ClientesTopApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[LimiteQuerySerializer],
        responses=ClientesTopResponseSerializer,
    )
    def get(self, request):
        query = LimiteQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        limite = query.validated_data.get("limite", 5)
        return self._ok(ClientesTopResponseSerializer, obtener_clientes_top(limite=limite))


class VentasPorSucursalApiView(BaseDashboardAPIView):
    @extend_schema(responses=VentasPorSucursalResponseSerializer)
    def get(self, request):
        return self._ok(VentasPorSucursalResponseSerializer, obtener_ventas_por_sucursal())


class VentasPorVendedorApiView(BaseDashboardAPIView):
    @extend_schema(responses=VentasPorVendedorResponseSerializer)
    def get(self, request):
        return self._ok(VentasPorVendedorResponseSerializer, obtener_ventas_por_vendedor())


class AlertasStockBajoApiView(BaseDashboardAPIView):
    @extend_schema(
        parameters=[StockBajoQuerySerializer],
        responses=AlertasStockBajoResponseSerializer,
    )
    def get(self, request):
        query = StockBajoQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        limite_stock = query.validated_data.get("limite_stock", 5)
        return self._ok(
            AlertasStockBajoResponseSerializer,
            obtener_alertas_stock_bajo(limite_stock=limite_stock),
        )


class HistorialComprasProveedoresApiView(BaseDashboardAPIView):
    @extend_schema(responses=HistorialComprasProveedoresResponseSerializer)
    def get(self, request):
        return self._ok(
            HistorialComprasProveedoresResponseSerializer,
            obtener_historial_compras_proveedores(),
        )