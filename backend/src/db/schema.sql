-- Enable PostGIS extension for spatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wards Table
CREATE TABLE IF NOT EXISTS wards (
    id SERIAL PRIMARY KEY,
    ward_number INTEGER NOT NULL UNIQUE,
    name VARCHAR(100),
    geom geometry(Polygon, 4326), -- Assuming WGS 84 coordinate system
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff Users Table
CREATE TABLE IF NOT EXISTS staff_users (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    ward_id INTEGER REFERENCES wards(id),
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'ward_staff',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES categories(id),
    ward_id INTEGER REFERENCES wards(id),
    reporter_phone VARCHAR(20) NOT NULL,
    description TEXT,
    photo_url TEXT,
    location geometry(Point, 4326),
    status VARCHAR(50) DEFAULT 'received', -- received, assigned, in_progress, resolved, rejected
    rejection_reason TEXT,
    resolution_photo_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Categories
INSERT INTO categories (id, name, description) VALUES 
(1, 'Garbage & waste', 'Overflowing bins, illegal dumping, unmanaged waste in public areas.'),
(2, 'Broken roads & potholes', 'Damaged roads, missing manhole covers, unsafe pedestrian paths.'),
(3, 'Water supply problems', 'Leaking pipes, contaminated water, irregular water supply in your ward.'),
(4, 'Street light issues', 'Non-functional street lights, dark public areas, electrical hazards.'),
(5, 'Drainage & sanitation', 'Blocked drains, open sewage, flooding during monsoon season.'),
(6, 'Other public grievances', 'Noise pollution, encroachment, unsafe construction, and more.')
ON CONFLICT (id) DO NOTHING;

-- Reset sequence
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));

-- Seed Wards 1 to 29
INSERT INTO wards (id, ward_number, name)
SELECT i, i, 'Ward ' || i
FROM generate_series(1, 29) AS i
ON CONFLICT (id) DO NOTHING;
