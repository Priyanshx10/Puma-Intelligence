INSERT INTO products (id, slug, name, category, price, currency, active, image_url, image_source_url, created_at)
VALUES
('si-speedform-01', 'speedform-racer', 'Speedform Racer', 'Sportstyle', 6499.00, 'INR', TRUE, 'https://images.pexels.com/photos/5526492/pexels-photo-5526492.jpeg', 'https://www.pexels.com/', NOW()),
('si-court-02', 'court-classic-82', 'Court Classic 82', 'Sportstyle', 5299.00, 'INR', TRUE, 'https://images.pexels.com/photos/20298288/pexels-photo-20298288.jpeg', 'https://www.pexels.com/', NOW()),
('si-nitro-03', 'velocity-form-4', 'Velocity Form 4', 'Running', 8999.00, 'INR', TRUE, 'https://images.pexels.com/photos/1670766/pexels-photo-1670766.jpeg', 'https://www.pexels.com/', NOW()),
('si-track-04', 'track-lab-jacket', 'Track Lab Jacket', 'Training', 4599.00, 'INR', TRUE, 'https://images.pexels.com/photos/38675819/pexels-photo-38675819.jpeg', 'https://www.pexels.com/', NOW()),
('si-velocity-05', 'velocity-sculpt-x', 'Velocity Sculpt X', 'Running', 10999.00, 'INR', TRUE, 'https://images.pexels.com/photos/1456731/pexels-photo-1456731.jpeg', 'https://www.pexels.com/', NOW()),
('si-terra-06', 'terra-trail-2', 'Terra Trail 2', 'Running', 9499.00, 'INR', TRUE, 'https://images.pexels.com/photos/21923387/pexels-photo-21923387.jpeg', 'https://www.pexels.com/', NOW()),
('si-courtline-07', 'courtline-88', 'Courtline 88', 'Sportstyle', 5799.00, 'INR', TRUE, 'https://images.pexels.com/photos/20298290/pexels-photo-20298290.jpeg', 'https://www.pexels.com/', NOW()),
('si-metro-08', 'metro-suede-lx', 'Metro Suede LX', 'Sportstyle', 6999.00, 'INR', TRUE, 'https://images.pexels.com/photos/18155789/pexels-photo-18155789.jpeg', 'https://www.pexels.com/', NOW()),
('si-aero-09', 'aero-knit-pro', 'Aero Knit Pro', 'Running', 8299.00, 'INR', TRUE, 'https://images.pexels.com/photos/26902743/pexels-photo-26902743.jpeg', 'https://www.pexels.com/', NOW()),
('si-tee-10', 'studio-training-tee', 'Studio Training Tee', 'Training', 1899.00, 'INR', TRUE, 'https://images.pexels.com/photos/5896063/pexels-photo-5896063.jpeg', 'https://www.pexels.com/', NOW()),
('si-hoodie-11', 'motion-zip-hoodie', 'Motion Zip Hoodie', 'Training', 3999.00, 'INR', TRUE, 'https://images.pexels.com/photos/20400652/pexels-photo-20400652.jpeg', 'https://www.pexels.com/', NOW()),
('si-pant-12', 'warm-up-track-pant', 'Warm-Up Track Pant', 'Training', 3299.00, 'INR', TRUE, 'https://images.pexels.com/photos/29242373/pexels-photo-29242373.jpeg', 'https://www.pexels.com/', NOW())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_variants (id, product_id, sku, size, color)
SELECT gen_random_uuid(), p.id, UPPER(REPLACE(p.slug, '-', '')) || '-DEMO', 'M', 'Demo'
FROM products p
WHERE p.slug IN ('speedform-racer', 'court-classic-82', 'velocity-form-4', 'track-lab-jacket', 'velocity-sculpt-x', 'terra-trail-2', 'courtline-88', 'metro-suede-lx', 'aero-knit-pro', 'studio-training-tee', 'motion-zip-hoodie', 'warm-up-track-pant')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO inventory (variant_id, available_quantity)
SELECT v.id, 25 FROM product_variants v
ON CONFLICT (variant_id) DO NOTHING;
