/*
  # Grocery Store Management System - Complete Schema

  ## Overview
  Multi-tenant grocery store management system with three roles:
  - SUPER_ADMIN: Platform owner managing all stores
  - ADMIN: Store owner managing their specific store
  - CASHIER: POS operations for a specific store

  ## New Tables

  ### 1. `users`
  Extended user profile with role and store association
  - `id` (uuid, references auth.users)
  - `name` (text)
  - `email` (text)
  - `role` (enum: SUPER_ADMIN, ADMIN, CASHIER)
  - `store_id` (uuid, nullable - null for SUPER_ADMIN)
  - `is_active` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `stores`
  Store/tenant information
  - `id` (uuid, primary key)
  - `name` (text)
  - `logo_url` (text, nullable)
  - `owner_id` (uuid, references users)
  - `currency` (text, default 'USD')
  - `tax_rate` (decimal)
  - `theme_color` (text)
  - `is_active` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `products`
  Product catalog per store
  - `id` (uuid, primary key)
  - `store_id` (uuid, references stores)
  - `name` (text)
  - `sku` (text)
  - `barcode` (text, nullable)
  - `category` (text)
  - `brand` (text, nullable)
  - `purchase_price` (decimal)
  - `selling_price` (decimal)
  - `quantity` (integer)
  - `min_stock_level` (integer)
  - `expiry_date` (date, nullable)
  - `supplier_id` (uuid, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `sales`
  Sales transactions
  - `id` (uuid, primary key)
  - `store_id` (uuid, references stores)
  - `invoice_number` (text, unique)
  - `subtotal` (decimal)
  - `tax` (decimal)
  - `discount` (decimal)
  - `total_amount` (decimal)
  - `payment_method` (text)
  - `cashier_id` (uuid, references users)
  - `created_at` (timestamptz)

  ### 5. `sale_items`
  Line items for each sale
  - `id` (uuid, primary key)
  - `sale_id` (uuid, references sales)
  - `product_id` (uuid, references products)
  - `product_name` (text)
  - `quantity` (integer)
  - `unit_price` (decimal)
  - `total` (decimal)

  ### 6. `stock_movements`
  Inventory tracking
  - `id` (uuid, primary key)
  - `store_id` (uuid, references stores)
  - `product_id` (uuid, references products)
  - `type` (enum: IN, OUT)
  - `quantity` (integer)
  - `reason` (text)
  - `user_id` (uuid, references users)
  - `created_at` (timestamptz)

  ### 7. `store_settings`
  Store-specific settings
  - `id` (uuid, primary key)
  - `store_id` (uuid, references stores, unique)
  - `tax_rate` (decimal)
  - `currency` (text)
  - `receipt_footer` (text, nullable)
  - `theme_color` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 8. `global_settings`
  Platform-wide settings (SUPER_ADMIN only)
  - `id` (uuid, primary key)
  - `default_tax_rate` (decimal)
  - `default_currency` (text)
  - `default_theme_color` (text)
  - `updated_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - SUPER_ADMIN can access all data
  - ADMIN can only access their store's data
  - CASHIER can only access necessary data for POS operations
*/

-- Create custom types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'CASHIER');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE stock_movement_type AS ENUM ('IN', 'OUT');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'CASHIER',
  store_id uuid,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  owner_id uuid REFERENCES users(id) ON DELETE SET NULL,
  currency text DEFAULT 'USD',
  tax_rate decimal(5,2) DEFAULT 0,
  theme_color text DEFAULT 'blue',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add foreign key constraint for store_id in users
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'users_store_id_fkey'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_store_id_fkey 
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name text NOT NULL,
  sku text NOT NULL,
  barcode text,
  category text NOT NULL,
  brand text,
  purchase_price decimal(10,2) NOT NULL,
  selling_price decimal(10,2) NOT NULL,
  quantity integer DEFAULT 0,
  min_stock_level integer DEFAULT 10,
  expiry_date date,
  supplier_id uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(store_id, sku)
);

-- Sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  invoice_number text UNIQUE NOT NULL,
  subtotal decimal(10,2) NOT NULL,
  tax decimal(10,2) DEFAULT 0,
  discount decimal(10,2) DEFAULT 0,
  total_amount decimal(10,2) NOT NULL,
  payment_method text NOT NULL,
  cashier_id uuid NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Sale items table
CREATE TABLE IF NOT EXISTS sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name text NOT NULL,
  quantity integer NOT NULL,
  unit_price decimal(10,2) NOT NULL,
  total decimal(10,2) NOT NULL
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type stock_movement_type NOT NULL,
  quantity integer NOT NULL,
  reason text NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Store settings table
CREATE TABLE IF NOT EXISTS store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid UNIQUE NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  tax_rate decimal(5,2) DEFAULT 0,
  currency text DEFAULT 'USD',
  receipt_footer text,
  theme_color text DEFAULT 'blue',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Global settings table
CREATE TABLE IF NOT EXISTS global_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  default_tax_rate decimal(5,2) DEFAULT 0,
  default_currency text DEFAULT 'USD',
  default_theme_color text DEFAULT 'blue',
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_store_id ON users(store_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(store_id, sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(store_id, barcode);
CREATE INDEX IF NOT EXISTS idx_sales_store_id ON sales(store_id);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_store_id ON stock_movements(store_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "SUPER_ADMIN can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "ADMIN can view users in their store"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'ADMIN' AND u.store_id = users.store_id)
    ) OR auth.uid() = users.id
  );

CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "SUPER_ADMIN can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "ADMIN can insert cashiers for their store"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role = 'ADMIN' 
      AND u.store_id = users.store_id
    ) AND users.role = 'CASHIER'
  );

CREATE POLICY "SUPER_ADMIN can update users"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "ADMIN can update users in their store"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role = 'ADMIN' 
      AND u.store_id = users.store_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role = 'ADMIN' 
      AND u.store_id = users.store_id
    )
  );

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "SUPER_ADMIN can delete users"
  ON users FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

-- RLS Policies for stores table
CREATE POLICY "SUPER_ADMIN can view all stores"
  ON stores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "ADMIN can view their own store"
  ON stores FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.store_id = stores.id
    )
  );

CREATE POLICY "SUPER_ADMIN can insert stores"
  ON stores FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "SUPER_ADMIN can update stores"
  ON stores FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "ADMIN can update their own store"
  ON stores FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'ADMIN' AND u.store_id = stores.id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'ADMIN' AND u.store_id = stores.id
    )
  );

CREATE POLICY "SUPER_ADMIN can delete stores"
  ON stores FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

-- RLS Policies for products table
CREATE POLICY "Users can view products in their store"
  ON products FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = products.store_id)
    )
  );

CREATE POLICY "ADMIN can insert products in their store"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = products.store_id)
    )
  );

CREATE POLICY "ADMIN can update products in their store"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = products.store_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = products.store_id)
    )
  );

CREATE POLICY "ADMIN can delete products in their store"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = products.store_id)
    )
  );

-- RLS Policies for sales table
CREATE POLICY "Users can view sales in their store"
  ON sales FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = sales.store_id)
    )
  );

CREATE POLICY "Authenticated users can insert sales in their store"
  ON sales FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = sales.store_id)
    )
  );

-- RLS Policies for sale_items table
CREATE POLICY "Users can view sale items for their store sales"
  ON sale_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sales s
      JOIN users u ON u.id = auth.uid()
      WHERE s.id = sale_items.sale_id
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = s.store_id)
    )
  );

CREATE POLICY "Users can insert sale items for their store sales"
  ON sale_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sales s
      JOIN users u ON u.id = auth.uid()
      WHERE s.id = sale_items.sale_id
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = s.store_id)
    )
  );

-- RLS Policies for stock_movements table
CREATE POLICY "Users can view stock movements in their store"
  ON stock_movements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = stock_movements.store_id)
    )
  );

CREATE POLICY "ADMIN can insert stock movements in their store"
  ON stock_movements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = stock_movements.store_id)
    )
  );

-- RLS Policies for store_settings table
CREATE POLICY "Users can view settings for their store"
  ON store_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = store_settings.store_id)
    )
  );

CREATE POLICY "ADMIN can update settings for their store"
  ON store_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = store_settings.store_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = store_settings.store_id)
    )
  );

CREATE POLICY "ADMIN can insert settings for their store"
  ON store_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('SUPER_ADMIN', 'ADMIN')
      AND (u.role = 'SUPER_ADMIN' OR u.store_id = store_settings.store_id)
    )
  );

-- RLS Policies for global_settings table
CREATE POLICY "SUPER_ADMIN can view global settings"
  ON global_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "SUPER_ADMIN can update global settings"
  ON global_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

CREATE POLICY "SUPER_ADMIN can insert global settings"
  ON global_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'SUPER_ADMIN'
    )
  );

-- Insert default global settings
INSERT INTO global_settings (default_tax_rate, default_currency, default_theme_color)
VALUES (0, 'USD', 'blue')
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_stores_updated_at ON stores;
CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON stores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_store_settings_updated_at ON store_settings;
CREATE TRIGGER update_store_settings_updated_at BEFORE UPDATE ON store_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_global_settings_updated_at ON global_settings;
CREATE TRIGGER update_global_settings_updated_at BEFORE UPDATE ON global_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();