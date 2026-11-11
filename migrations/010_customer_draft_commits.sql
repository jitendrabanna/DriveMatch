-- Continue-to-Vehicle receipts. Read-only searches have no persisted business rows.
CREATE TABLE customer_draft_commits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 application_id uuid NOT NULL, customer_id uuid NOT NULL, branch_id uuid NOT NULL,
 actor_id uuid NOT NULL, operation_key text NOT NULL, payload_hash text NOT NULL,
 identifier_id uuid NOT NULL, profile_id uuid NOT NULL, financial_profile_id uuid NOT NULL,
 saved_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 UNIQUE(tenant_id,id), UNIQUE(tenant_id,actor_id,operation_key),
 CHECK(operation_key ~ '^[a-zA-Z0-9-]{8,80}$'), CHECK(payload_hash ~ '^[a-f0-9]{64}$'),
 FOREIGN KEY(tenant_id,application_id,customer_id,branch_id) REFERENCES finance_applications(tenant_id,id,customer_id,branch_id),
 FOREIGN KEY(tenant_id,identifier_id,profile_id,branch_id) REFERENCES simulation_customer_identifiers(tenant_id,id,profile_id,branch_id),
 FOREIGN KEY(tenant_id,financial_profile_id) REFERENCES customer_financial_profiles(tenant_id,id),
 FOREIGN KEY(tenant_id,actor_id) REFERENCES users(tenant_id,id)
);
ALTER TABLE customer_draft_commits ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_draft_commits FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON customer_draft_commits USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);
CREATE INDEX customer_draft_commits_latest ON customer_draft_commits(tenant_id,application_id,saved_at DESC);
