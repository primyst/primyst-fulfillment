BEGIN;

-- This seed only creates demo customers and products/inventory.
-- It intentionally does NOT create orders, payments, reservations, or fulfilments.
-- Existing products/customers are preserved by their unique identifiers.

INSERT INTO customers (
  business_name, contact_name, email, phone,
  address_line_1, city, postcode, country, status, notes
)
VALUES
  ('Northbridge Retail Supplies Ltd', 'Daniel Mercer', 'daniel.mercer@example.com', '+44 161 555 0147', '24 Whitworth Street', 'Manchester', 'M1 3NR', 'United Kingdom', 'ACTIVE', 'Demo wholesale customer.'),
  ('Harbour Lane Beauty Supply', 'Sophie Bennett', 'sophie.bennett@example.com', '+44 161 555 0182', '18 Deansgate', 'Manchester', 'M3 2BW', 'United Kingdom', 'ACTIVE', 'Demo salon and beauty retailer.'),
  ('Crown Street Convenience', 'James Walker', 'james.walker@example.com', '+44 161 555 0214', '77 Crown Street', 'Manchester', 'M15 4AB', 'United Kingdom', 'ACTIVE', 'Demo convenience retailer.'),
  ('Northern Essentials Online', 'Amelia Clarke', 'amelia.clarke@example.com', '+44 161 555 0261', '41 Great Ancoats Street', 'Manchester', 'M4 5AB', 'United Kingdom', 'ACTIVE', 'Demo online retailer.'),
  ('Oakfield Independent Stores', 'Oliver Hughes', 'oliver.hughes@example.com', '+44 161 555 0319', '9 Wilmslow Road', 'Manchester', 'M14 5TP', 'United Kingdom', 'ACTIVE', 'Demo independent retailer.'),
  ('Manchester Trade Mart', 'Emily Foster', 'emily.foster@example.com', '+44 161 555 0375', '63 Oldham Road', 'Manchester', 'M4 5EP', 'United Kingdom', 'ACTIVE', 'Demo trade customer.'),
  ('Riverside Personal Care', 'Harry Collins', 'harry.collins@example.com', '+44 161 555 0428', '12 Chapel Street', 'Salford', 'M3 5DW', 'United Kingdom', 'ACTIVE', 'Demo personal-care reseller.'),
  ('Westbrook Retail Group', 'Grace Wilson', 'grace.wilson@example.com', '+44 161 555 0486', '28 Market Street', 'Stockport', 'SK1 1ES', 'United Kingdom', 'ACTIVE', 'Demo small retail chain.'),
  ('Old Mill Supplies', 'Thomas Reed', 'thomas.reed@example.com', '+44 161 555 0532', '6 Station Road', 'Bolton', 'BL1 1NP', 'United Kingdom', 'INACTIVE', 'Demo inactive customer for filtering tests.')
ON CONFLICT DO NOTHING;

WITH product_seed(sku, name, description, category_name, unit_price_amount, stock) AS (
  VALUES
    ('PC-006', 'Hydrating Body Lotion 400ml', 'Wholesale personal care product', 'Personal Care', 425, 75),
    ('PC-007', 'Sensitive Skin Hand Wash 250ml', 'Wholesale personal care product', 'Personal Care', 210, 90),
    ('PC-008', 'Daily Moisture Shampoo 400ml', 'Wholesale personal care product', 'Personal Care', 390, 55),
    ('PC-009', 'Fresh Mint Mouthwash 500ml', 'Wholesale personal care product', 'Personal Care', 275, 65),
    ('PC-010', 'Classic Deodorant Spray 200ml', 'Wholesale personal care product', 'Personal Care', 320, 40),

    ('HH-006', 'Laundry Liquid 1.5L', 'Wholesale household cleaning product', 'Household', 485, 60),
    ('HH-007', 'Antibacterial Hand Wash 500ml', 'Wholesale household cleaning product', 'Household', 265, 85),
    ('HH-008', 'Kitchen Surface Cleaner 750ml', 'Wholesale household cleaning product', 'Household', 235, 100),
    ('HH-009', 'Microfibre Cleaning Cloths 10 Pack', 'Wholesale household cleaning product', 'Household', 350, 35),
    ('HH-010', 'Heavy Duty Bin Bags 20 Pack', 'Wholesale household product', 'Household', 295, 50),

    ('FD-001', 'Breakfast Tea Bags 40 Pack', 'Wholesale food and drink product', 'Food & Drink', 220, 100),
    ('FD-002', 'Instant Coffee 100g', 'Wholesale food and drink product', 'Food & Drink', 450, 60),
    ('FD-003', 'Baked Beans 415g', 'Wholesale food and drink product', 'Food & Drink', 135, 150),
    ('FD-004', 'Sparkling Cola 330ml 24 Pack', 'Wholesale drink product', 'Food & Drink', 1250, 40),
    ('FD-005', 'Ready Salted Crisps 32 Pack', 'Wholesale snack product', 'Food & Drink', 875, 45),
    ('FD-006', 'Orange Juice 1L', 'Wholesale drink product', 'Food & Drink', 180, 70),
    ('FD-007', 'Long Grain Rice 1kg', 'Wholesale food product', 'Food & Drink', 210, 80),
    ('FD-008', 'Granulated Sugar 1kg', 'Wholesale food product', 'Food & Drink', 165, 90),
    ('FD-009', 'Bottled Spring Water 12 Pack', 'Wholesale drink product', 'Food & Drink', 350, 55),
    ('FD-010', 'Chocolate Snack Bars 24 Pack', 'Wholesale snack product', 'Food & Drink', 720, 25),

    ('OC-001', 'Blue Ballpoint Pens 50 Pack', 'Wholesale office product', 'Office & Convenience', 650, 30),
    ('OC-002', 'A4 Copier Paper 500 Sheets', 'Wholesale office product', 'Office & Convenience', 525, 80),
    ('OC-003', 'Transparent Tape 18mm', 'Wholesale office product', 'Office & Convenience', 140, 60),
    ('OC-004', 'Sticky Notes 76x76mm 12 Pack', 'Wholesale office product', 'Office & Convenience', 820, 25),
    ('OC-005', 'Permanent Marker Black 12 Pack', 'Wholesale office product', 'Office & Convenience', 780, 35),
    ('OC-006', 'A4 Lever Arch Files 10 Pack', 'Wholesale office product', 'Office & Convenience', 1450, 20),
    ('OC-007', 'HB Pencils 12 Pack', 'Wholesale office product', 'Office & Convenience', 320, 45),
    ('OC-008', 'Desktop Calculator', 'Wholesale office product', 'Office & Convenience', 650, 12),
    ('OC-009', 'Whiteboard Markers 4 Pack', 'Wholesale office product', 'Office & Convenience', 390, 4),
    ('OC-010', 'C4 Document Envelopes 25 Pack', 'Wholesale office product', 'Office & Convenience', 550, 0)
)
INSERT INTO products (
  sku, name, description, category_id, unit_price_amount, currency, status
)
SELECT
  ps.sku,
  ps.name,
  ps.description,
  c.id,
  ps.unit_price_amount,
  'GBP',
  'ACTIVE'
FROM product_seed ps
JOIN categories c ON c.name = ps.category_name
ON CONFLICT (sku) DO NOTHING;

WITH product_seed(sku, stock) AS (
  VALUES
    ('PC-006',75),('PC-007',90),('PC-008',55),('PC-009',65),('PC-010',40),
    ('HH-006',60),('HH-007',85),('HH-008',100),('HH-009',35),('HH-010',50),
    ('FD-001',100),('FD-002',60),('FD-003',150),('FD-004',40),('FD-005',45),
    ('FD-006',70),('FD-007',80),('FD-008',90),('FD-009',55),('FD-010',25),
    ('OC-001',30),('OC-002',80),('OC-003',60),('OC-004',25),('OC-005',35),
    ('OC-006',20),('OC-007',45),('OC-008',12),('OC-009',4),('OC-010',0)
)
INSERT INTO inventory (product_id, on_hand_quantity, reserved_quantity)
SELECT p.id, ps.stock, 0
FROM product_seed ps
JOIN products p ON p.sku = ps.sku
ON CONFLICT (product_id) DO NOTHING;

COMMIT;