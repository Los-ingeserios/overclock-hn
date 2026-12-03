from django.db import IntegrityError
from django.db.models.deletion import ProtectedError, RestrictedError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        return response

    if isinstance(exc, (RestrictedError, ProtectedError)):
        return Response(
            {
                "detail": (
                    "No se puede eliminar este registro porque está siendo utilizado "
                    "por otros registros relacionados."
                )
            },
            status=status.HTTP_409_CONFLICT,
        )

    if isinstance(exc, IntegrityError):
        return Response(
            {
                "detail": (
                    "No se pudo completar la operación por una restricción de integridad "
                    "en la base de datos (registro duplicado o relacionado)."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    return None