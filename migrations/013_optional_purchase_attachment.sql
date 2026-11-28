-- A separate optional slot; no legacy document is reclassified or deleted.
ALTER TABLE upload_reservations ADD COLUMN attachment_revision integer;
ALTER TABLE document_versions ADD COLUMN page_count integer CHECK(page_count BETWEEN 1 AND 20);
CREATE TABLE purchase_attachment_slots (
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  application_id uuid NOT NULL,
  revision integer NOT NULL DEFAULT 0 CHECK(revision >= 0),
  active_version_id uuid,
  pending_reservation_id uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(tenant_id,application_id),
  FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id),
  FOREIGN KEY(tenant_id,active_version_id) REFERENCES document_versions(tenant_id,id),
  FOREIGN KEY(tenant_id,pending_reservation_id) REFERENCES upload_reservations(tenant_id,id)
);
ALTER TABLE purchase_attachment_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_attachment_slots FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON purchase_attachment_slots
  USING(tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid)
  WITH CHECK(tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
