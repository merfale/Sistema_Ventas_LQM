-- Asegurar tabla movimientos_kardex antes de insertar historial de prueba
CREATE TABLE IF NOT EXISTS movimientos_kardex (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL REFERENCES productos(id),
    tipo VARCHAR(20) NOT NULL,
    cantidad INT NOT NULL,
    stock_anterior INT NOT NULL,
    stock_resultante INT NOT NULL,
    costo_unitario NUMERIC(12, 4) NOT NULL,
    costo_total NUMERIC(14, 4) NOT NULL,
    costo_promedio_resultante NUMERIC(12, 4) NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    referencia_id BIGINT,
    referencia_tipo VARCHAR(30)
);

-- Configuración base del negocio (id = 1 como exige tu tabla)
INSERT INTO configuracion_negocio (id, nombre_negocio, ruc, direccion, telefono, serie_comprobante, mensaje_ticket, umbral_stock_bajo)
VALUES (1, 'Panadería Miguelito', '20601234567', 'Av. 28 de Julio, Huacho', '999888777', 'B001', '¡Gracias por su preferencia!', 10)
ON CONFLICT (id) DO NOTHING;

-- Categorías y productos
INSERT INTO categorias (nombre) VALUES ('Tradicional'), ('Saludable'), ('Pastelería')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO productos (nombre, precio, stock_actual, costo_promedio, categoria_id, activo) VALUES
('Pan Francés', 0.30, 45, 0.1400, 1, TRUE),
('Baguette Artesanal', 3.50, 8, 1.6000, 1, TRUE),
('Pan Integral Multisemillas', 0.60, 22, 0.2800, 2, TRUE),
('Torta de Chocolate (Porción)', 6.50, 4, 2.9000, 3, TRUE);

-- Movimientos de Kardex de varios días para activar la regresión lineal del LQM
INSERT INTO movimientos_kardex (producto_id, tipo, cantidad, stock_anterior, stock_resultante, costo_unitario, costo_total, costo_promedio_resultante, fecha) VALUES
(1, 'SALIDA', 120, 165, 45, 0.1400, 16.8000, 0.1400, NOW() - INTERVAL '3 days'),
(1, 'SALIDA', 135, 180, 45, 0.1400, 18.9000, 0.1400, NOW() - INTERVAL '2 days'),
(1, 'SALIDA', 150, 195, 45, 0.1400, 21.0000, 0.1400, NOW() - INTERVAL '1 day'),
(1, 'MERMA', 6, 51, 45, 0.1400, 0.8400, 0.1400, NOW() - INTERVAL '1 day'),
(2, 'SALIDA', 18, 26, 8, 1.6000, 28.8000, 1.6000, NOW() - INTERVAL '3 days'),
(2, 'SALIDA', 22, 30, 8, 1.6000, 35.2000, 1.6000, NOW() - INTERVAL '2 days'),
(2, 'SALIDA', 25, 33, 8, 1.6000, 40.0000, 1.6000, NOW() - INTERVAL '1 day');