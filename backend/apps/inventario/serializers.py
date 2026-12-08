from rest_framework import serializers

from apps.inventario.models import (
    Categoria, Marca, Producto, Especificacion, TipoPromocion,
    Promocion, PromocionProducto
)

# -- SERIALIZERS USADOS PARA LA ADMINISTRACION --
class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = [
            "id_categoria",
            "nombre",
            "descripcion",
        ]
        read_only_fields = ["id_categoria"]

class MarcaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Marca
        fields = [
            "id_marca",
            "id_pais",
            "nombre",
        ]
        read_only_fields = ["id_marca"]

class ProductoAllSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = [
            "id_producto",
            "id_categoria",
            "id_marca",
            "codigo_sku",
            "numero_lote",
            "modelo",
            "precio_costo",
            "precio_venta",
            "stock",
            "descripcion",
            "fecha_ingreso",
            "url_img",
            "estado",
        ]

        read_only_fields = ["id_producto", "fecha_ingreso"]

    def validate(self, attrs):
        instance = self.instance
        precio_costo = attrs.get(
            "precio_costo", instance.precio_costo if instance else None
        )
        precio_venta = attrs.get(
            "precio_venta", instance.precio_venta if instance else None
        )

        if (
            precio_costo is not None
            and precio_venta is not None
            and precio_costo > precio_venta
        ):
            raise serializers.ValidationError(
                {
                    "precio_venta": (
                        "El precio de venta no puede ser menor que el precio de costo."
                    )
                }
            )
        return attrs

class EspecificacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Especificacion
        fields = [
            "id_especificacion",
            "id_producto",
            "especificacion"
        ]
        read_only_fields = ["id_especificacion"]

class TipoPromocionSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoPromocion
        fields = [
            "id_tipo_promocion",
            "nombre",
            "descripcion",
        ]
        read_only_fields = ["id_tipo_promocion"]

class PromocionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promocion
        fields = [
            "id_promocion",
            "id_tipo_promocion",
            "fecha_inicio",
            "fecha_vencimiento",
            "porcentaje_descuento",
            "cantidad_requerida",
            "cantidad_beneficio",
            "estado",
        ]
        read_only_fields = ["id_promocion"]

    def validate(self, attrs):
        instance = self.instance
        fecha_inicio = attrs.get(
            "fecha_inicio", instance.fecha_inicio if instance else None
        )
        fecha_vencimiento = attrs.get(
            "fecha_vencimiento", instance.fecha_vencimiento if instance else None
        )

        if (
            fecha_inicio is not None
            and fecha_vencimiento is not None
            and fecha_vencimiento <= fecha_inicio
        ):
            raise serializers.ValidationError(
                {
                    "fecha_vencimiento": (
                        "La fecha de vencimiento debe ser posterior a la fecha de inicio."
                    )
                }
            )
        return attrs

class PromocionProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromocionProducto
        fields = [
            "id_promocion_producto",
            "id_promocion",
            "id_producto",
            "rol_producto"
        ]
        read_only_fields = ["id_promocion_producto"]

# -- SERIALIZERS USADOS EN EL PANEL DE CLIENTES --
# Esta clase esta pensada para mostrar los datos de los producto a los clientes
class ProductoListSerializer(serializers.ModelSerializer):
    id_categoria = CategoriaSerializer(many=False, read_only=True)
    id_marca = MarcaSerializer(many=False, read_only=True)

    class Meta:
        model = Producto
        fields = [
            "id_producto",
            "codigo_sku",
            "id_categoria",
            "id_marca",
            "modelo",
            "descripcion",
            "precio_venta",
            "stock",
            "url_img"
        ]
        read_only_fields = ["id_producto"]

class ProductoDetailSerializer(ProductoListSerializer):
    especificaciones = EspecificacionSerializer(many=True, read_only=True)

    class Meta(ProductoListSerializer.Meta):
        fields = ProductoListSerializer.Meta.fields + ["especificaciones"]
