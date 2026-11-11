-- Additive demo lookup provenance. Existing customers, purchases and evidence stay unchanged.
ALTER TABLE customers ADD COLUMN lookup_source_id uuid;
ALTER TABLE customers ADD FOREIGN KEY(tenant_id,lookup_source_id) REFERENCES simulation_customer_profiles(tenant_id,id);
CREATE UNIQUE INDEX one_lookup_customer_per_branch ON customers(tenant_id,branch_id,lookup_source_id) WHERE lookup_source_id IS NOT NULL;
ALTER TABLE finance_applications ADD UNIQUE(tenant_id,id,customer_id,branch_id);

CREATE TABLE simulation_customer_identifiers (
 id uuid PRIMARY KEY, tenant_id uuid NOT NULL REFERENCES tenants(id),
 branch_id uuid NOT NULL, profile_id uuid NOT NULL,
 identifier_type text NOT NULL CHECK(identifier_type IN ('MOBILE','AADHAAR','PAN')),
 lookup_digest text NOT NULL CHECK(lookup_digest ~ '^[a-f0-9]{64}$'),
 sample_value text NOT NULL CHECK(sample_value ~ '^(0[0-9]{9}|0[0-9]{11}|DEMO[A-Z][0-9]{4}[A-Z])$'),
 seed_version integer NOT NULL CHECK(seed_version > 0), active boolean NOT NULL DEFAULT true,
 UNIQUE(tenant_id,id), UNIQUE(tenant_id,branch_id,identifier_type,lookup_digest),
 UNIQUE(tenant_id,id,profile_id,branch_id),
 FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id),
 FOREIGN KEY(tenant_id,profile_id) REFERENCES simulation_customer_profiles(tenant_id,id)
);
CREATE TABLE application_customer_lookups (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 application_id uuid NOT NULL, customer_id uuid NOT NULL, branch_id uuid NOT NULL,
 identifier_id uuid NOT NULL, profile_id uuid NOT NULL, source_version integer NOT NULL,
 retrieved_by uuid NOT NULL, retrieved_at timestamptz NOT NULL DEFAULT now(),
 source text NOT NULL DEFAULT 'SIMULATED_DATABASE' CHECK(source='SIMULATED_DATABASE'),
 UNIQUE(tenant_id,id), UNIQUE(tenant_id,application_id),
 FOREIGN KEY(tenant_id,application_id,customer_id,branch_id) REFERENCES finance_applications(tenant_id,id,customer_id,branch_id),
 FOREIGN KEY(tenant_id,identifier_id,profile_id,branch_id) REFERENCES simulation_customer_identifiers(tenant_id,id,profile_id,branch_id),
 FOREIGN KEY(tenant_id,retrieved_by) REFERENCES users(tenant_id,id)
);
ALTER TABLE simulation_customer_identifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_customer_identifiers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON simulation_customer_identifiers USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_customer_lookups ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_customer_lookups FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON application_customer_lookups USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);
