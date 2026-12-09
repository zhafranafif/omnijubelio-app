-- Up Migration
CREATE TABLE products (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  external_id INTEGER UNIQUE,
  sku         TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  image       TEXT NOT NULL,
  price       NUMERIC(12,2) NOT NULL CHECK (price >= 0),
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE adjustment_transactions (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku        TEXT NOT NULL REFERENCES products(sku) ON DELETE CASCADE,
  qty        INTEGER NOT NULL CHECK (qty <> 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
	id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	email VARCHAR(255) UNIQUE,
	password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(50) NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
-- Down Migration
DROP TABLE adjustment_transactions;
DROP TABLE products;
DROP TABLE users;