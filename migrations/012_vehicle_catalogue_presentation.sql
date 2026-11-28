-- Additive presentation metadata. Existing catalogue identities and quotes stay intact.
ALTER TABLE vehicle_models ADD COLUMN display_order integer;
ALTER TABLE vehicle_prices ADD COLUMN image_path text;
ALTER TABLE vehicle_prices ADD COLUMN colour_hex text CHECK (colour_hex IS NULL OR colour_hex ~ '^#[0-9a-fA-F]{6}$');
ALTER TABLE vehicle_prices ADD CONSTRAINT local_vehicle_image CHECK (image_path IS NULL OR image_path ~ '^/vehicles/catalogue/[a-z0-9-]+\.webp$');
