-- Permita habilitar o deshabilitar el escaneo a toda la tabla. Es decir, es similar a Table Scan
-- Se deshabilita para probar los indices, debido a que la cantidad de filas no es suficientemente considerable para emplear todos los indices
-- set enable_seqscan = True;

-- Permite actualizar las estadisticas de postgresql debido al cambio de indices
ANALYZE;

-- CONSULTAS CON EXPLAIN(ANALYZE, BUFFERS) ANALYZE
-- idx_productos_idcategoria_idmarca_precioventa
EXPLAIN(ANALYZE, BUFFERS) SELECT p.id_producto,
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
EXPLAIN(ANALYZE, BUFFERS) SELECT id_producto,
    codigo_sku,
    modelo,
    precio_venta
FROM productos WHERE precio_venta BETWEEN 1000.0 AND 10000.0
ORDER BY precio_venta DESC;

-- idx_productos_modelo
EXPLAIN(ANALYZE, BUFFERS) SELECT id_producto,
    codigo_sku,
    modelo,
    precio_costo,
    precio_venta
FROM productos
WHERE modelo = 'Latitude 5420';

-- idx_promociones_productos_idproducto
-- idx_promociones_productos_idpromocion
-- idx_promociones_idtipopromocion
EXPLAIN(ANALYZE, BUFFERS) SELECT p.modelo,
    prom_p.rol_producto,
    prom.fecha_inicio AS inicio_promocion,
    prom.fecha_vencimiento AS vencimiento_promocion,
    tp.nombre AS tipo_promocion
FROM productos as p
INNER JOIN promociones_productos AS prom_p on prom_p.id_producto = p.id_producto
INNER JOIN promociones AS prom ON prom.id_promocion = prom_p.id_promocion
INNER JOIN tipo_promocion AS tp ON tp.id_tipo_promocion = prom.id_tipo_promocion
WHERE prom.estado = TRUE;

-- idx_detalles_pedidos_idpedido
-- idx_pedidos_fechaemision
EXPLAIN(ANALYZE, BUFFERS) SELECT
    p.id_pedido,
    p.fecha_emision AS emision_pedido,
    p.fecha_completacion AS finalizacion_pedido,
    p.estado,
    prod.codigo_sku,
    prod.modelo,
    prom.fecha_inicio inicio_promocion_aplicada,
    prom.fecha_vencimiento finalizacion_promocion_aplicada
FROM pedidos p
INNER JOIN detalles_pedidos dp on p.id_pedido = dp.id_pedido
INNER JOIN productos prod ON dp.id_producto = prod.id_producto
INNER JOIN promociones prom on dp.id_promocion = prom.id_promocion
ORDER BY p.fecha_emision DESC
LIMIT 10;

-- idx_garantias_fechainicio
EXPLAIN(ANALYZE, BUFFERS) SELECT g.id_garantia,
    g.fecha_inicio,
    g.fecha_vencimiento,
    g.estado,
    c.primer_nombre,
    c.primer_apellido,
    c.dni,
    p.modelo,
    p.codigo_sku
FROM garantias g
INNER JOIN productos p on g.id_producto = p.id_producto
INNER JOIN clientes c on g.id_cliente = c.id_cliente
ORDER BY g.fecha_inicio DESC
LIMIT 10;

-- CONSULTAS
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
WHERE e.estado = 'En camino' AND p.estado = 'Pendiente';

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

-- CTES
-- 5 PROVEEDORES A LOS QUE MAS COMPRAS SE HAN REALIZADO
WITH cte_compras AS (
    SELECT id_proveedor,
        COUNT(id_compra) AS cantidad_compras,
        ROUND(SUM(total), 2) as monto_comprado
    FROM compras
    GROUP BY id_proveedor
)
SELECT p.id_proveedor,
    p.nombre as proveedor,
    p.telefono,
    p.rtn,
    cte_c.cantidad_compras,
    cte_c.monto_comprado
FROM cte_compras cte_c
INNER JOIN proveedores p ON p.id_proveedor = cte_c.id_proveedor;

-- TOTAL FACTURADO POR MARCA
WITH cte_pedidos_marca AS (
    SELECT p.id_marca,
        COUNT(DISTINCT pd.id_pedido) AS pedidos_realizados,
        SUM(coalesce(pd.total * (dp.subtotal / nullif(pd.subtotal, 0)), 0)) AS total_marca
    FROM pedidos pd
    INNER JOIN detalles_pedidos dp ON dp.id_pedido = pd.id_pedido
    INNER JOIN productos p ON p.id_producto = dp.id_producto
    WHERE pd.estado = 'Completado'
    GROUP BY p.id_marca
)
SELECT m.id_marca,
    m.nombre as marca,
    round(cte_pm.total_marca, 2) AS total_vendido,
    round(cte_pm.total_marca / nullif(cte_pm.pedidos_realizados, 0), 2) AS promedio_historico,
    cte_pm.pedidos_realizados
FROM cte_pedidos_marca cte_pm
INNER JOIN marcas m ON m.id_marca = cte_pm.id_marca;

-- PRODUCTOS POR CATEGORIA
WITH Resumen_Ventas_Productos AS (
    SELECT P.id_categoria,
        COUNT(DISTINCT PD.id_pedido) as cantidad_pedidos,
        SUM(coalesce(pd.total * (dp.subtotal / nullif(pd.subtotal, 0)), 0)) AS Ganancias_Totales
    FROM pedidos PD
    INNER JOIN detalles_pedidos DP ON DP.id_pedido = PD.id_pedido
    INNER JOIN productos P ON P.id_producto = DP.id_producto
    WHERE PD.estado = 'Completado'
    GROUP BY P.id_categoria
),
Productos_Top AS (
    SELECT c.id_categoria,
        c.nombre as categoria,
        c.descripcion,
        rvp.cantidad_pedidos,
        round(rvp.Ganancias_Totales, 2) as ganancias_totales
    FROM Resumen_Ventas_Productos rvp
    INNER JOIN categorias C ON C.id_categoria = rvp.id_categoria
)
SELECT * FROM Productos_Top
ORDER BY ganancias_totales DESC;
