CREATE TABLE IF NOT EXISTS usuarios (
  id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol           VARCHAR(20) NOT NULL DEFAULT 'vendedor' CHECK (rol IN ('admin','vendedor')),
  activo        BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categorias (
  id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre      VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS proveedores (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     VARCHAR(120) NOT NULL,
  plataforma VARCHAR(30) NOT NULL CHECK (plataforma IN ('temu','alibaba','aliexpress','amazon','facebook_marketplace','tienda_local','otro')),
  contacto   VARCHAR(150),
  url        VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS productos (
  id             INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku            VARCHAR(40) NOT NULL UNIQUE,
  nombre         VARCHAR(150) NOT NULL,
  descripcion    VARCHAR(1000),
  marca          VARCHAR(80),
  categoria_id   INT NOT NULL REFERENCES categorias(id),
  precio_venta   NUMERIC(12,2) NOT NULL CHECK (precio_venta >= 0),
  costo_promedio NUMERIC(14,4) NOT NULL DEFAULT 0 CHECK (costo_promedio >= 0),
  stock          INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  stock_minimo   INT NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
  activo         BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS compras (
  id             INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  proveedor_id   INT NOT NULL REFERENCES proveedores(id),
  usuario_id     INT NOT NULL REFERENCES usuarios(id),
  referencia     VARCHAR(100),
  fecha_compra   DATE NOT NULL DEFAULT CURRENT_DATE,
  moneda         CHAR(3) NOT NULL CHECK (moneda IN ('HNL','USD')),
  tasa_cambio    NUMERIC(10,4) NOT NULL CHECK (tasa_cambio > 0),
  costo_envio    NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (costo_envio >= 0),
  otros_costos   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (otros_costos >= 0),
  estado         VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','recibida','cancelada')),
  recibida_en    TIMESTAMPTZ,
  creado_en      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS compra_items (
  id                INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  compra_id         INT NOT NULL REFERENCES compras(id) ON DELETE CASCADE,
  producto_id       INT NOT NULL REFERENCES productos(id),
  cantidad          INT NOT NULL CHECK (cantidad > 0),
  precio_unitario   NUMERIC(12,2) NOT NULL CHECK (precio_unitario > 0),
  fecha_vencimiento DATE
);

CREATE TABLE IF NOT EXISTS ventas (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id INT NOT NULL REFERENCES usuarios(id),
  cliente    VARCHAR(150),
  total      NUMERIC(14,2) NOT NULL DEFAULT 0,
  estado     VARCHAR(20) NOT NULL DEFAULT 'completada' CHECK (estado IN ('completada','anulada')),
  creado_en  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS venta_items (
  id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  venta_id        INT NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id     INT NOT NULL REFERENCES productos(id),
  cantidad        INT NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(12,2) NOT NULL CHECK (precio_unitario >= 0),
  costo_unitario  NUMERIC(14,4) NOT NULL
);
