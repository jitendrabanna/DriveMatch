-- Existing simulator receipts were created only after local acceptance. This
-- metadata does not turn them into real bank receipts. Pending fixtures are
-- explicit, immutable observations and are never silently promoted.
ALTER TABLE simulator_receipts ADD COLUMN acceptance_state text NOT NULL DEFAULT 'ACCEPTED'
  CHECK (acceptance_state IN ('ACCEPTED','PENDING'));
ALTER TABLE outbound_submissions ADD CONSTRAINT outbound_target CHECK(target IN ('CRM','BANK')),
  ADD CONSTRAINT outbound_state CHECK(state IN ('QUEUED','IN_PROGRESS','SIMULATED_SENT','SIMULATED_PENDING','RETRY_WAIT','UNKNOWN_RECEIPT','EXHAUSTED','BLOCKED')),
  ADD CONSTRAINT outbound_budget CHECK(attempt_count BETWEEN 0 AND 3);
CREATE UNIQUE INDEX one_delivery_attempt ON outbound_delivery_attempts(tenant_id,submission_id,attempt_number);
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON outbound_events
  FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON outbound_submission_documents
  FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE FUNCTION protect_outbound_binding() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' OR
    (to_jsonb(NEW) - ARRAY['state','attempt_count','last_attempt_at','next_retry_at','lease_token','lease_until','receipt_reference','last_error','updated_at','updated_by','row_version']) IS DISTINCT FROM
    (to_jsonb(OLD) - ARRAY['state','attempt_count','last_attempt_at','next_retry_at','lease_token','lease_until','receipt_reference','last_error','updated_at','updated_by','row_version'])
  THEN RAISE EXCEPTION 'Submitted destination binding is immutable'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER preserve_outbound_binding BEFORE UPDATE OR DELETE ON outbound_submissions
  FOR EACH ROW EXECUTE FUNCTION protect_outbound_binding();
CREATE FUNCTION require_two_destinations() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (SELECT count(*) FROM outbound_submissions WHERE tenant_id=NEW.tenant_id AND event_id=NEW.id) <> 2
    OR (SELECT count(DISTINCT target) FROM outbound_submissions WHERE tenant_id=NEW.tenant_id AND event_id=NEW.id AND target IN ('CRM','BANK')) <> 2
  THEN RAISE EXCEPTION 'Submission requires exactly one CRM and one BANK destination'; END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER complete_submission AFTER INSERT ON outbound_events
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_two_destinations();
