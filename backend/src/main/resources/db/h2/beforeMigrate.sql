-- Dev profile only (H2). Flyway runs this callback before applying migrations.
-- PostgreSQL migrations use the TIMESTAMPTZ shorthand, which H2 does not know.
-- Define it as an alias so V4/V7 run unchanged on H2.
CREATE DOMAIN IF NOT EXISTS TIMESTAMPTZ AS TIMESTAMP WITH TIME ZONE;
