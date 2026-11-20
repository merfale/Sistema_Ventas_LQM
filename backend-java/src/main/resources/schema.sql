-- Modelado de Base de Datos - Panadería Miguelito
-- Módulo: Productos y Categorías (PM-16, PM-17, PM-18)

CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS productos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    precio NUMERIC(10, 2) NOT NULL,
    stock_actual INT NOT NULL DEFAULT 0,
    costo_promedio NUMERIC(12, 4) NOT NULL DEFAULT 0,
    categoria_id BIGINT NOT NULL,
    CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

-- Kardex: costo promedio ponderado (para bases ya creadas sin esta columna)
ALTER TABLE productos ADD COLUMN IF NOT EXISTS costo_promedio NUMERIC(12, 4) NOT NULL DEFAULT 0;

-- Eliminación lógica de productos
ALTER TABLE productos ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE;

-- Índices recomendados
CREATE INDEX IF NOT EXISTS idx_productos_categoria_id ON productos(categoria_id);

-- Kardex: ajustes de inventario (tipos AJUSTE_ENTRADA / AJUSTE_SALIDA).
-- La tabla movimientos_kardex la crea Hibernate (ddl-auto=update), pero update NO ensancha una columna
-- ya existente ni cambia su CHECK; en bases creadas antes de los ajustes hay que ejecutar esto una vez.
ALTER TABLE IF EXISTS movimientos_kardex ALTER COLUMN tipo TYPE VARCHAR(20);
ALTER TABLE IF EXISTS movimientos_kardex DROP CONSTRAINT IF EXISTS movimientos_kardex_tipo_check;

-- Módulo: Ventas (PM-28 a PM-31)
CREATE TABLE IF NOT EXISTS ventas (
    id BIGSERIAL PRIMARY KEY,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cliente VARCHAR(120),
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS venta_detalles (
    id BIGSERIAL PRIMARY KEY,
    venta_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    CONSTRAINT fk_detalles_venta FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    CONSTRAINT fk_detalles_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_venta_detalles_venta_id ON venta_detalles(venta_id);
CREATE INDEX IF NOT EXISTS idx_venta_detalles_producto_id ON venta_detalles(producto_id);

-- Módulo: Clientes
CREATE TABLE IF NOT EXISTS clientes (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    documento VARCHAR(30) UNIQUE,
    telefono VARCHAR(30),
    email VARCHAR(120),
    direccion VARCHAR(200),
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Módulo: Configuración del Negocio
CREATE TABLE IF NOT EXISTS configuracion_negocio (
    id BIGINT PRIMARY KEY,
    nombre_negocio VARCHAR(120) NOT NULL DEFAULT 'Panadería Miguelito',
    ruc VARCHAR(20),
    direccion VARCHAR(200),
    telefono VARCHAR(30),
    serie_comprobante VARCHAR(10) NOT NULL DEFAULT 'B001',
    mensaje_ticket VARCHAR(200) DEFAULT '¡Gracias por su preferencia!',
    umbral_stock_bajo INT NOT NULL DEFAULT 5
);
