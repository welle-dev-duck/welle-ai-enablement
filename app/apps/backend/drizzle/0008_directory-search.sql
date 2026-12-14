CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX customer_name_trgm_idx ON customer USING gin (name gin_trgm_ops);
CREATE INDEX project_name_trgm_idx ON project USING gin (name gin_trgm_ops);
