-- ============================================================
-- NexaShop ML Recommendation System — Supabase Schema
-- Run this in your Supabase SQL editor to set up the database
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Users ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  preferences   JSONB DEFAULT '{}',
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── Products ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name           TEXT NOT NULL,
  description    TEXT NOT NULL,
  price          DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  category       TEXT NOT NULL,
  subcategory    TEXT,
  tags           TEXT[] DEFAULT '{}',
  image_url      TEXT NOT NULL,
  images         TEXT[] DEFAULT '{}',
  rating         DECIMAL(3,2) DEFAULT 0,
  review_count   INTEGER DEFAULT 0,
  stock          INTEGER DEFAULT 0,
  brand          TEXT NOT NULL,
  features       JSONB DEFAULT '{}',
  discount_pct   INTEGER DEFAULT 0,
  view_count     INTEGER DEFAULT 0,
  purchase_count INTEGER DEFAULT 0,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating DESC);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_name_search ON products USING gin(to_tsvector('english', name || ' ' || description));

-- ── Interactions ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS interactions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id       UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('view', 'wishlist', 'cart', 'purchase', 'rating', 'search')),
  rating           DECIMAL(3,2) CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  weight           DECIMAL(5,2) NOT NULL DEFAULT 1.0,
  metadata         JSONB DEFAULT '{}',
  timestamp        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interactions_user ON interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_interactions_product ON interactions(product_id);
CREATE INDEX IF NOT EXISTS idx_interactions_type ON interactions(interaction_type);
CREATE INDEX IF NOT EXISTS idx_interactions_timestamp ON interactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_interactions_user_product ON interactions(user_id, product_id);

-- ── RPC Functions ─────────────────────────────────────────────────────

-- Increment product views
CREATE OR REPLACE FUNCTION increment_product_views(product_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE products SET view_count = view_count + 1, updated_at = NOW()
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Increment product purchases
CREATE OR REPLACE FUNCTION increment_product_purchases(product_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE products SET purchase_count = purchase_count + 1, updated_at = NOW()
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER IF NOT EXISTS update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER IF NOT EXISTS update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ── Row Level Security ────────────────────────────────────────────────
-- Disable RLS (we use service role in API routes)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE interactions DISABLE ROW LEVEL SECURITY;

-- ── Useful Views ──────────────────────────────────────────────────────

-- User interaction summary
CREATE OR REPLACE VIEW user_interaction_summary AS
SELECT
  user_id,
  COUNT(*) as total_interactions,
  COUNT(DISTINCT product_id) as unique_products,
  SUM(CASE WHEN interaction_type = 'purchase' THEN 1 ELSE 0 END) as purchases,
  SUM(CASE WHEN interaction_type = 'view' THEN 1 ELSE 0 END) as views,
  SUM(CASE WHEN interaction_type = 'cart' THEN 1 ELSE 0 END) as cart_adds,
  MAX(timestamp) as last_active
FROM interactions
GROUP BY user_id;

-- Product popularity
CREATE OR REPLACE VIEW product_popularity AS
SELECT
  p.id,
  p.name,
  p.category,
  p.rating,
  COALESCE(SUM(CASE WHEN i.interaction_type = 'view' THEN 1 ELSE 0 END), 0) as views_7d,
  COALESCE(SUM(CASE WHEN i.interaction_type = 'purchase' THEN 1 ELSE 0 END), 0) as purchases_7d,
  COALESCE(SUM(i.weight), 0) as total_score
FROM products p
LEFT JOIN interactions i ON p.id = i.product_id
  AND i.timestamp > NOW() - INTERVAL '7 days'
GROUP BY p.id, p.name, p.category, p.rating
ORDER BY total_score DESC;
