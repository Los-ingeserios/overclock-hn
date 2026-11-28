from datetime import date
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.direcciones.models import Pais
from apps.inventario.models import (
    Categoria,
    Especificacion,
    Marca,
    Producto,
    Promocion,
    PromocionProducto,
    TipoPromocion,
)

PAISES_DATA = [
    "China",
    "Taiwan",
    "Estados Unidos",
    "Corea del Sur",
    "Japón",
    "Suiza",
]

CATEGORIAS_DATA = [
    ("Laptops", "Equipos portátiles empresariales y gaming de alto rendimiento."),
    ("Tarjetas Gráficas", "GPUs dedicadas para gaming 1440p/4K, renderizado e IA."),
    ("Procesadores", "CPUs de escritorio multi-núcleo para productividad y gaming."),
    ("Memorias RAM", "Kits de memoria DDR4 y DDR5 de alta frecuencia."),
    ("Almacenamiento", "Unidades SSD NVMe PCIe 4.0 de alta velocidad."),
    ("Monitores", "Pantallas IPS y OLED de alta tasa de refresco."),
    ("Periféricos", "Teclados mecánicos, mouse gamer y audio profesional."),
    ("Placas Base", "Motherboards ATX y Micro-ATX con soporte DDR5 y WiFi."),
    ("Fuentes de Poder", "Fuentes certificadas 80+ Gold totalmente modulares."),
    ("Gabinetes", "Cases con flujo de aire optimizado y vidrio templado."),
]

MARCAS_DATA = [
    ("ASUS", "Taiwan"),
    ("MSI", "Taiwan"),
    ("AMD", "Estados Unidos"),
    ("Corsair", "Estados Unidos"),
    ("Kingston", "Estados Unidos"),
    ("HyperX", "Estados Unidos"),
    ("NZXT", "Estados Unidos"),
    ("DELL", "Estados Unidos"),
    ("LG", "Corea del Sur"),
    ("Logitech", "Suiza"),
    ("Sony", "Japón"),
]

PRODUCTOS_DATA = [
    {
        "sku": "GP-AS-01",
        "lote": "LOTE-2026-HN-101",
        "modelo": "ASUS TUF GeForce RTX 4070 Super 12GB",
        "categoria": "Tarjetas Gráficas",
        "marca": "ASUS",
        "costo": Decimal("15200.00"),
        "venta": Decimal("18500.00"),
        "stock": 7,
        "descripcion": "Tarjeta gráfica de 12GB GDDR6X con triple ventilador Axial-tech y soporte DLSS 3.5.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=RTX+4070+Super",
        "specs": [
            "Memoria VRAM: 12GB GDDR6X 192-bit",
            "Interfaz: PCI Express 4.0",
            "Salidas: 1x HDMI 2.1a, 3x DisplayPort 1.4a",
            "Fuente recomendada: 750W",
        ],
    },
    {
        "sku": "CP-AM-01",
        "lote": "LOTE-2026-HN-102",
        "modelo": "AMD Ryzen 7 7800X3D 8-Core",
        "categoria": "Procesadores",
        "marca": "AMD",
        "costo": Decimal("9400.00"),
        "venta": Decimal("11800.00"),
        "stock": 10,
        "descripcion": "Procesador líder en gaming con tecnología AMD 3D V-Cache y arquitectura Zen 4.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Ryzen+7+7800X3D",
        "specs": [
            "Núcleos / Hilos: 8 núcleos / 16 hilos",
            "Frecuencia Boost: Hasta 5.0 GHz",
            "Caché L3: 96 MB 3D V-Cache",
            "Socket: AM5 (TDP 120W)",
        ],
    },
    {
        "sku": "RM-CS-01",
        "lote": "LOTE-2026-HN-103",
        "modelo": "Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz",
        "categoria": "Memorias RAM",
        "marca": "Corsair",
        "costo": Decimal("2550.00"),
        "venta": Decimal("3250.00"),
        "stock": 14,
        "descripcion": "Kit de memoria DDR5 optimizado para Intel XMP 3.0 y AMD EXPO con disipador de aluminio.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=32GB+DDR5+6000",
        "specs": [
            "Capacidad: 32GB (2 x 16GB)",
            "Velocidad: DDR5-6000 MT/s",
            "Latencia: CL36",
            "Perfil: Intel XMP 3.0 / AMD EXPO",
        ],
    },
    {
        "sku": "SS-KG-01",
        "lote": "LOTE-2026-HN-104",
        "modelo": "Kingston NV2 1TB NVMe PCIe 4.0 M.2",
        "categoria": "Almacenamiento",
        "marca": "Kingston",
        "costo": Decimal("1350.00"),
        "venta": Decimal("1950.00"),
        "stock": 20,
        "descripcion": "Unidad de estado sólido M.2 2280 de bajo consumo y altas velocidades de lectura.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Kingston+NV2+1TB",
        "specs": [
            "Capacidad: 1 TB",
            "Factor de forma: M.2 2280",
            "Interfaz: NVMe PCIe 4.0 x4",
            "Lectura secuencial: Hasta 3,500 MB/s",
        ],
    },
    {
        "sku": "MN-LG-01",
        "lote": "LOTE-2026-HN-105",
        "modelo": "Monitor LG UltraGear 27'' QHD 165Hz IPS",
        "categoria": "Monitores",
        "marca": "LG",
        "costo": Decimal("5900.00"),
        "venta": Decimal("7400.00"),
        "stock": 6,
        "descripcion": "Monitor gaming 27 pulgadas 2560x1440 con respuesta de 1ms GtG y compatibilidad G-Sync.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=LG+UltraGear+27",
        "specs": [
            "Panel: 27'' Nano IPS QHD (2560x1440)",
            "Tasa de refresco: 165 Hz / 1ms GtG",
            "Sincronización: NVIDIA G-Sync & FreeSync",
            "Puertos: 2x HDMI, 1x DisplayPort 1.4",
        ],
    },
    {
        "sku": "KB-HX-01",
        "lote": "LOTE-2026-HN-106",
        "modelo": "Teclado Mecánico HyperX Alloy Origins RGB",
        "categoria": "Periféricos",
        "marca": "HyperX",
        "costo": Decimal("2100.00"),
        "venta": Decimal("2800.00"),
        "stock": 12,
        "descripcion": "Teclado mecánico compacto con cuerpo de aluminio de grado aeronáutico y switches Red.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=HyperX+Alloy+RGB",
        "specs": [
            "Switches: HyperX Red Lineales",
            "Chasis: Aluminio completo",
            "Iluminación: RGB por tecla personalizable",
            "Cable: USB-C desmontable trenzado",
        ],
    },
    {
        "sku": "MS-LG-01",
        "lote": "LOTE-2026-HN-107",
        "modelo": "Mouse Gamer Logitech G502 HERO 25K",
        "categoria": "Periféricos",
        "marca": "Logitech",
        "costo": Decimal("1150.00"),
        "venta": Decimal("1650.00"),
        "stock": 18,
        "descripcion": "Mouse de alto desempeño con sensor HERO 25K, 11 botones programables y sistema de pesas.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Logitech+G502+HERO",
        "specs": [
            "Sensor: HERO 25K (hasta 25,600 DPI)",
            "Botones: 11 botones programables",
            "Pesas: 5 pesas ajustables de 3.6g",
            "Iluminación: LIGHTSYNC RGB",
        ],
    },
    {
        "sku": "HD-HX-01",
        "lote": "LOTE-2026-HN-108",
        "modelo": "Headset HyperX Cloud II Wireless 7.1",
        "categoria": "Periféricos",
        "marca": "HyperX",
        "costo": Decimal("2600.00"),
        "venta": Decimal("3400.00"),
        "stock": 9,
        "descripcion": "Audífonos inalámbricos de 2.4 GHz con sonido envolvente 7.1 y hasta 30 horas de batería.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Cloud+II+Wireless",
        "specs": [
            "Conectividad: Inalámbrica 2.4 GHz USB",
            "Batería: Hasta 30 horas continuas",
            "Drivers: Dinámicos de 53 mm",
            "Micrófono: Desmontable con cancelación de ruido",
        ],
    },
    {
        "sku": "MB-MS-01",
        "lote": "LOTE-2026-HN-109",
        "modelo": "Motherboard MSI MAG B650 Tomahawk WiFi",
        "categoria": "Placas Base",
        "marca": "MSI",
        "costo": Decimal("4700.00"),
        "venta": Decimal("5900.00"),
        "stock": 8,
        "descripcion": "Placa base ATX socket AM5 con VRM de 14+2 fases, WiFi 6E y triple ranura M.2.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=MSI+B650+WiFi",
        "specs": [
            "Socket / Chipset: AM5 / AMD B650",
            "Memoria: 4x DIMM DDR5 (hasta 192GB)",
            "Red: LAN 2.5G + Wi-Fi 6E + Bluetooth 5.3",
            "Almacenamiento: 3x M.2 PCIe 4.0, 6x SATA",
        ],
    },
    {
        "sku": "PS-CS-01",
        "lote": "LOTE-2026-HN-110",
        "modelo": "Fuente Corsair RM850e 850W 80+ Gold Modular",
        "categoria": "Fuentes de Poder",
        "marca": "Corsair",
        "costo": Decimal("2850.00"),
        "venta": Decimal("3600.00"),
        "stock": 11,
        "descripcion": "Fuente ATX 3.0 totalmente modular con cable 12VHPWR nativo y modo ventilador Zero RPM.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Corsair+RM850e+850W",
        "specs": [
            "Potencia: 850W continuos",
            "Certificación: 80 PLUS Gold",
            "Estándar: ATX 3.0 / PCIe 5.0 (12VHPWR)",
            "Cableado: 100% Modular",
        ],
    },
    {
        "sku": "CS-NZ-01",
        "lote": "LOTE-2026-HN-111",
        "modelo": "Case NZXT H5 Flow RGB Vidrio Templado",
        "categoria": "Gabinetes",
        "marca": "NZXT",
        "costo": Decimal("2250.00"),
        "venta": Decimal("2950.00"),
        "stock": 9,
        "descripcion": "Gabinete Mid-Tower con panel frontal perforado, ventilador dedicado para GPU y cristal templado.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=NZXT+H5+Flow+RGB",
        "specs": [
            "Formato: Mid-Tower (ATX, Micro-ATX, Mini-ITX)",
            "Ventilación: 2x F140 RGB Core + 2x F120Q incluidos",
            "Radiador frontal: Hasta 280 mm",
            "Longitud máx. GPU: 365 mm",
        ],
    },
    {
        "sku": "LP-DL-05",
        "lote": "LOTE-2026-HN-112",
        "modelo": "Laptop Dell Latitude 5440 Core i7 16GB",
        "categoria": "Laptops",
        "marca": "DELL",
        "costo": Decimal("18900.00"),
        "venta": Decimal("23500.00"),
        "stock": 5,
        "descripcion": "Laptop empresarial de 14 pulgadas Full HD, Intel Core i7 13va Gen, 16GB RAM y 512GB NVMe.",
        "img": "https://placehold.co/500x400/2e2e3e/7270ec?text=Dell+Latitude+5440",
        "specs": [
            "Procesador: Intel Core i7-1365U vPro",
            "Memoria RAM: 16GB DDR4 3200MHz",
            "Almacenamiento: 512GB SSD NVMe",
            "Pantalla: 14'' FHD IPS Antirreflejo",
        ],
    },
]

PROMOCIONES_DATA = [
    {
        "tipo": "Oferta Black Tech",
        "tipo_desc": "Descuentos directos de temporada en tarjetas gráficas y laptops.",
        "descuento": Decimal("15.00"),
        "req": 1,
        "ben": 1,
        "skus": [("GP-AS-01", "Ambos"), ("LP-DL-05", "Ambos")],
    },
    {
        "tipo": "Oferta Flash Periféricos",
        "tipo_desc": "Rebajas por tiempo limitado en mouse, teclados y headsets gamer.",
        "descuento": Decimal("20.00"),
        "req": 1,
        "ben": 1,
        "skus": [("KB-HX-01", "Ambos"), ("MS-LG-01", "Ambos"), ("HD-HX-01", "Ambos")],
    },
    {
        "tipo": "Upgrade SSD & RAM",
        "tipo_desc": "Descuento especial para actualizar almacenamiento y memoria de tu PC.",
        "descuento": Decimal("18.00"),
        "req": 1,
        "ben": 1,
        "skus": [("SS-KG-01", "Ambos"), ("RM-CS-01", "Ambos")],
    },
]


class Command(BaseCommand):
    help = "Pobla países, categorías, marcas, 12 productos con especificaciones y promociones vigentes."

    @transaction.atomic
    def handle(self, *args, **options):
        # 1. Países
        paises = {}
        for nombre in PAISES_DATA:
            pais = Pais.objects.filter(nombre__iexact=nombre).first()
            if not pais:
                pais = Pais.objects.create(nombre=nombre, estado=True)
            paises[nombre] = pais

        # 2. Categorías
        categorias = {}
        for nombre, desc in CATEGORIAS_DATA:
            cat = Categoria.objects.filter(nombre__iexact=nombre).first()
            if not cat:
                cat = Categoria.objects.create(nombre=nombre, descripcion=desc)
            categorias[nombre] = cat

        # 3. Marcas
        marcas = {}
        for nombre, pais_nombre in MARCAS_DATA:
            marca = Marca.objects.filter(nombre__iexact=nombre).first()
            if not marca:
                marca = Marca.objects.create(nombre=nombre, id_pais=paises[pais_nombre])
            marcas[nombre] = marca

        # 4. Productos + Especificaciones
        productos_por_sku = {}
        creados = 0
        for item in PRODUCTOS_DATA:
            prod, created = Producto.objects.get_or_create(
                codigo_sku=item["sku"],
                defaults={
                    "id_categoria": categorias[item["categoria"]],
                    "id_marca": marcas[item["marca"]],
                    "numero_lote": item["lote"],
                    "modelo": item["modelo"],
                    "precio_costo": item["costo"],
                    "precio_venta": item["venta"],
                    "stock": item["stock"],
                    "descripcion": item["descripcion"],
                    "url_img": item["img"],
                    "estado": True,
                },
            )
            if created:
                creados += 1
            productos_por_sku[item["sku"]] = prod

            for texto in item["specs"]:
                Especificacion.objects.get_or_create(
                    id_producto=prod,
                    especificacion=texto,
                )

        # 5. Tipos de Promoción, Promociones activas y Promociones-Productos
        promos_creadas = 0
        for pdata in PROMOCIONES_DATA:
            tipo = TipoPromocion.objects.filter(nombre__iexact=pdata["tipo"]).first()
            if not tipo:
                tipo = TipoPromocion.objects.create(
                    nombre=pdata["tipo"],
                    descripcion=pdata["tipo_desc"],
                )

            promo, p_created = Promocion.objects.get_or_create(
                id_tipo_promocion=tipo,
                fecha_inicio=date(2026, 11, 1),
                fecha_vencimiento=date(2026, 12, 31),
                porcentaje_descuento=pdata["descuento"],
                defaults={
                    "cantidad_requerida": pdata["req"],
                    "cantidad_beneficio": pdata["ben"],
                    "estado": True,
                },
            )
            if p_created:
                promos_creadas += 1

            for sku, rol in pdata["skus"]:
                prod = productos_por_sku.get(sku)
                if prod:
                    PromocionProducto.objects.get_or_create(
                        id_promocion=promo,
                        id_producto=prod,
                        rol_producto=rol,
                    )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed listo: {creados} productos nuevos (total en BD: {Producto.objects.count()}) "
                f"y {promos_creadas} promociones nuevas."
            )
        )