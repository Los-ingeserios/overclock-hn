from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError

from apps.dashboard.services import (
    obtener_clientes_registrados_desde_fecha,
    obtener_ventas_impuestos_por_dia,
    obtener_ventas_impuestos_por_mes,
    obtener_estado_pedidos,
    obtener_productos_agotados,
    obtener_clientes_registrados,
    obtener_clientes_top,
    obtener_top_productos_mas_vendidos,
    obtener_ventas_por_sucursal,
    obtener_ventas_por_vendedor,
    obtener_alertas_stock_bajo,
    obtener_historial_compras_proveedores
)

from rest_framework.views import APIView
from rest_framework.response import Response

class DashboardGeneralApiView(APIView):
    def get(self, request, *args, **kwargs):
        anio = request.GET.get('anio')
        mes = request.GET.get('mes')
        dia = request.GET.get('dia')
        
        anio = int(anio) if anio else None
        mes = int(mes) if mes else None
        dia = int(dia) if dia else None

        return Response({
            "status": "success",
            "data": {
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
        })


class VentasDiaApiView(APIView):
    
    def get(self, request):
        try:
            anio = request.GET.get('anio')
            mes = request.GET.get('mes')
            dia = request.GET.get('dia')
            
            anio = int(anio) if anio else None
            mes = int(mes) if mes else None
            dia = int(dia) if dia else None

            resultado = obtener_ventas_impuestos_por_dia(anio, mes, dia)
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)

        except ValidationError as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class VentasMesApiView(APIView):
    
    def get(self, request):
        try:
            anio = request.GET.get('anio')
            mes = request.GET.get('mes')
            
            anio = int(anio) if anio else None
            mes = int(mes) if mes else None

            resultado = obtener_ventas_impuestos_por_mes(anio, mes)
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)

        except ValidationError as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class obtenerEstadoPedidosApiView(APIView):
   
    def get(self, request):
        try:
            resultado = obtener_estado_pedidos()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ProductosAgotadosApiView(APIView):

    def get(self, request):
        try:
            resultado = obtener_productos_agotados()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerClientesRegistradosApiView(APIView):

    def get(self, request):
        try:
            resultado = obtener_clientes_registrados()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)        

class obtener_clientes_registrados_desde_fechaApiView(APIView):

    def get(self, request):
        
        try:
            resultado = obtener_clientes_registrados_desde_fecha()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerProductosMasVendidosApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_top_productos_mas_vendidos()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerClientesTopApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_clientes_top()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerVentasPorSucursalApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_ventas_por_sucursal()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerVentasPorVendedorApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_ventas_por_vendedor()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerAlertasStockBajoApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_alertas_stock_bajo()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class obtenerHistorialComprasProveedoresApiView(APIView):

    def get(self,request):
        try:
            resultado = obtener_historial_compras_proveedores()
            return Response({"status": "success", "data": resultado}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)