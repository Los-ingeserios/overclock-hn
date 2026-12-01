from decimal import Decimal
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.inventario.models import Producto
from apps.proveedores.models import Proveedor

# Create your models here.
class Compra(models.Model):
    id_compra = models.AutoField(primary_key= True)
    id_proveedor = models.ForeignKey(
        Proveedor, 
        related_name='compras',
        db_column='id_proveedor',
        blank=True, 
        null=True, 
        on_delete=models.RESTRICT
    ) 
    numero_compra = models.CharField(unique=True , max_length= 20)
    fecha_compra = models.DateTimeField(auto_now_add=True)
    subtotal = models.DecimalField(
        max_digits=19 , 
        decimal_places= 2,
        validators=[
            MinValueValidator(Decimal("0"), "El subtotal no puede ser negativo")
        ]
    )  
    isv = models.DecimalField(
        max_digits= 19 ,  
        decimal_places= 2, 
        validators=[
            MinValueValidator(Decimal("0"), "El impuesto no puede ser negativo"),
            MaxValueValidator(Decimal("1"), "El porcentaje de isv no puede ser mayor que 1"),
        ]
    )
    monto_isv = models.DecimalField(
        max_digits=19, 
        decimal_places= 2,
        validators=[
            MinValueValidator(Decimal("0"), "El monto de isv no puede ser negativo")
        ]
    )
    total = models.DecimalField(
        max_digits= 19, 
        decimal_places= 2,
        validators=[
            MinValueValidator(Decimal("0"), "El total no puede ser negativo")
        ]
    )

    class Meta: 
        managed = False
        db_table = 'compras'

    def __str__(self):
        return f"Compra #{self.id_compra} - {self.numero_compra}"

class DetallesCompra(models.Model):
    id_detalles_compras = models.AutoField(primary_key= True)
    id_compra = models.ForeignKey(
        Compra,
        related_name='detalles_compras',
        db_column= 'id_compra', 
        blank= True, 
        null= True, 
        on_delete=models.CASCADE
    )
    id_producto = models.ForeignKey(
        Producto,
        related_name='detalles_compras',
        db_column='id_producto', 
        blank = True,
        null = True, 
        on_delete= models.RESTRICT
    )
    cantidad = models.IntegerField(
        validators=[
            MinValueValidator(1, "La cantidad comprada no puede ser menor que 1")
        ]
    )
    precio_compra = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal("0"), "El precio de compra no puede ser negativo")
        ]
    )
    subtotal = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal("0"), "El subtotal de esta compra no debe ser negativo")
        ]
    )

    class Meta:
        managed = False
        db_table = 'detalles_compras'

    def __str__(self):
        return f"Detalle de compra {self.id_detalles_compras} - Compra {self.id_compra}"
    