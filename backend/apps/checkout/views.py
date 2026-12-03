# apps/checkout/views.py
import logging

from django.db import IntegrityError
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from .exceptions import CheckoutError
from .serializers import CheckoutRequestSerializer, CheckoutResponseSerializer
from .services import CheckoutService

logger = logging.getLogger(__name__)


class CheckoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=CheckoutRequestSerializer,
        responses={201: CheckoutResponseSerializer},
    )

    def post(self, request):
        request_serializer = CheckoutRequestSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)

        try:
            resultado = CheckoutService.ejecutar(
                request.user,
                request_serializer.validated_data,
            )
        except CheckoutError as exc:
            return Response(exc.to_response_body(), status=exc.status_code)
        except IntegrityError:
            logger.exception("IntegrityError en checkout")
            return Response(
                {
                    "detail": "No se pudo completar el checkout por un conflicto en la base de datos.",
                    "code": "conflicto_bd",
                },
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            CheckoutResponseSerializer(resultado).data,
            status=status.HTTP_201_CREATED,
        )