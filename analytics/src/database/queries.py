"""
queries.py — Consultas SQL para extraer y agregar datos desde MySQL.

NOTA sobre nombres de tablas y columnas:
    Spring Boot aplica SpringPhysicalNamingStrategy que convierte camelCase a snake_case.
    Por eso las tablas y columnas en MySQL usan guiones bajos, no camelCase.

    Ejemplos:
        Java: detallePedido   → MySQL: detalle_pedido
        Java: varianteModelo  → MySQL: variante_modelo
        Java: precioTotal     → MySQL: precio_total
        Java: gramosNecesarios → MySQL: gramos_necesarios
"""


def get_pedidos_completos() -> str:
    """
    Query principal: JOIN de todas las tablas para obtener un registro
    por línea de detalle de pedido, con toda la información de costos necesaria
    para recalcular el margen real en Python.
    """
    return """
        SELECT
            p.id                            AS pedido_id,
            DATE(p.fecha)                   AS fecha,
            YEAR(p.fecha)                   AS anio,
            MONTH(p.fecha)                  AS mes,
            p.estado                        AS estado_pedido,
            p.precio_total                  AS facturacion_pedido,

            TRIM(CONCAT(c.nombre, ' ', IFNULL(c.apellido, ''))) AS cliente,

            dp.cantidad                     AS cantidad,
            dp.precio_unitario              AS precio_unitario,
            dp.descuento                    AS descuento,
            dp.subtotal                     AS subtotal,

            vm.descripcion                  AS variante,
            vm.gramos_necesarios            AS gramos_necesarios,
            vm.horas_necesarias             AS horas_impresion,

            m.descripcion                   AS modelo,
            m.es_personalizado              AS es_personalizado,
            m.horas_diseno_necesarias       AS horas_diseno,

            cat.descripcion                 AS categoria,
            cat.costo_insumo_base           AS costo_insumo_base,

            f.tipo                          AS tipo_filamento,
            f.color                         AS color_filamento,
            f.costo_por_kg                  AS costo_por_kg_real,

            conf.costo_hora_impresion       AS conf_costo_hora_impresion,
            conf.`costo_hora_diseño`        AS conf_costo_hora_diseno,
            conf.porcentaje_ganancia        AS conf_porcentaje_ganancia,
            conf.costo_filamento_normal     AS conf_costo_pla_por_gramo,
            conf.costo_filamento_silk       AS conf_costo_silk_por_gramo,
            conf.costo_mantenimiento_por_hora AS conf_costo_mantenimiento

        FROM detalle_pedido dp
        JOIN pedidos          p   ON dp.id_pedido          = p.id
        JOIN clientes         c   ON p.id_cliente           = c.id
        JOIN variante_modelo  vm  ON dp.id_variante_modelo  = vm.id
        JOIN modelo           m   ON vm.id_modelo           = m.id
        JOIN categoria        cat ON m.id_categoria         = cat.id
        JOIN filamentos       f   ON dp.id_filamento        = f.id
        JOIN configuraciones conf ON conf.id                = 1

        ORDER BY p.fecha DESC
    """


def get_ventas_por_mes() -> str:
    """
    Agrega facturación, cantidad de pedidos únicos y ticket promedio por mes.
    """
    return """
        SELECT
            YEAR(fecha)                     AS anio,
            MONTH(fecha)                    AS mes,
            DATE_FORMAT(fecha, '%Y-%m')     AS periodo,
            COUNT(DISTINCT id)              AS cantidad_pedidos,
            ROUND(SUM(precio_total), 2)     AS facturacion_total,
            ROUND(AVG(precio_total), 2)     AS ticket_promedio
        FROM pedidos
        WHERE estado != 'CANCELADO'
        GROUP BY YEAR(fecha), MONTH(fecha)
        ORDER BY anio ASC, mes ASC
    """


def get_top_productos_por_facturacion() -> str:
    """
    Ranking de variantes por facturación total.
    """
    return """
        SELECT
            CONCAT(cat.descripcion, ' > ', m.descripcion, ' (', vm.descripcion, ')') AS producto,
            cat.descripcion                  AS categoria,
            m.descripcion                    AS modelo,
            vm.descripcion                   AS variante,
            SUM(dp.cantidad)                 AS unidades_vendidas,
            ROUND(SUM(dp.subtotal), 2)       AS facturacion_total,
            ROUND(AVG(dp.precio_unitario), 2) AS precio_promedio
        FROM detalle_pedido dp
        JOIN pedidos          p   ON dp.id_pedido         = p.id
        JOIN variante_modelo  vm  ON dp.id_variante_modelo = vm.id
        JOIN modelo           m   ON vm.id_modelo          = m.id
        JOIN categoria        cat ON m.id_categoria        = cat.id
        WHERE p.estado != 'CANCELADO'
        GROUP BY vm.id, cat.descripcion, m.descripcion, vm.descripcion
        ORDER BY facturacion_total DESC
    """


def get_clientes_por_volumen() -> str:
    """
    Ranking de clientes por facturación total.
    """
    return """
        SELECT
            CONCAT(c.nombre, ' ', c.apellido)   AS cliente,
            COUNT(DISTINCT p.id)                AS cantidad_pedidos,
            ROUND(SUM(p.precio_total), 2)       AS facturacion_total,
            ROUND(AVG(p.precio_total), 2)       AS ticket_promedio,
            MIN(DATE(p.fecha))                  AS primer_pedido,
            MAX(DATE(p.fecha))                  AS ultimo_pedido
        FROM pedidos p
        JOIN clientes c ON p.id_cliente = c.id
        WHERE p.estado != 'CANCELADO'
        GROUP BY c.id
        ORDER BY facturacion_total DESC
    """


def get_margen_por_categoria() -> str:
    """
    Calcula el margen por categoría replicando la fórmula de CalculadoraDePrecios.java.

        costoMaterial  = gramos_necesarios × costoFilamento(tipo)
        costoImpresion = horas_necesarias   × costo_hora_impresion
        costoDiseño    = horas_diseno        × costo_hora_diseno
        costoBase      = costo_insumo_base
        margen         = subtotal - (costoTotal × cantidad)
    """
    return """
        SELECT
            cat.descripcion                                     AS categoria,
            COUNT(DISTINCT p.id)                                AS pedidos,
            SUM(dp.cantidad)                                    AS unidades,
            ROUND(SUM(dp.subtotal), 2)                          AS facturacion,

            ROUND(SUM(
                dp.cantidad * vm.gramos_necesarios *
                CASE
                    WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA'      THEN (conf.costo_filamento_normal / 1000.0)
                    WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA_SILK' THEN (conf.costo_filamento_silk / 1000.0)
                    ELSE (conf.costo_filamento_normal / 1000.0)
                END
            ), 2)                                               AS costo_material,

            ROUND(SUM(dp.cantidad * vm.horas_necesarias * conf.costo_hora_impresion), 2) AS costo_impresion,
            ROUND(SUM(dp.cantidad * m.horas_diseno_necesarias * conf.`costo_hora_diseño`), 2) AS costo_diseno,
            ROUND(SUM(dp.cantidad * cat.costo_insumo_base), 2)  AS costo_insumo_base,

            ROUND(SUM(dp.subtotal) - SUM(
                dp.cantidad * (
                    CASE
                        WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA'      THEN vm.gramos_necesarios * (conf.costo_filamento_normal / 1000.0)
                        WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA_SILK' THEN vm.gramos_necesarios * (conf.costo_filamento_silk / 1000.0)
                        ELSE vm.gramos_necesarios * (conf.costo_filamento_normal / 1000.0)
                    END
                    + vm.horas_necesarias       * conf.costo_hora_impresion
                    + m.horas_diseno_necesarias * conf.`costo_hora_diseño`
                    + cat.costo_insumo_base
                )
            ), 2)                                               AS margen,

            ROUND(
                (SUM(dp.subtotal) - SUM(
                    dp.cantidad * (
                        CASE
                            WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA'      THEN vm.gramos_necesarios * (conf.costo_filamento_normal / 1000.0)
                            WHEN UPPER(REPLACE(f.tipo, ' ', '_')) = 'PLA_SILK' THEN vm.gramos_necesarios * (conf.costo_filamento_silk / 1000.0)
                            ELSE vm.gramos_necesarios * (conf.costo_filamento_normal / 1000.0)
                        END
                        + vm.horas_necesarias       * conf.costo_hora_impresion
                        + m.horas_diseno_necesarias * conf.`costo_hora_diseño`
                        + cat.costo_insumo_base
                    )
                )) / NULLIF(SUM(dp.subtotal), 0) * 100
            , 1)                                                AS margen_pct

        FROM detalle_pedido dp
        JOIN pedidos          p   ON dp.id_pedido          = p.id
        JOIN variante_modelo  vm  ON dp.id_variante_modelo  = vm.id
        JOIN modelo           m   ON vm.id_modelo           = m.id
        JOIN categoria        cat ON m.id_categoria         = cat.id
        JOIN filamentos       f   ON dp.id_filamento        = f.id
        JOIN configuraciones conf ON conf.id                = 1
        WHERE p.estado != 'CANCELADO'
        GROUP BY cat.id
        ORDER BY margen DESC
    """
