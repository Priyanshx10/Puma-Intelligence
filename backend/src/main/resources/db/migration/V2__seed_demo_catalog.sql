INSERT INTO products (id, slug, name, category, price, currency, active, image_url, image_source_url, created_at)
VALUES
('0c9a0000-0000-4000-8000-000000000001', 'speedform-racer', 'Speedform Racer', 'Sportstyle', 6499.00, 'INR', TRUE, 'https://images.pexels.com/photos/5526492/pexels-photo-5526492.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000002', 'court-classic-82', 'Court Classic 82', 'Sportstyle', 5299.00, 'INR', TRUE, 'https://images.pexels.com/photos/20298288/pexels-photo-20298288.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000003', 'velocity-form-4', 'Velocity Form 4', 'Running', 8999.00, 'INR', TRUE, 'https://images.pexels.com/photos/1670766/pexels-photo-1670766.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000004', 'track-lab-jacket', 'Track Lab Jacket', 'Training', 4599.00, 'INR', TRUE, 'https://images.pexels.com/photos/38675819/pexels-photo-38675819.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000005', 'velocity-sculpt-x', 'Velocity Sculpt X', 'Running', 10999.00, 'INR', TRUE, 'https://images.pexels.com/photos/1456731/pexels-photo-1456731.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000006', 'terra-trail-2', 'Terra Trail 2', 'Running', 9499.00, 'INR', TRUE, 'https://images.pexels.com/photos/21923387/pexels-photo-21923387.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000007', 'courtline-88', 'Courtline 88', 'Sportstyle', 5799.00, 'INR', TRUE, 'https://images.pexels.com/photos/20298290/pexels-photo-20298290.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000008', 'metro-suede-lx', 'Metro Suede LX', 'Sportstyle', 6999.00, 'INR', TRUE, 'https://images.pexels.com/photos/18155789/pexels-photo-18155789.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000009', 'aero-knit-pro', 'Aero Knit Pro', 'Running', 8299.00, 'INR', TRUE, 'https://images.pexels.com/photos/26902743/pexels-photo-26902743.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000010', 'studio-training-tee', 'Studio Training Tee', 'Training', 1899.00, 'INR', TRUE, 'https://images.pexels.com/photos/5896063/pexels-photo-5896063.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000011', 'motion-zip-hoodie', 'Motion Zip Hoodie', 'Training', 3999.00, 'INR', TRUE, 'https://images.pexels.com/photos/20400652/pexels-photo-20400652.jpeg', 'https://www.pexels.com/', NOW()),
('0c9a0000-0000-4000-8000-000000000012', 'warm-up-track-pant', 'Warm-Up Track Pant', 'Training', 3299.00, 'INR', TRUE, 'https://images.pexels.com/photos/29242373/pexels-photo-29242373.jpeg', 'https://www.pexels.com/', NOW())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_variants (id, product_id, sku, size, color)
SELECT gen_random_uuid(), p.id,
       UPPER(REPLACE(p.slug, '-', '')) || '-' || sizes.size,
       sizes.size, 'Demo'
FROM products p
CROSS JOIN LATERAL (
    SELECT UNNEST(
        CASE WHEN p.category = 'Training'
             THEN ARRAY['S', 'M', 'L', 'XL', 'XXL']
             ELSE ARRAY['7', '8', '9', '10', '11', '12']
        END
    ) AS size
) sizes
ON CONFLICT (sku) DO NOTHING;

INSERT INTO inventory (variant_id, available_quantity)
SELECT v.id, 25 FROM product_variants v
ON CONFLICT (variant_id) DO NOTHING;
