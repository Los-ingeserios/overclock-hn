-- CONSULTAS CON EXPLAIN ANALYZE
-- idx_productos_idcategoria_idmarca_precioventa
EXPLAIN ANALYZE SELECT p.id_producto,
    p.codigo_sku,
    c.nombre AS categoria,
    m.nombre AS marca,
    p.modelo,
    p.descripcion,
    p.precio_costo,
    p.precio_venta
FROM productos p
INNER JOIN categorias c on p.id_categoria = c.id_categoria
INNER JOIN marcas m on p.id_marca = m.id_marca
WHERE p.id_categoria = 1 AND p.id_marca = 1 AND p.precio_venta > 0.0;

-- idx_productos_precioventa
EXPLAIN ANALYZE SELECT p.id_producto,
    p.codigo_sku,
    p.modelo,
    p.precio_venta
FROM productos p
WHERE p.precio_venta BETWEEN 1000.0 AND 10000.0;

-- idx_productos_modelo
EXPLAIN ANALYZE SELECT id_producto,
    codigo_sku,
    modelo,
    precio_costo,
    precio_venta
FROM productos
WHERE modelo = 'Latitude 5420';

-- idx_especificaciones_especificacion
EXPLAIN ANALYZE SELECT p.id_producto,
    p.codigo_sku,
    p.modelo,
    e.id_producto,
    e.especificacion
FROM productos p
INNER JOIN especificaciones e on p.id_producto = e.id_producto
WHERE e.especificacion = 'Color: Negro';

-- CONSULTAS --
-- TOTAL FACTURADO POR MARCA
SELECT m.id_marca,
    m.nombre as marca,
    SUM(p.stock) AS stock_actual,
    SUM(df.cantidad) AS unidades_vendidades,
    SUM(f.total) AS total_vendido,
    AVG(f.total) AS promedio_historico
FROM Marcas AS m
INNER JOIN productos AS p ON p.id_marca = m.id_marca
INNER JOIN detalles_factura AS df ON df.id_producto = p.id_producto
INNER JOIN facturas AS f ON f.id_factura = df.id_factura
GROUP BY m.id_marca, m.nombre
ORDER BY m.nombre, m.id_marca;

-- COMPONENTES CON GARANTIAS ACTIVAS POR CLIENTE
SELECT c.id_cliente,
    c.primer_nombre,
    c.segundo_nombre,
    c.primer_apellido,
    c.segundo_apellido,
    c.telefono,
    p.codigo_sku,
    p.modelo,
    g.fecha_inicio AS inicio_garantia,
    g.fecha_vencimiento AS finalizacion_garantia,
    g.estado
FROM clientes c
INNER JOIN garantias g ON g.id_cliente = c.id_cliente
INNER JOIN productos p ON p.id_producto = g.id_producto
WHERE g.estado = TRUE
ORDER BY c.primer_nombre, c.primer_apellido, c.id_cliente;

-- ENVIOS EN TRANSITO
SELECT e.numero_guia,
    e.observaciones,
    c.nombre AS ciudad,
    d.calle,
    d.referencias,
    concat(r.primer_nombre, ' ', r.primer_apellido) AS repartidor,
    r.telefono AS telefono_repartidor,
    p.fecha_emision AS emision_pedido,
    p.fecha_completacion AS completacion_pedido,
    p.estado AS estado_pedido,
    e.estado AS estado_envio
FROM envios e
INNER JOIN direcciones d ON d.id_direccion = e.id_direccion
INNER JOIN ciudades c ON c.id_ciudad = d.id_ciudad
INNER JOIN repartidores r ON r.id_repartidor = e.id_repartidor
INNER JOIN pedidos p ON p.id_pedido = e.id_pedido
WHERE e.estado = 'En camino' AND p.estado = 'Pendiente'
ORDER BY e.numero_guia;

-- PRODUCTOS CON UNA PROMOCION ACTIVA
SELECT p.modelo,
    prom_p.rol_producto,
    prom.fecha_inicio AS inicio_promocion,
    prom.fecha_vencimiento AS vencimiento_promocion,
    tp.nombre AS tipo_promocion
FROM productos as p
INNER JOIN promociones_productos AS prom_p on prom_p.id_producto = p.id_producto
INNER JOIN promociones AS prom ON prom.id_promocion = prom_p.id_promocion
INNER JOIN tipo_promocion AS tp ON tp.id_tipo_promocion = prom.id_tipo_promocion
WHERE prom.estado = TRUE;

-- REPARTIDORES ACTIVOS
SELECT R.id_repartidor,
    R.dni,
    concat(R.primer_nombre, ' ', R.primer_apellido) AS repartidor,
    R.estado,
    ER.nombre AS empresa,
    ER.rtn AS rtn_empresa,
    ER.telefono AS telefono_empresa
FROM empresas_repartidoras AS ER
INNER JOIN repartidores AS R ON r.id_empresa = ER.id_empresa
WHERE ER.estado = TRUE;

-- SUBCONSULTAS --
-- PRODUCTOS QUE TIENEN UN PRECIO DE VENTA MAYOR AL PROMEDIO
SELECT modelo, precio_venta, stock
FROM productos
WHERE precio_venta > (
    SELECT AVG(precio_venta) FROM productos
);

-- TOTAL DE FACTURACION DE VENDEDORES MAYOR AL PROMEDIO
SELECT v.id_vendedor,
    v.primer_nombre,
    v.segundo_nombre,
    v.primer_apellido,
    v.segundo_apellido,
    SUM(f.total) AS total_facturado
FROM vendedores v
INNER JOIN facturas f on f.id_vendedor = v.id_vendedor
GROUP BY v.id_vendedor, v.primer_nombre, v.segundo_nombre, v.primer_apellido, v.segundo_apellido
HAVING SUM(f.total) > (
    SELECT AVG(total) FROM facturas
);

-- CLIENTES QUE HAN COMPRADO EN EL ULTIMO MES
SELECT id_cliente,
    primer_nombre,
    segundo_nombre,
    primer_apellido,
    segundo_apellido,
    razon_social,
    rtn
FROM clientes c
WHERE EXISTS (
    SELECT 1
    FROM facturas f
    WHERE f.id_cliente = c.id_cliente
      AND f.fecha_emision >= date_trunc('month', current_timestamp - interval '1 month')
      AND f.fecha_emision < date_trunc('month', current_timestamp)
);
