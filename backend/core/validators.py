import re
from rest_framework import serializers

PHONE_REGEX = re.compile(r"^\+?[\d\s\-()]{8,20}$")

def validar_telefono(value: str) -> str:
    clean = value.strip()
    digits = re.sub(r"\D", "", clean)
    if not PHONE_REGEX.fullmatch(clean) or not (8 <= len(digits) <= 15):
        raise serializers.ValidationError(
            "El número de teléfono no es válido (usa entre 8 y 15 dígitos, ej. +504 9812-3456)."
        )
    return clean