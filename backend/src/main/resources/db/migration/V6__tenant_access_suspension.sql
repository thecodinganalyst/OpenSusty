-- IAM-32: tenant suspension overrides every source. Existing tenant eligibility retained.
ALTER TABLE opensusty.tenant ADD COLUMN suspended boolean NOT NULL DEFAULT false;
