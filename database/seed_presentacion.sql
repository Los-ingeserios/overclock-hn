BEGIN;

-- ============================================================================
-- 1. GEOGRAFÍA E INFRAESTRUCTURA BASE
-- ============================================================================
INSERT INTO paises (nombre, estado)
VALUES ('Honduras', TRUE),
       ('Estados Unidos', TRUE),
       ('Japón', TRUE),
       ('Taiwán', TRUE),
       ('Alemania', TRUE);

INSERT INTO departamentos (id_pais, nombre, estado)
VALUES (1, 'Francisco Morazán', TRUE),
       (1, 'Cortés', TRUE),
       (1, 'Atlántida', TRUE),
       (1, 'Choluteca', TRUE),
       (1, 'Comayagua', TRUE),
       (1, 'Copán', TRUE);

INSERT INTO ciudades (id_departamento, nombre, codigo_postal, estado)
VALUES (1, 'Tegucigalpa', '11101', TRUE),
       (2, 'San Pedro Sula', '21101', TRUE),
       (3, 'La Ceiba', '31101', TRUE),
       (4, 'Choluteca', '41101', TRUE),
       (5, 'Comayagua', '12101', TRUE),
       (6, 'Santa Rosa de Copán', '15101', TRUE);

-- IDs 1..6: Sucursales, Proveedores y Empresas Repartidoras
-- IDs 7..16: Direcciones exclusivas de Clientes (direcciones_clientes.id_direccion es UNIQUE)
INSERT INTO direcciones (id_ciudad, calle, referencias)
VALUES (1, 'Bulevar Morazán, Plaza Central', 'Frente a Centro Comercial Plaza Morazán'),
       (1, 'Colonia Palmira, Ave. República de Chile', 'Edificio Overclock HN, Piso 2'),
       (2, 'Barrio Los Andes, 7 Calle', 'Contiguo a Banco Ficohsa'),
       (2, 'Bulevar del Norte, Km 3', 'Frente a ZIP San José'),
       (3, 'Avenida San Isidro, Calle 8', 'Frente al Parque Central'),
       (4, 'Barrio El Centro, Calle Vicente Williams', 'Media cuadra al sur de la catedral'),
       -- Direcciones de clientes (IDs 7..16)
       (1, 'Colonia Lomas del Guijarro, Calle Principal', 'Torre Corporativa Nivel 5, Oficina 502'),
       (1, 'Colonia Tepeyac, Avenida Luis Bográn', 'Casa #412, portón gris frente a parqueo'),
       (2, 'Colonia Trejo, 10 Calle, 22 Avenida', 'Edificio Creativo Norte, local 3'),
       (2, 'Residencial Los Álamos, Bloque C', 'Casa #18, segunda entrada'),
       (3, 'Colonia El Naranjal, Calle 14', 'Edificio Ingeniería Atlántida'),
       (1, 'Residencial El Trapiche, 3ra Etapa', 'Bloque K, casa #24'),
       (2, 'Barrio Río de Piedras, 19 Avenida', 'Torre Empresarial, Piso 4'),
       (1, 'Colonia Kennedy, 2da Entrada', 'Bloque 25, casa esquina color blanco'),
       (1, 'Colonia Miramontes, 5ta Calle', 'Apartamentos Miramontes, Apto 2B'),
       (5, 'Barrio Torondón, Calle del Comercio', 'Contiguo a Farmacia Kielsa');

-- ============================================================================
-- 2. CATEGORÍAS, MARCAS, PRODUCTOS Y ESPECIFICACIONES
-- ============================================================================
INSERT INTO categorias (nombre, descripcion)
VALUES ('Tarjetas Gráficas', 'GPUs de alto rendimiento para Gaming, Renderizado 3D e IA'),
       ('Procesadores', 'CPUs Intel Core y AMD Ryzen de última generación'),
       ('Memorias RAM', 'Módulos de memoria DDR4 y DDR5 de alta frecuencia y baja latencia'),
       ('Almacenamiento', 'Discos de estado sólido NVMe M.2 y SSD SATA de alta velocidad'),
       ('Placas Base', 'Motherboards Socket AM5 y LGA1700 para gaming y entusiastas'),
       ('Fuentes de Poder', 'PSUs certificadas 80 Plus Gold y Platinum modulares'),
       ('Refrigeración y Gabinetes', 'Sistemas de enfriamiento líquido AIO y chasis con flujo de aire optimizado'),
       ('Monitores', 'Pantallas Gaming de alta frecuencia (144Hz - 360Hz) e IPS/OLED'),
       ('Periféricos', 'Teclados mecánicos, mouses de alta precisión y auriculares gaming'),
       ('Videojuegos', 'Juegos físicos y ediciones especiales para consolas y PC');

INSERT INTO marcas (id_pais, nombre)
VALUES (2, 'NVIDIA'),        -- 1
       (2, 'AMD'),           -- 2
       (4, 'ASUS'),          -- 3
       (4, 'MSI'),           -- 4
       (4, 'Gigabyte'),      -- 5
       (2, 'Corsair'),       -- 6
       (3, 'Samsung'),       -- 7
       (4, 'Kingston'),      -- 8
       (2, 'Logitech G'),    -- 9
       (2, 'Razer'),         -- 10
       (2, 'EVGA'),          -- 11
       (5, 'Be Quiet!'),     -- 12
       (2, 'Rockstar Games'),-- 13
       (2, 'Intel');         -- 14

INSERT INTO productos (id_categoria, id_marca, codigo_sku, numero_lote, modelo, descripcion, precio_costo, precio_venta, stock, fecha_ingreso, url_img, estado)
VALUES (9, 9,  'KEY-G915', 'LOT-2026-PER-001',  'Logitech G915 LIGHTSPEED Wireless RGB Mechanical', 'Teclado mecánico ultra delgado inalámbrico con switches GL Tactile y batería de 40h.', 4100.0000,  5399.0000, 17, '2026-09-01 09:00:00', 'https://resource.logitechg.com/w_544,h_466,ar_7:6,c_pad,q_auto,f_auto,dpr_2.0/d_transparent.gif/content/dam/gaming/en/products/g915/g915-gallery-2.png', TRUE),
       (1, 3,  'GPU-4090', 'LOT-2026-GPU-001',  'ASUS ROG Strix GeForce RTX 4090 OC 24GB', 'Tarjeta gráfica insignia con 24GB GDDR6X, DLSS 3.5 y sistema de enfriamiento vapor chamber.', 44000.0000, 53999.0000, 8,  '2026-09-01 09:00:00', 'https://dlcdnwebimgs.asus.com/gain/EFF9D6D8-2F6C-4E76-989F-E5DB594052BA/w717/h525/fwebp', TRUE),
       (3, 6,  'RAM-32GB', 'LOT-2026-RAM-001',  'Corsair Vengeance RGB DDR5 32GB (2x16GB) 6000MHz', 'Kit de memoria DDR5 de ultra baja latencia CL30 optimizado para AMD EXPO e Intel XMP 3.0.', 2900.0000,  3899.0000, 25, '2026-09-01 09:00:00', 'https://assets.corsair.com/image/upload/c_pad,q_85,h_1616,w_1616,f_auto/products/Memory/vengeance-rgb-ddr5-blk-config/Gallery/Vengeance-RGB-DDR5-2UP-BLACK_01.webp', TRUE),
       (2, 14, 'CPU-1490', 'LOT-2026-CPU-003',  'Intel Core i9-14900K 24-Cores', 'Procesador insignia de 24 núcleos (8P+16E) hasta 6.0 GHz en Socket LGA1700.', 14200.0000, 17899.0000, 9,  '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/619ytLAytAL._AC_SL1500_.jpg', TRUE),
       (1, 2,  'GPU-7900', 'LOT-2026-GPU-002',  'AMD Radeon RX 7900 XTX 24GB', 'Potencia nativa 4K con arquitectura RDNA 3 y 24GB de memoria de alta velocidad.', 26000.0000, 31999.0000, 10, '2026-09-01 09:00:00', 'https://www.amd.com/content/dam/amd/en/images/products/graphics/2648997-amd-radeon-7900xtx.jpg', TRUE),
       (1, 4,  'GPU-4070', 'LOT-2026-GPU-003',  'MSI Gaming X Slim GeForce RTX 4070 Ti SUPER 16GB', 'Excelente rendimiento 1440p y 4K con consumo de energía optimizado y ventiladores Torx 5.0.', 19500.0000, 23999.0000, 12, '2026-09-01 09:00:00', 'https://storage-asset.msi.com/global/picture/product/product_17046991811c9eb5d51a82095c16a47e5200365e92.webp', TRUE),
       (3, 8,  'RAM-64GB', 'LOT-2026-RAM-002',  'Kingston FURY Beast DDR5 64GB (2x32GB) 5600MHz', 'Capacidad masiva para estaciones de trabajo y edición de video 8K con disipador de aluminio.', 4800.0000,  6299.0000, 15, '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/715QXNdKxiL._AC_SL1500_.jpg', TRUE),
       (7, 6,  'COOL-360', 'LOT-2026-COOL-001', 'Corsair iCUE LINK H150i RGB 360mm AIO', 'Refrigerador líquido AIO premium con pantalla LCD de 2.1 pulg y cableado inteligente iCUE Link.', 5200.0000,  6899.0000, 12, '2026-09-01 09:00:00', 'https://assets.corsair.com/image/upload/c_pad,q_85,h_1616,w_1616,f_auto/products/Liquid-Cooling/CW-9061003-WW/iCUE_LINK_H150i_RGB_01.webp', TRUE),
       (5, 4,  'MB-Z790',  'LOT-2026-MB-002',   'MSI MPG Z790 Carbon WiFi', 'Placa base para procesadores Intel 14ª gen con soporte DDR5 7600+ MHz y puerto LAN 2.5G.', 8900.0000,  11299.0000, 10, '2026-09-01 09:00:00', 'https://storage-asset.msi.com/global/picture/product/product_1695178349a5bd9a3706df397c4517904340153dfd.webp', TRUE),
       (5, 3,  'MB-X670',  'LOT-2026-MB-001',   'ASUS ROG Crosshair X670E Hero', 'Placa base Socket AM5 PCIe 5.0 con VRM de 18+2 fases, Wi-Fi 6E y audio SupremeFX.', 12000.0000, 15499.0000, 6,  '2026-09-01 09:00:00', 'https://dlcdnwebimgs.asus.com/gain/F17834FA-586C-40FA-A2AD-24D07A3431A0/w717/h525/fwebp', TRUE),
       (4, 7,  'SSD-02TB', 'LOT-2026-SSD-001',  'Samsung 990 PRO NVMe M.2 SSD 2TB', 'El SSD PCIe 4.0 más rápido con velocidades de lectura de hasta 7,450 MB/s y disipador.', 3600.0000,  4799.0000, 30, '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/71OWtcxKgvL._AC_SL1500_.jpg', TRUE),
       (4, 8,  'SSD-01TB', 'LOT-2026-SSD-002',  'Kingston KC3000 PCIe 4.0 NVMe M.2 SSD 1TB', 'Rendimiento constante de 7,000 MB/s ideal para instalación de SO y juegos exigentes.', 1900.0000,  2599.0000, 40, '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/413f1IysYyL._AC_SL1000_.jpg', TRUE),
       (7, 12, 'CASE-H9',  'LOT-2026-CASE-001', 'Be Quiet! Shadow Base 800 FX Black', 'Chasis Mid-Tower con iluminación ARGB, excelente flujo de aire y paneles insonorizados.', 3800.0000,  4999.0000, 8,  '2026-09-01 09:00:00', 'https://www.bequiet.com/cdn/shop/files/ImageServer_99eefcef-e163-4bb7-ab36-01e987c5676b.webp?v=1795681939&width=3840', TRUE),
       (9, 10, 'MOU-PROX', 'LOT-2026-PER-002',  'Razer Viper V3 Pro Ultra-Lightweight Wireless', 'Mouse ultraligero de 54 gramos con sensor óptico Focus Pro 35K y polling rate de 8000Hz.', 2800.0000,  3699.0000, 20, '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/61BJ2MpgTTL._AC_SL1500_.jpg', TRUE),
       (8, 7,  'MON-34IN', 'LOT-2026-MON-002',  'Samsung Odyssey OLED G8 34" Curved 175Hz', 'Pantalla ultrawide curva QD-OLED con procesador Neo Quantum y diseño ultra delgado.', 22000.0000, 28999.0000, 4,  '2026-09-01 09:00:00', 'https://images.samsung.com/is/image/samsung/p6pim/latin/ls34bg850slxzp/gallery/latin-odyssey-oled-g8-g85sb-ls34bg850slxzp-537588206?$1164_776_PNG$', TRUE),
       (2, 2,  'CPU-7950', 'LOT-2026-CPU-002',  'AMD Ryzen 9 7950X 16-Core', 'Máximo rendimiento para creación de contenido y multitarea pesada con 32 hilos.', 13500.0000, 16999.0000, 13, '2026-09-01 09:00:00', 'https://www.amd.com/content/dam/amd/en/images/products/processors/ryzen/2505503-ryzen-9-7900x.jpg', TRUE),
       (2, 2,  'CPU-7800', 'LOT-2026-CPU-001',  'AMD Ryzen 7 7800X3D 8-Core', 'El procesador gaming más rápido del mundo con tecnología 3D V-Cache y Socket AM5.', 8800.0000,  11499.0000, 19, '2026-09-01 09:00:00', 'https://www.amd.com/content/dam/amd/en/images/products/processors/ryzen/2505503-ryzen-7-7800x3d-front.jpg', TRUE),
       (8, 3,  'MON-27IN', 'LOT-2026-MON-001',  'ASUS ROG Swift OLED PG27AQDM 27" 240Hz', 'Monitor Gaming OLED QHD (2560x1440) con 0.03ms de respuesta y cobertura DCI-P3 99%.', 19000.0000, 24499.0000, 5,  '2026-09-01 09:00:00', 'https://dlcdnwebimgs.asus.com/gain/59F76A27-DF1B-4EB6-A47A-9604D403C261/w717/h525/fwebp', TRUE),
       (6, 6,  'PSU-1000', 'LOT-2026-PSU-001',  'Corsair RM1000x Shift 1000W 80 Plus Gold', 'Fuente ATX 3.0 totalmente modular con conector PCIe 5.0 12VHPWR y puertos laterales.', 4500.0000,  5899.0000, 14, '2026-09-01 09:00:00', 'https://m.media-amazon.com/images/I/81J2qQrXAUL._AC_SL1500_.jpg', TRUE),
       (10, 13,'vj-as-01', 'LOTE-VJ-1',         'GTA VI PS5', 'Juego mundo abierto de nueva generación para PlayStation 5.', 1850.0000,  2100.0000, 21, '2026-11-28 10:00:00', 'https://assets.mmsrg.com/isr/166325/c1/-/ASSET_MMS_188349425?x=697&y=523&format=webp&quality=60&sp=yes&strip=yes&trim=yes&ex=697&ey=523&align=center&resizesource&unsharp=0.5x0.5', TRUE);

-- Especificaciones correctamente alineadas a cada id_producto (1..20)
INSERT INTO especificaciones (id_producto, especificacion)
VALUES (1,  'Conexión: Inalámbrica LIGHTSPEED 1ms & Bluetooth'),
       (1,  'Switches: Mecánicos de perfil bajo GL Tactile'),
       (1,  'Chasis: Aleación de aluminio aeronáutico 5052'),
       (2,  'Memoria VRAM: 24GB GDDR6X (384-bit)'),
       (2,  'Núcleos CUDA: 16,384 Cores'),
       (2,  'Conectores: 1x 16-pin PCIe 5.0 (12VHPWR)'),
       (2,  'Fuente recomendada: 850W - 1000W ATX 3.0'),
       (3,  'Capacidad: 32GB Kit (2x16GB)'),
       (3,  'Frecuencia: DDR5-6000MHz'),
       (3,  'Latencia: CL30-36-36-76 (1.4V)'),
       (3,  'Perfil: AMD EXPO & Intel XMP 3.0 Ready'),
       (4,  'Socket: Intel LGA1700'),
       (4,  'Núcleos: 24 Núcleos (8 Performance + 16 Efficient)'),
       (4,  'Frecuencia Máxima: 6.0 GHz Thermal Velocity Boost'),
       (4,  'Soporte de memoria: DDR4 & DDR5 Dual Channel'),
       (5,  'Memoria VRAM: 24GB GDDR6 (384-bit)'),
       (5,  'Arquitectura: AMD RDNA 3'),
       (5,  'Conectores: 2x 8-pin PCIe'),
       (5,  'Salidas de video: DisplayPort 2.1 & HDMI 2.1'),
       (6,  'Memoria VRAM: 16GB GDDR6X (256-bit)'),
       (6,  'Núcleos CUDA: 8,448 Cores'),
       (6,  'Sistema de refrigeración: Tri Frozr 3 con Torx Fan 5.0'),
       (7,  'Capacidad: 64GB Kit (2x32GB)'),
       (7,  'Frecuencia: DDR5-5600MHz'),
       (7,  'Disipador: Aluminio negro de perfil bajo'),
       (8,  'Tamaño del Radiador: 360mm (3x 120mm Fans RX120)'),
       (8,  'Pantalla: IPS LCD 2.1" 480x480 a 60 FPS'),
       (8,  'Compatibilidad: LGA1700, AM5, AM4'),
       (9,  'Socket: Intel LGA1700 para 12ª, 13ª y 14ª Gen'),
       (9,  'Memoria: 4x DDR5 hasta 7600+ MHz (OC)'),
       (9,  'Audio: Realtek ALC4080 Codec HD'),
       (10, 'Socket: AMD AM5 para Ryzen serie 7000/8000/9000'),
       (10, 'Ranura PCIe: PCIe 5.0 x16 SafeSlot'),
       (10, 'Almacenamiento M.2: 5x M.2 (2x PCIe 5.0)'),
       (10, 'Conectividad: Wi-Fi 6E + Ethernet 2.5G'),
       (11, 'Factor de Forma: M.2 2280 NVMe PCIe 4.0 x4'),
       (11, 'Lectura Secuencial: Hasta 7,450 MB/s'),
       (11, 'Escritura Secuencial: Hasta 6,900 MB/s'),
       (11, 'TBW (Terabytes Escritos): 1,200 TBW'),
       (12, 'Factor de Forma: M.2 2280 NVMe PCIe 4.0'),
       (12, 'Lectura Secuencial: Hasta 7,000 MB/s'),
       (12, 'Controlador: Phison E18'),
       (13, 'Formato: ATX / E-ATX Mid-Tower'),
       (13, 'Ventiladores incluidos: 4x Light Wings 140mm PWM'),
       (13, 'Panel lateral: Cristal templado de alta transparencia'),
       (14, 'Sensor: Óptico Focus Pro 35K Gen-2'),
       (14, 'Peso: 54 gramos (Diseño ultra liviano)'),
       (14, 'Polling Rate: Hasta 8000Hz verdadero'),
       (15, 'Panel: 34" UWQHD (3440x1440) Curvo 1800R QD-OLED'),
       (15, 'Tasa de refresco: 175Hz / AMD FreeSync Premium Pro'),
       (15, 'Conectividad: Micro HDMI 2.1, Mini DP, USB-C 65W'),
       (16, 'Socket: AMD AM5'),
       (16, 'Núcleos/Hilos: 16 Núcleos / 32 Hilos'),
       (16, 'Frecuencia Boost: Hasta 5.7 GHz'),
       (16, 'TDP: 170W'),
       (17, 'Socket: AMD AM5'),
       (17, 'Núcleos/Hilos: 8 Núcleos / 16 Hilos'),
       (17, 'Caché total: 104MB (L2+L3 3D V-Cache)'),
       (17, 'Frecuencia: 4.2 GHz Base / 5.0 GHz Boost'),
       (18, 'Panel: 27" QHD (2560x1440) OLED'),
       (18, 'Tasa de refresco: 240Hz / Tiempo respuesta 0.03ms'),
       (18, 'Brillo Máximo: 1000 nits (HDR)'),
       (19, 'Potencia: 1000W Certificación 80 Plus Gold'),
       (19, 'Normativa: ATX 3.0 & PCIe 5.0 Native'),
       (19, 'Cableado: 100% Modular con conexiones laterales Shift'),
       (20, 'Plataforma: PlayStation 5 (Edición Física)'),
       (20, 'Resolución: 4K Nativo con soporte HDR y Ray Tracing'),
       (20, 'Género: Acción y Aventura Mundo Abierto');

-- ============================================================================
-- 3. PROMOCIONES VIGENTES DE DICIEMBRE 2026
-- ============================================================================
INSERT INTO tipo_promocion (nombre, descripcion)
VALUES ('Descuento Porcentual Directo', 'Aplicación de un porcentaje de rebaja sobre el precio de lista del producto'),
       ('Especial Overclock Gamer', 'Promoción especial por tiempo limitado en componentes seleccionados');

INSERT INTO promociones (id_tipo_promocion, fecha_inicio, fecha_vencimiento, porcentaje_descuento, cantidad_requerida, cantidad_beneficio, estado)
VALUES (1, '2026-12-01', '2026-12-31', 0.15, 1, 1, TRUE),
       (1, '2026-12-01', '2026-12-31', 0.20, 1, 1, TRUE),
       (2, '2026-12-01', '2026-12-25', 0.10, 1, 1, TRUE);

INSERT INTO promociones_productos (id_promocion, id_producto, rol_producto)
VALUES (1, 1,  'Ambos'), -- Logitech G915 (15%)
       (1, 4,  'Ambos'), -- Intel i9-14900K (15%)
       (2, 7,  'Ambos'), -- Kingston FURY 64GB (20%)
       (2, 9,  'Ambos'), -- MSI Z790 Carbon (20%)
       (3, 16, 'Ambos'); -- AMD Ryzen 9 7950X (10%)

-- ============================================================================
-- 4. SUCURSALES, PROVEEDORES, LOGÍSTICA Y PERSONAL
-- ============================================================================
INSERT INTO sucursales (id_direccion, rtn, correo, hora_apertura, hora_cierre, telefono, fecha_inauguracion, estado)
VALUES (1, '08011999123456', 'sucursal.morazan@overclock.hn',  '08:00:00', '18:00:00', '+504 2239-0001', '2025-01-15', TRUE),
       (3, '05011999123456', 'sucursal.losandes@overclock.hn', '08:30:00', '18:30:00', '+504 2550-0002', '2025-04-10', TRUE),
       (5, '01011999123456', 'sucursal.laceiba@overclock.hn',  '09:00:00', '17:30:00', '+504 2440-0003', '2025-08-20', TRUE);

INSERT INTO proveedores (id_direccion, rtn, nombre, telefono, correo, estado)
VALUES (2, '08011985654321', 'Distribuidora Tech Honduras S. de R.L.', '+504 2235-8888', 'ventas@techhn.com', TRUE),
       (4, '05011988998877', 'Importadora de Hardware del Norte',      '+504 2552-4444', 'contacto@hardwarenorte.hn', TRUE),
       (6, '06011990112233', 'Componentes Industriales Choluteca',     '+504 2782-1111', 'proveedores@compochol.com', TRUE);

INSERT INTO empresas_repartidoras (id_direccion, rtn, nombre, correo, telefono, fecha_registro, estado)
VALUES (3, '05011995112233', 'Speedy Delivery Express HN', 'contacto@speedy.hn',       '+504 9988-7766', '2025-06-01', TRUE),
       (1, '08011996445566', 'Cargo Express Honduras',     'servicio@cargoexpress.hn', '+504 9877-6655', '2025-07-15', TRUE);

INSERT INTO repartidores (id_empresa, dni, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, telefono, estado)
VALUES (1, '0801200012345', 'Carlos', 'Eduardo', 'Mendoza',   'Gómez',    '2000-05-12', '+504 9544-3322', TRUE),
       (1, '0501200123456', 'José',   'Luis',    'Hernández', 'Pineda',   '2001-09-25', '+504 9633-2211', TRUE),
       (2, '0101199934567', 'Marcos', 'Antonio', 'Reyes',     'Castillo', '1999-11-04', '+504 9722-1100', TRUE);

INSERT INTO vendedores (dni, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_contratacion, fecha_nacimiento, telefono, estado)
VALUES ('0801199201111', 'Daniel',  'Alejandro', 'Flores',    'Mejía',    '2025-02-01', '1992-03-14', '+504 9401-1001', TRUE),
       ('0501199402222', 'Andrea',  'Paola',     'Zelaya',    'Ortega',   '2025-05-01', '1994-07-22', '+504 9402-2002', TRUE),
       ('0101199503333', 'Kevin',   'Josué',     'Alvarado',  'Cruz',     '2025-09-01', '1995-11-08', '+504 9403-3003', TRUE),
       ('0801199804444', 'Gabriela','Sofía',     'Paredes',   'Ramos',    '2026-01-15', '1998-06-30', '+504 9404-4004', TRUE);

-- ============================================================================
-- 5. CLIENTES, DIRECCIONES DE CLIENTES, MÉTODOS DE PAGO Y TARJETAS
-- ============================================================================
INSERT INTO clientes (dni, rtn, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, telefono, correo, fecha_registro, razon_social, estado)
VALUES ('0801198804521', '08011988045210', 'Alejandro', 'José',     'Méndez',   'Pineda',   '1988-04-12', '+504 9811-2201', 'alejandro.mendez@techsolutions.hn', '2026-09-02 10:00:00', 'TechSolutions Honduras S. de R.L.', TRUE),
       ('0501199108732', '05011991087321', 'María',     'Fernanda', 'López',    'Castillo', '1991-08-23', '+504 9822-3302', 'maria.lopez@creativonorte.hn',      '2026-09-05 11:30:00', 'Estudio Creativo Norte S.A.',       TRUE),
       ('0801199603219', NULL,             'Carlos',    'Enrique',  'Rivera',   'Gómez',    '1996-02-19', '+504 9833-4403', 'carlos.rivera96@gmail.com',         '2026-09-10 15:20:00', NULL,                                TRUE),
       ('0101198509144', '01011985091442', 'Sofía',     'Isabel',   'Morales',  'Vargas',   '1985-10-05', '+504 9844-5504', 'sofia.morales@ingatlantida.hn',     '2026-09-14 09:45:00', 'Ingeniería Atlántida S. de R.L.',   TRUE),
       ('0801199907655', '08011999076553', 'Diego',     'Andrés',   'Montoya',  'Salinas',  '1999-01-28', '+504 9855-6605', 'diego.montoya@outlook.com',         '2026-10-01 14:10:00', NULL,                                TRUE),
       ('0501199002186', '05011990021864', 'Valeria',   'Nicoll',   'Castillo', 'Suazo',    '1990-06-17', '+504 9866-7706', 'valeria.castillo@renderhn.com',     '2026-10-12 08:50:00', 'Arquitectura y Render HN S.A.',     TRUE),
       ('0801200105437', NULL,             'Luis',      'Fernando', 'Mejía',    'Núñez',    '2001-12-03', '+504 9877-8807', 'luis.mejia01@gmail.com',            '2026-11-01 16:40:00', NULL,                                TRUE),
       ('0801199708898', '08011997088985', 'Ana',       'Gabriela', 'Castro',   'Aguilar',  '1997-09-11', '+504 9888-9908', 'ana.castro@gmail.com',              '2026-11-18 12:05:00', NULL,                                TRUE);

INSERT INTO direcciones_clientes (id_direccion, id_cliente, predeterminada)
VALUES (7,  1, TRUE),
       (8,  1, FALSE),
       (9,  2, TRUE),
       (10, 2, FALSE),
       (11, 4, TRUE),
       (12, 5, TRUE),
       (13, 6, TRUE),
       (14, 7, TRUE),
       (15, 8, TRUE),
       (16, 3, TRUE);

INSERT INTO metodos_pago (nombre, descripcion, condicion_pago, numero_referencia, pago_con_tarjeta)
VALUES ('Tarjeta de Débito',      'Pago inmediato con tarjeta Visa o Mastercard de débito',        'Contado', 'MP-DEB-001', TRUE),
       ('Tarjeta de Crédito',     'Pago con tarjeta de crédito nacional o internacional',          'Credito', 'MP-CRE-002', TRUE),
       ('Transferencia Bancaria', 'Transferencia directa a cuenta BAC Credomatic / Ficohsa',       'Contado', 'MP-TRF-003', FALSE),
       ('Efectivo en Sucursal',   'Pago en ventanilla en Lempiras al retirar el pedido',           'Contado', 'MP-EFE-004', FALSE);

INSERT INTO tarjetas (id_cliente, nombre_titular, numero_tarjeta, fecha_vencimiento, cvv, tipo_tarjeta)
VALUES (1, 'ALEJANDRO JOSE MENDEZ',   '4532019482711101', '2029-08-31', '418', 'Credito'),
       (2, 'MARIA FERNANDA LOPEZ',    '5412758901232202', '2028-11-30', '735', 'Credito'),
       (4, 'SOFIA ISABEL MORALES',    '4916382019473304', '2029-05-31', '294', 'Debito'),
       (5, 'DIEGO ANDRES MONTOYA',    '5248910384724405', '2030-01-31', '861', 'Credito'),
       (7, 'LUIS FERNANDO MEJIA',     '4024007182935507', '2028-09-30', '509', 'Debito'),
       (6, 'VALERIA NICOLL CASTILLO', '4716829104756606', '2029-12-31', '642', 'Debito');

-- ============================================================================
-- 6. COMPRAS A PROVEEDORES (ABASTECIMIENTO OCT–NOV 2026)
-- ============================================================================
INSERT INTO compras (id_proveedor, numero_compra, fecha_compra, subtotal, isv, monto_isv, total)
VALUES (1, 'CMP-2026-0001', '2026-10-12 09:30:00', 380000.0000, 0.15, 57000.0000, 437000.0000),
       (2, 'CMP-2026-0002', '2026-10-28 14:15:00', 355500.0000, 0.15, 53325.0000, 408825.0000),
       (1, 'CMP-2026-0003', '2026-11-10 11:00:00', 255000.0000, 0.15, 38250.0000, 293250.0000),
       (3, 'CMP-2026-0004', '2026-11-24 16:45:00', 209500.0000, 0.15, 31425.0000, 240925.0000);

INSERT INTO detalles_compras (id_compra, id_producto, cantidad, precio_compra, subtotal)
VALUES (1, 2,  5,  44000.0000, 220000.0000),
       (1, 10, 6,  12000.0000,  72000.0000),
       (1, 17, 10,  8800.0000,  88000.0000),
       (2, 5,  6,  26000.0000, 156000.0000),
       (2, 6,  8,  19500.0000, 156000.0000),
       (2, 3,  15,  2900.0000,  43500.0000),
       (3, 15, 4,  22000.0000,  88000.0000),
       (3, 18, 5,  19000.0000,  95000.0000),
       (3, 11, 20,  3600.0000,  72000.0000),
       (4, 1,  15,  4100.0000,  61500.0000),
       (4, 14, 15,  2800.0000,  42000.0000),
       (4, 19, 12,  4500.0000,  54000.0000),
       (4, 8,  10,  5200.0000,  52000.0000);

-- ============================================================================
-- 7. COMPROBANTES FISCALES SAR Y FACTURAS (SEP – 05 DIC 2026)
-- ============================================================================
INSERT INTO comprobantes_fiscales (correlativo_minimo, correlativo_maximo, fecha_limite)
VALUES ('000-001-01-00000001', '000-001-01-00005000', '2027-06-30'), -- Sucursal 1 (Tegucigalpa)
       ('000-002-01-00000001', '000-002-01-00005000', '2027-08-31'), -- Sucursal 2 (San Pedro Sula)
       ('000-003-01-00000001', '000-003-01-00005000', '2027-09-30'); -- Sucursal 3 (La Ceiba)

INSERT INTO facturas (id_comprobante_fiscal, cai, id_sucursal, id_vendedor, id_cliente, numero_factura, fecha_emision, importe_exonerado, importe_exento, importe_gravado, descuentos, subtotal, isv, monto_isv, total)
VALUES (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 1, 1, '000-001-01-00000001', '2026-09-18 10:25:00', 0.0000, 0.0000, 80997.0000,    0.0000, 80997.0000, 0.15, 12149.5500, 93146.5500),
       (2, '48F1C3-9A2B60-5D7E84-1C9F32-B4A710-4D', 2, 2, 2, '000-002-01-00000001', '2026-10-05 14:40:00', 0.0000, 0.0000, 70596.0000,    0.0000, 70596.0000, 0.15, 10589.4000, 81185.4000),
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 1, 3, '000-001-01-00000002', '2026-10-21 16:10:00', 0.0000, 0.0000, 10197.0000,    0.0000, 10197.0000, 0.15,  1529.5500, 11726.5500),
       (3, '72D4E6-1B8A35-9C6F20-4E7B18-A3D592-6F', 3, 3, 4, '000-003-01-00000001', '2026-11-04 11:15:00', 0.0000, 0.0000, 64795.0000,    0.0000, 64795.0000, 0.15,  9719.2500, 74514.2500),
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 4, 5, '000-001-01-00000003', '2026-11-15 13:50:00', 0.0000, 0.0000, 31398.0000,    0.0000, 31398.0000, 0.15,  4709.7000, 36107.7000),
       (2, '48F1C3-9A2B60-5D7E84-1C9F32-B4A710-4D', 2, 2, 6, '000-002-01-00000002', '2026-11-26 09:45:00', 0.0000, 0.0000, 59898.0000,    0.0000, 59898.0000, 0.15,  8984.7000, 68882.7000),
       -- Diciembre 2026 (con promociones vigentes aplicadas)
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 4, 1, '000-001-01-00000004', '2026-12-01 10:15:00', 0.0000, 0.0000, 29292.5500, 6204.4500, 29292.5500, 0.15,  4393.8825, 33686.4325),
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 1, 7, '000-001-01-00000005', '2026-12-02 15:30:00', 0.0000, 0.0000,  8789.1500,  809.8500,  8789.1500, 0.15,  1318.3725, 10107.5225),
       (2, '48F1C3-9A2B60-5D7E84-1C9F32-B4A710-4D', 2, 2, 2, '000-002-01-00000003', '2026-12-03 11:20:00', 0.0000, 0.0000, 37697.1000, 1699.9000, 37697.1000, 0.15,  5654.5650, 43351.6650),
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 4, 8, '000-001-01-00000006', '2026-12-04 16:05:00', 0.0000, 0.0000, 23999.0000,    0.0000, 23999.0000, 0.15,  3599.8500, 27598.8500),
       -- Hoy: 05/12/2026
       (1, '35A9B2-7C4E10-8F2D91-6B3A54-E1C820-9A', 1, 4, 5, '000-001-01-00000007', '2026-12-05 09:40:00', 0.0000, 0.0000, 25137.3000, 2959.7000, 25137.3000, 0.15,  3770.5950, 28907.8950),
       (3, '72D4E6-1B8A35-9C6F20-4E7B18-A3D592-6F', 3, 3, 3, '000-003-01-00000002', '2026-12-05 13:15:00', 0.0000, 0.0000,  6689.1500,  809.8500,  6689.1500, 0.15,  1003.3725,  7692.5225);

INSERT INTO detalles_factura (id_factura, id_producto, id_promocion, precio_venta, cantidad, subtotal, descuento, monto_descuento, subtotal_descuento)
VALUES -- Factura 1
       (1,  2,  NULL, 53999.0000, 1, 53999.0000, 0.00,    0.0000, 53999.0000),
       (1,  10, NULL, 15499.0000, 1, 15499.0000, 0.00,    0.0000, 15499.0000),
       (1,  17, NULL, 11499.0000, 1, 11499.0000, 0.00,    0.0000, 11499.0000),
       -- Factura 2
       (2,  5,  NULL, 31999.0000, 1, 31999.0000, 0.00,    0.0000, 31999.0000),
       (2,  15, NULL, 28999.0000, 1, 28999.0000, 0.00,    0.0000, 28999.0000),
       (2,  11, NULL,  4799.0000, 2,  9598.0000, 0.00,    0.0000,  9598.0000),
       -- Factura 3
       (3,  3,  NULL,  3899.0000, 1,  3899.0000, 0.00,    0.0000,  3899.0000),
       (3,  12, NULL,  2599.0000, 1,  2599.0000, 0.00,    0.0000,  2599.0000),
       (3,  14, NULL,  3699.0000, 1,  3699.0000, 0.00,    0.0000,  3699.0000),
       -- Factura 4
       (4,  6,  NULL, 23999.0000, 2, 47998.0000, 0.00,    0.0000, 47998.0000),
       (4,  19, NULL,  5899.0000, 2, 11798.0000, 0.00,    0.0000, 11798.0000),
       (4,  13, NULL,  4999.0000, 1,  4999.0000, 0.00,    0.0000,  4999.0000),
       -- Factura 5
       (5,  18, NULL, 24499.0000, 1, 24499.0000, 0.00,    0.0000, 24499.0000),
       (5,  8,  NULL,  6899.0000, 1,  6899.0000, 0.00,    0.0000,  6899.0000),
       -- Factura 6
       (6,  2,  NULL, 53999.0000, 1, 53999.0000, 0.00,    0.0000, 53999.0000),
       (6,  19, NULL,  5899.0000, 1,  5899.0000, 0.00,    0.0000,  5899.0000),
       -- Factura 7 (Dic: Promos 1 y 2)
       (7,  4,  1,    17899.0000, 1, 17899.0000, 0.15, 2684.8500, 15214.1500),
       (7,  9,  2,    11299.0000, 1, 11299.0000, 0.20, 2259.8000,  9039.2000),
       (7,  7,  2,     6299.0000, 1,  6299.0000, 0.20, 1259.8000,  5039.2000),
       -- Factura 8 (Dic: Promo 1)
       (8,  1,  1,     5399.0000, 1,  5399.0000, 0.15,  809.8500,  4589.1500),
       (8,  20, NULL,  2100.0000, 2,  4200.0000, 0.00,    0.0000,  4200.0000),
       -- Factura 9 (Dic: Promo 3)
       (9,  16, 3,    16999.0000, 1, 16999.0000, 0.10, 1699.9000, 15299.1000),
       (9,  10, NULL, 15499.0000, 1, 15499.0000, 0.00,    0.0000, 15499.0000),
       (9,  8,  NULL,  6899.0000, 1,  6899.0000, 0.00,    0.0000,  6899.0000),
       -- Factura 10
       (10, 6,  NULL, 23999.0000, 1, 23999.0000, 0.00,    0.0000, 23999.0000),
       -- Factura 11 (Hoy 05/12: Promos 3 y 2)
       (11, 16, 3,    16999.0000, 1, 16999.0000, 0.10, 1699.9000, 15299.1000),
       (11, 7,  2,     6299.0000, 1,  6299.0000, 0.20, 1259.8000,  5039.2000),
       (11, 11, NULL,  4799.0000, 1,  4799.0000, 0.00,    0.0000,  4799.0000),
       -- Factura 12 (Hoy 05/12: Promo 1)
       (12, 1,  1,     5399.0000, 1,  5399.0000, 0.15,  809.8500,  4589.1500),
       (12, 20, NULL,  2100.0000, 1,  2100.0000, 0.00,    0.0000,  2100.0000);

-- ============================================================================
-- 8. PAGOS Y DETALLES DE PAGOS CON TARJETA
-- ============================================================================
INSERT INTO pagos (id_factura, id_metodo_pago, codigo_pago, fecha_emision, monto_pagado, estado)
VALUES (1,  2, 'PAG-2026-0001', '2026-09-18 10:26:00', 93146.5500, 'Completado'),
       (2,  3, 'PAG-2026-0002', '2026-10-05 14:42:00', 81185.4000, 'Completado'),
       (3,  4, 'PAG-2026-0003', '2026-10-21 16:12:00', 11726.5500, 'Completado'),
       (4,  1, 'PAG-2026-0004', '2026-11-04 11:17:00', 74514.2500, 'Completado'),
       (5,  2, 'PAG-2026-0005', '2026-11-15 13:52:00', 36107.7000, 'Completado'),
       (6,  3, 'PAG-2026-0006', '2026-11-26 09:47:00', 68882.7000, 'Completado'),
       (7,  2, 'PAG-2026-0007', '2026-12-01 10:16:00', 33686.4325, 'Completado'),
       (8,  1, 'PAG-2026-0008', '2026-12-02 15:32:00', 10107.5225, 'Completado'),
       (9,  2, 'PAG-2026-0009', '2026-12-03 11:22:00', 43351.6650, 'Completado'),
       (10, 3, 'PAG-2026-0010', '2026-12-04 16:07:00', 27598.8500, 'Cancelado'),
       (11, 2, 'PAG-2026-0011', '2026-12-05 09:41:00', 28907.8950, 'Completado'),
       (12, 4, 'PAG-2026-0012', '2026-12-05 13:16:00',  7692.5225, 'Completado');

-- Solo pagos con método de tarjeta (id_metodo_pago 1 y 2), vinculando la tarjeta del mismo cliente
INSERT INTO detalles_pagos_tarjetas (id_pago, id_tarjeta, codigo_autorizacion)
VALUES (1,  1, 'AUTH-BAC-904512'),
       (4,  3, 'AUTH-FIC-331894'),
       (5,  4, 'AUTH-BAC-558201'),
       (7,  1, 'AUTH-BAC-612940'),
       (8,  5, 'AUTH-ATL-774128'),
       (9,  2, 'AUTH-FIC-809315'),
       (11, 4, 'AUTH-BAC-945602');

-- ============================================================================
-- 9. PEDIDOS, DETALLES DE PEDIDOS, ENVÍOS Y GARANTÍAS
-- ============================================================================
INSERT INTO pedidos (id_factura, fecha_emision, fecha_completacion, importe_exonerado, importe_exento, importe_gravado, descuentos, subtotal, isv, monto_isv, total, entrega_domicilio, estado)
VALUES (1,  '2026-09-18 10:25:00', '2026-09-19 15:10:00', 0.0000, 0.0000, 80997.0000,    0.0000, 80997.0000, 0.15, 12149.5500, 93146.5500, TRUE,  'Completado'),
       (2,  '2026-10-05 14:40:00', '2026-10-06 11:20:00', 0.0000, 0.0000, 70596.0000,    0.0000, 70596.0000, 0.15, 10589.4000, 81185.4000, TRUE,  'Completado'),
       (3,  '2026-10-21 16:10:00', '2026-10-21 16:30:00', 0.0000, 0.0000, 10197.0000,    0.0000, 10197.0000, 0.15,  1529.5500, 11726.5500, FALSE, 'Completado'),
       (4,  '2026-11-04 11:15:00', '2026-11-05 16:40:00', 0.0000, 0.0000, 64795.0000,    0.0000, 64795.0000, 0.15,  9719.2500, 74514.2500, TRUE,  'Completado'),
       (5,  '2026-11-15 13:50:00', '2026-11-16 14:00:00', 0.0000, 0.0000, 31398.0000,    0.0000, 31398.0000, 0.15,  4709.7000, 36107.7000, TRUE,  'Completado'),
       (6,  '2026-11-26 09:45:00', '2026-11-27 17:00:00', 0.0000, 0.0000, 59898.0000,    0.0000, 59898.0000, 0.15,  8984.7000, 68882.7000, TRUE,  'Completado'),
       (7,  '2026-12-01 10:15:00', '2026-12-02 12:30:00', 0.0000, 0.0000, 29292.5500, 6204.4500, 29292.5500, 0.15,  4393.8825, 33686.4325, TRUE,  'Completado'),
       (8,  '2026-12-02 15:30:00', NULL,                  0.0000, 0.0000,  8789.1500,  809.8500,  8789.1500, 0.15,  1318.3725, 10107.5225, TRUE,  'Atrasado'),
       (9,  '2026-12-03 11:20:00', '2026-12-04 10:05:00', 0.0000, 0.0000, 37697.1000, 1699.9000, 37697.1000, 0.15,  5654.5650, 43351.6650, TRUE,  'Completado'),
       (10, '2026-12-04 16:05:00', NULL,                  0.0000, 0.0000, 23999.0000,    0.0000, 23999.0000, 0.15,  3599.8500, 27598.8500, TRUE,  'Cancelado'),
       (11, '2026-12-05 09:40:00', NULL,                  0.0000, 0.0000, 25137.3000, 2959.7000, 25137.3000, 0.15,  3770.5950, 28907.8950, TRUE,  'Pendiente'),
       (12, '2026-12-05 13:15:00', '2026-12-05 13:45:00', 0.0000, 0.0000,  6689.1500,  809.8500,  6689.1500, 0.15,  1003.3725,  7692.5225, FALSE, 'Completado');

INSERT INTO detalles_pedidos (id_pedido, id_producto, id_promocion, precio_venta, cantidad, subtotal, descuento, monto_descuento, subtotal_descuento)
SELECT p.id_pedido,
       df.id_producto,
       df.id_promocion,
       df.precio_venta,
       df.cantidad,
       df.subtotal,
       df.descuento,
       df.monto_descuento,
       df.subtotal_descuento
FROM detalles_factura df
INNER JOIN pedidos p ON p.id_factura = df.id_factura
ORDER BY p.id_pedido, df.id_detalle_factura;

-- Envíos únicamente para los pedidos con entrega_domicilio = TRUE
INSERT INTO envios (id_pedido, id_repartidor, id_direccion, numero_guia, observaciones, estado)
VALUES (1,  1, 7,  'GUIA-2026-0001', 'Entregado en recepción de torre corporativa',              'Entregado'),
       (2,  2, 9,  'GUIA-2026-0002', 'Recibido personalmente por la titular del pedido',          'Entregado'),
       (4,  3, 11, 'GUIA-2026-0003', 'Entrega con verificación de sellos de garantía',            'Entregado'),
       (5,  1, 12, 'GUIA-2026-0004', 'Entregado en portería con firma de recibido',               'Entregado'),
       (6,  2, 13, 'GUIA-2026-0005', 'Paquete frágil (GPU), entregado sin novedad',               'Entregado'),
       (7,  1, 8,  'GUIA-2026-0006', 'Entregado en dirección secundaria del cliente',             'Entregado'),
       (8,  1, 14, 'GUIA-2026-0007', 'Retraso por tráfico en bulevar; unidad en ruta de entrega', 'En camino'),
       (9,  2, 10, 'GUIA-2026-0008', 'Entregado a satisfacción en horario matutino',              'Entregado'),
       (10, 1, 15, 'GUIA-2026-0009', 'Envío anulado por cancelación de pedido del cliente',       'Cancelado'),
       (11, 1, 12, 'GUIA-2026-0010', 'Empacando componentes en bodega Tegucigalpa',               'En preparacion');

-- Garantías vigentes (1 año) para hardware de pedidos completados
INSERT INTO garantias (id_cliente, id_producto, fecha_inicio, fecha_vencimiento, estado)
VALUES (1, 2,  '2026-09-18', '2027-09-18', TRUE),
       (1, 17, '2026-09-18', '2027-09-18', TRUE),
       (2, 5,  '2026-10-05', '2027-10-05', TRUE),
       (2, 15, '2026-10-05', '2027-10-05', TRUE),
       (4, 6,  '2026-11-04', '2027-11-04', TRUE),
       (5, 18, '2026-11-15', '2027-11-15', TRUE),
       (6, 2,  '2026-11-26', '2027-11-26', TRUE),
       (1, 4,  '2026-12-01', '2027-12-01', TRUE),
       (2, 16, '2026-12-03', '2027-12-03', TRUE),
       (3, 1,  '2026-12-05', '2027-12-05', TRUE);

COMMIT;