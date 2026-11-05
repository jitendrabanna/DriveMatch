-- Forward-only seed provenance and simulator behavior; never rewrite saved work.
CREATE TABLE seed_installations (
 tenant_id uuid NOT NULL REFERENCES tenants(id), code text NOT NULL, version integer NOT NULL CHECK(version>0),
 sha256 text NOT NULL CHECK(sha256 ~ '^[a-f0-9]{64}$'), effective_anchor timestamptz NOT NULL,
 row_count integer NOT NULL CHECK(row_count>0), adopted_existing_dataset boolean NOT NULL,
 installed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(tenant_id,code,version)
);
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON seed_installations FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
ALTER TABLE seed_installations ENABLE ROW LEVEL SECURITY;
ALTER TABLE seed_installations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON seed_installations USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);

ALTER TABLE simulation_customer_profiles ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK(version>0);
ALTER TABLE simulation_bank_offers ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK(version>0);
ALTER TABLE simulation_settings ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK(version>0);
CREATE UNIQUE INDEX dataset_version ON simulation_datasets(tenant_id,code,version);
CREATE UNIQUE INDEX scenario_in_dataset ON simulation_customer_profiles(tenant_id,dataset_id,scenario_code);
CREATE UNIQUE INDEX simulator_offer_version ON simulation_bank_offers(tenant_id,dataset_id,offer_scope_id,version);
CREATE UNIQUE INDEX simulation_settings_version ON simulation_settings(tenant_id,branch_id,version);
CREATE UNIQUE INDEX one_active_simulation_setting ON simulation_settings(tenant_id,branch_id) WHERE active;
CREATE UNIQUE INDEX price_version ON vehicle_prices(tenant_id,branch_id,variant_id,colour,version);
CREATE UNIQUE INDEX offer_version ON bank_offers(tenant_id,bank_id,code,version);
CREATE UNIQUE INDEX one_current_address ON customer_addresses(tenant_id,customer_id,address_type) WHERE is_current;
CREATE UNIQUE INDEX one_current_employment ON customer_employment(tenant_id,customer_id) WHERE is_current;

CREATE TABLE simulation_scenario_behaviors (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 profile_id uuid NOT NULL, version integer NOT NULL CHECK(version>0),
 missing_fee_bank_id uuid, failed_target text CHECK(failed_target IN ('CRM','BANK')),
 failure_attempts integer NOT NULL DEFAULT 0 CHECK(failure_attempts BETWEEN 0 AND 2),
 accepted_timeout_target text CHECK(accepted_timeout_target IN ('CRM','BANK')),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,id), UNIQUE(tenant_id,profile_id,version),
 FOREIGN KEY(tenant_id,profile_id) REFERENCES simulation_customer_profiles(tenant_id,id),
 FOREIGN KEY(tenant_id,missing_fee_bank_id) REFERENCES banks(tenant_id,id),
 CHECK ((failed_target IS NULL AND failure_attempts=0) OR (failed_target IS NOT NULL AND failure_attempts>0))
);
ALTER TABLE simulation_scenario_behaviors ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_scenario_behaviors FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON simulation_scenario_behaviors USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON simulation_scenario_behaviors FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_master BEFORE UPDATE OR DELETE ON simulation_customer_profiles FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_master BEFORE UPDATE OR DELETE ON simulation_bank_offers FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();

-- Older results/receipts retain NULL: do not invent historical provenance.
ALTER TABLE eligibility_bank_results ADD COLUMN simulation_behavior_id uuid,
 ADD FOREIGN KEY(tenant_id,simulation_behavior_id) REFERENCES simulation_scenario_behaviors(tenant_id,id);
ALTER TABLE simulator_receipts ADD COLUMN simulation_behavior_id uuid,
 ADD FOREIGN KEY(tenant_id,simulation_behavior_id) REFERENCES simulation_scenario_behaviors(tenant_id,id);
