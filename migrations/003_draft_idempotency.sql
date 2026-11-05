ALTER TABLE finance_applications ADD COLUMN draft_operation_key text, ADD COLUMN draft_payload_hash text;
CREATE UNIQUE INDEX draft_operation_once ON finance_applications(tenant_id,salesperson_id,draft_operation_key) WHERE draft_operation_key IS NOT NULL;
