-- Forward-only: preserve original objects, reviews, receipts and earlier snapshots.
CREATE UNIQUE INDEX one_purchase_document ON documents(tenant_id,application_id,document_type_id);
ALTER TABLE document_fixtures ADD COLUMN quote_id uuid, ADD COLUMN expected_vehicle text,
 ADD FOREIGN KEY(tenant_id,quote_id) REFERENCES application_vehicle_quotes(tenant_id,id);
ALTER TABLE ocr_jobs ADD COLUMN fixture_id uuid, ADD COLUMN input_sha256 text,
 ADD FOREIGN KEY(tenant_id,fixture_id) REFERENCES document_fixtures(tenant_id,id);
-- Existing runs retain null provenance where it was not recorded; never invent evidence.
CREATE TRIGGER immutable_fixture BEFORE UPDATE OR DELETE ON document_fixtures FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_review BEFORE UPDATE OR DELETE ON document_reviews FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_ocr_run BEFORE UPDATE OR DELETE ON ocr_jobs FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE FUNCTION protect_original_version() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF TG_OP='DELETE' OR (to_jsonb(NEW)-'scan_status'-'preview_key'-'updated_at'-'updated_by'-'row_version')
 IS DISTINCT FROM (to_jsonb(OLD)-'scan_status'-'preview_key'-'updated_at'-'updated_by'-'row_version') THEN
  RAISE EXCEPTION 'Original file identity is immutable; upload a replacement version';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER immutable_original BEFORE UPDATE OR DELETE ON document_versions FOR EACH ROW EXECUTE FUNCTION protect_original_version();
CREATE TABLE recipient_policy_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
 target text NOT NULL CHECK(target IN ('CRM','BANK')), version integer NOT NULL CHECK(version>0),
 definition jsonb NOT NULL, sha256 text NOT NULL CHECK(sha256 ~ '^[a-f0-9]{64}$'),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,id), UNIQUE(tenant_id,target,version)
);
ALTER TABLE recipient_policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipient_policy_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON recipient_policy_versions USING (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id=NULLIF(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER immutable_policy BEFORE UPDATE OR DELETE ON recipient_policy_versions FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
