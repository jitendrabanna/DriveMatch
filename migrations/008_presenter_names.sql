-- Requested local presenter naming change. Immutable masters, submitted
-- snapshots, receipts, extracted fields and original objects remain unchanged.
WITH renamed AS (
  UPDATE customers c SET full_name=regexp_replace(c.full_name,' Demo$',''),
    updated_at=now(), row_version=c.row_version+1
  FROM simulation_customer_profiles p
  WHERE c.simulation_profile_id=p.id AND c.tenant_id=p.tenant_id
    AND c.full_name=p.full_name AND c.full_name LIKE '% Demo'
  RETURNING c.id,c.tenant_id
)
INSERT INTO audit_events(tenant_id,actor_type,service,action,entity_type,entity_id,channel,outcome,after_redacted)
SELECT tenant_id,'LOCAL_OWNER_REQUEST','DriveMatch','CUSTOMER_PRESENTATION_NAME_UPDATED',
  'customers',id,'DEMO','RECORDED','{"policy":"customer-name-v1","historicalEvidenceUnchanged":true}'::jsonb
FROM renamed;

WITH renamed AS (
  UPDATE staff_credentials c SET username=CASE c.username WHEN 'riya.demo' THEN 'riya' ELSE 'boundary' END,
    updated_at=now(),row_version=c.row_version+1
  FROM users u JOIN tenants t ON t.id=u.tenant_id
  WHERE c.user_id=u.id AND c.tenant_id=u.tenant_id AND u.identity_provider='LOCAL_DEMO'
    AND ((t.code='primary' AND u.subject='primary-staff' AND c.username='riya.demo')
      OR (t.code='boundary' AND u.subject='boundary-staff' AND c.username='boundary.demo'))
  RETURNING c.id,c.tenant_id,c.user_id
), revoked AS (
  UPDATE staff_sessions s SET revoked_at=now() FROM renamed r
  WHERE s.user_id=r.user_id AND s.tenant_id=r.tenant_id AND s.revoked_at IS NULL
)
INSERT INTO audit_events(tenant_id,actor_type,service,action,entity_type,entity_id,channel,outcome)
SELECT tenant_id,'LOCAL_OWNER_REQUEST','DriveMatch','LOCAL_LOGIN_RENAMED','staff_credentials',id,'DEMO','RECORDED'
FROM renamed;
