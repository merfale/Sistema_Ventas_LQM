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
    categoria_id BIGINT NOT NULL,
    CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
);

-- Índices recomendados
CREATE INDEX IF NOT EXISTS idx_productos_categoria_id ON productos(categoria_id);
