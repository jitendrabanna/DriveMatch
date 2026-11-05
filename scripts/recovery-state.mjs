// Opaque references and recovery state only; exported metadata is encrypted in the backup.
export const recoveryQuery=`SELECT json_build_object(
 'references',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,dm_reference,withdrawn_at FROM finance_applications ORDER BY id)x),
 'versions',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,document_id,version,sha256,object_key,preview_key,scan_status FROM document_versions ORDER BY id)x),
 'snapshots',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,sha256,object_key FROM application_submission_snapshots ORDER BY id)x),
 'submissions',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,state,attempt_count,receipt_reference,payload_hash,payload_key,idempotency_key FROM outbound_submissions ORDER BY id)x),
 'receipts',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,submission_id,idempotency_key,receipt_reference,payload_hash,acceptance_state FROM simulator_receipts ORDER BY id)x),
 'mappings',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,submission_id,document_version_id,confirmed_match_id,approved_review_id FROM outbound_submission_documents ORDER BY id)x),
 'migrations',(SELECT coalesce(json_agg(x),'[]') FROM (SELECT name,sha256 FROM schema_migrations ORDER BY name)x)
);`;
