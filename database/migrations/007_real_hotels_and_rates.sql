-- BookBack v7.3 — Real Verifiable Hotels & Conservative Klook Commission Rate (2.5%)
-- Idempotent migration: safe to re-run via run_migrations.mjs.

-- 1. Set conservative 2.5% base commission rate for Klook (real Klook range is 2%-5%)
UPDATE public.ota_providers
SET base_commission_rate = 0.0250
WHERE code = 'klook';

-- 2. Update hotels_directory with real, verifiable hotels available on Klook
UPDATE public.hotels_directory SET name = 'Hotel Edison Times Square' WHERE external_osm_id = 'osm-us-nyc-001';
UPDATE public.hotels_directory SET name = 'Sofitel Legend Santa Clara Cartagena' WHERE external_osm_id = 'osm-co-ctg-001';
UPDATE public.hotels_directory SET name = 'Shinjuku Prince Hotel' WHERE external_osm_id = 'osm-jp-tyo-001';
UPDATE public.hotels_directory SET name = 'Fairmont Peace Hotel on the Bund' WHERE external_osm_id = 'osm-cn-sha-001';
UPDATE public.hotels_directory SET name = 'Park Plaza Westminster Bridge London' WHERE external_osm_id = 'osm-gb-lon-001';
UPDATE public.hotels_directory SET name = 'Fairmont Rio de Janeiro Copacabana' WHERE external_osm_id = 'osm-br-rio-001';
UPDATE public.hotels_directory SET name = 'EAST Miami' WHERE external_osm_id = 'osm-us-mia-002';
UPDATE public.hotels_directory SET name = 'Grand Hyatt Bogota' WHERE external_osm_id = 'osm-co-bog-002';
