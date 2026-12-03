from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from apps.facturacion.models import Factura
from apps.gestion_empresarial.models import Cliente


class Tarjeta(models.Model):
    CREDITO = "Credito"
    DEBITO = "Debito"

    TIPO_TARJETA_CHOICES = [
        (CREDITO, CREDITO),
        (DEBITO, DEBITO),
    ]

    id_tarjeta = models.AutoField(primary_key=True)
    id_cliente = models.ForeignKey(
        Cliente,
        related_name="tarjetas",
        db_column="id_cliente",
        blank=True,
        null=True,
        on_delete=models.RESTRICT,
    )
    nombre_titular = models.CharField(max_length=100)
    numero_tarjeta = models.CharField(max_length=20, unique=True)
    fecha_vencimiento = models.DateField()
    cvv = models.CharField(max_length=4)
    tipo_tarjeta = models.CharField(
        max_length=20,
        choices=TIPO_TARJETA_CHOICES,
        default=DEBITO,
    )

    class Meta:
        managed = False
        db_table = "tarjetas"

    def clean(self):
        super().clean()

        if self.fecha_vencimiento and self.fecha_vencimiento < timezone.localdate():
            raise ValidationError(
                {"fecha_vencimiento": "La tarjeta se encuentra vencida."}
            )

    def __str__(self):
        return f"Tarjeta #{self.id_tarjeta} - ****{self.numero_tarjeta[-4:]}"


class MetodoPago(models.Model):
    CONTADO = "Contado"
    CREDITO = "Credito"

    CONDICIONES_PAGO_CHOICES = [
        (CONTADO, CONTADO),
        (CREDITO, CREDITO),
    ]

    id_metodo_pago = models.AutoField(primary_key=True)
    nombre = models.CharField(max_length=100)
    descripcion = models.CharField(max_length=500, blank=True, null=True)
    condicion_pago = models.CharField(
        max_length=20,
        choices=CONDICIONES_PAGO_CHOICES,
        default=CONTADO,
    )
    numero_referencia = models.CharField(max_length=50, unique=True)
    pago_con_tarjeta = models.BooleanField()

    class Meta:
        managed = False
        db_table = "metodos_pago"

    def __str__(self):
        return f"Metodo de pago #{self.id_metodo_pago}, Nombre: {self.nombre}, Referencia: {self.numero_referencia}"


class Pago(models.Model):
    PENDIENTE = "Pendiente"
    CANCELADO = "Cancelado"
    COMPLETADO = "Completado"

    ESTADOS_PAGO_CHOICES = [
        (PENDIENTE, PENDIENTE),
        (CANCELADO, CANCELADO),
        (COMPLETADO, COMPLETADO),
    ]

    id_pago = models.AutoField(primary_key=True)
    id_factura = models.ForeignKey(
        Factura,
        related_name="pagos",
        db_column="id_factura",
        on_delete=models.CASCADE,
    )
    id_metodo_pago = models.ForeignKey(
        MetodoPago,
        related_name="pagos",
        db_column="id_metodo_pago",
        on_delete=models.RESTRICT,
    )
    codigo_pago = models.CharField(max_length=20, unique=True)
    fecha_emision = models.DateTimeField(auto_now_add=True)
    monto_pagado = models.DecimalField(
        max_digits=19,
        decimal_places=4,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    estado = models.CharField(
        max_length=20, choices=ESTADOS_PAGO_CHOICES, default=PENDIENTE
    )

    class Meta:
        managed = False
        db_table = "pagos"

    def __str__(self):
        return f"Pago #{self.id_pago} - {self.codigo_pago}"


class DetallesPagoTarjeta(models.Model):
    id_detalles_pagos_tarjetas = models.AutoField(primary_key=True)
    id_pago = models.ForeignKey(
        Pago,
        related_name="detalles_pagos_tarjetas",
        db_column="id_pago",
        on_delete=models.CASCADE,
    )
    id_tarjeta = models.ForeignKey(
        Tarjeta,
        related_name="detalles_pagos_tarjetas",
        db_column="id_tarjeta",
        on_delete=models.RESTRICT,
    )
    codigo_autorizacion = models.CharField(unique=True, max_length=50)

    class Meta:
        managed = False
        db_table = "detalles_pagos_tarjetas"

    def __str__(self):
        return f"Detalle de pago #{self.id_detalles_pagos_tarjetas} - {self.codigo_autorizacion}"