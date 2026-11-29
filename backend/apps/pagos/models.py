from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone
from apps.gestion_empresarial.models import Cliente

class Tarjeta(models.Model):
    CREDITO = "Credito"
    DEBITO = "Debito"

    TIPO_TARJETA_CHOICES = [
        (CREDITO, CREDITO),
        (DEBITO, DEBITO)
    ]

    id_tarjeta = models.AutoField(primary_key=True)   
    id_cliente = models.ForeignKey(Cliente, db_column='id_cliente', blank=True, null=True, on_delete=models.RESTRICT)
    nombre_titular = models.CharField(max_length=30)
    numero_tarjeta = models.CharField(max_length=30)
    fecha_vencimiento = models.DateField()
    cvv = models.CharField(max_length=4)
    tipo_tarjeta = models.CharField(
        max_length=30, 
        choices=TIPO_TARJETA_CHOICES, 
        default=DEBITO
    )

    class Meta:
        managed = False
        db_table = 'tarjetas'

    def clean(self):
        super().clean()

        if self.fecha_vencimiento and self.fecha_vencimiento <= timezone.now().date():
            raise ValidationError({
                'fecha_vencimiento': 'La fecha de vencimiento debe ser posterior a la fecha actual.'
            })

class MetodoPago(models.Model): 
    CONTADO = "Contado"
    CREDITO = "Credito"

    CONDICIONES_PAGO_CHOICES = [
        (CONTADO, CONTADO),
        (CREDITO, CREDITO),
    ]

    id_metodo_pago = models.AutoField(primary_key=True)
    nombre = models.CharField(max_length=100)
    descripcion = models.CharField(max_length=100)
    condicion_pago = models.CharField(
        max_length=50, 
        choices=CONDICIONES_PAGO_CHOICES, 
        default=CONTADO
    )
    numero_referencia = models.CharField(max_length=50)
    pago_con_tarjeta = models.BooleanField()

    class Meta:
       managed = False
       db_table = 'metodos_pago'



class Pago(models.Model):
    id_pago = models.AutoField(primary_key=True)
    id_metodo_pago = models.ForeignKey(MetodoPago, db_column='id_metodo_pago', on_delete=models.RESTRICT)
    codigo_pago = models.CharField(max_length=50, unique=True)
    fecha_emision = models.DateTimeField(auto_now_add=True)
    monto_pagado = models.DecimalField(max_digits=19, decimal_places=2, validators=[MinValueValidator(0.01)])
    estado = models.BooleanField(default=True)

    class Meta:
       managed = False
       db_table = 'pagos'

class DetallesPagoTarjeta(models.Model):
    id_detalles_pagos_tarjetas = models.AutoField(primary_key=True)
    id_pago = models.ForeignKey(Pago, db_column='id_pago', on_delete=models.RESTRICT)
    id_tarjeta = models.ForeignKey(Tarjeta, db_column='id_tarjeta', on_delete=models.RESTRICT)
    codigo_autorizacion = models.CharField(unique=True, max_length=50)

    class Meta: 
       managed = False
       db_table = 'detalles_pagos_tarjetas'