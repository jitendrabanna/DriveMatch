"""Checked-in deterministic schema generator. Outputs the additive initial migration."""
from pathlib import Path
tables = {
'tenants': 'code text NOT NULL UNIQUE|name text NOT NULL|legal_name text|timezone text DEFAULT \'Asia/Kolkata\'|currency text DEFAULT \'INR\'|environment text DEFAULT \'DEMO\'|status text DEFAULT \'ACTIVE\'',
'dealers': 'code text|name text|legal_name text|registration_number text|address text|contact text|active boolean DEFAULT true',
'dealer_branches':'dealer_id @dealers|code text|name text|address text|city text|state text|postal_code text|country text DEFAULT \'IN\'|contact text|active boolean DEFAULT true',
'users':'staff_code text|full_name text|work_email text|mobile text|identity_provider text|subject text|status text DEFAULT \'ACTIVE\'|last_login timestamptz',
'roles':'code text|name text|description text|system_role boolean DEFAULT true|active boolean DEFAULT true',
'permissions':'code text|module text|action text|description text',
'role_permissions':'role_id @roles|permission_id @permissions',
'user_role_assignments':'user_id @users|role_id @roles|scope_type text|dealer_id @dealers|branch_id @dealer_branches|valid_from timestamptz DEFAULT now()|valid_to timestamptz|active boolean DEFAULT true',
'staff_sessions':'user_id @users|branch_id @dealer_branches|token_hash text NOT NULL UNIQUE|csrf_hash text|device_hash text|started_at timestamptz DEFAULT now()|last_seen timestamptz DEFAULT now()|expires_at timestamptz|revoked_at timestamptz',
'dealer_brand_mappings':'branch_id @dealer_branches|brand_id @vehicle_brands|active boolean DEFAULT true',
'customers':'code text|full_name text|date_of_birth date|mobile_cipher text|mobile_lookup text|email_cipher text|aadhaar_token text|aadhaar_last4 text|pan_token text|pan_last4 text|profile_status text DEFAULT \'DRAFT\'|data_source text DEFAULT \'SIMULATED\'|simulation_profile_id @simulation_customer_profiles|branch_id @dealer_branches',
'customer_addresses':'customer_id @customers|address_type text|address_cipher text|city text|state text|postal_code text|country text|is_current boolean DEFAULT true',
'customer_employment':'customer_id @customers|employment_type text|employer text|occupation text|start_date date|city text|is_current boolean DEFAULT true',
'customer_financial_profiles':'customer_id @customers|version integer|net_income numeric(18,2)|other_income numeric(18,2)|total_existing_emi numeric(18,2)|other_obligations numeric(18,2)|turnover numeric(18,2)|score integer|score_source text|observed_at timestamptz|data_source text|captured_at timestamptz DEFAULT now()|is_current boolean DEFAULT true|correction_reason text',
'consent_templates':'purpose text|notice_version text|language text|notice_text text|valid_from timestamptz|valid_to timestamptz|active boolean DEFAULT true',
'customer_consents':'customer_id @customers|application_id @finance_applications|template_id @consent_templates|bank_id @banks|status text|granted_at timestamptz|withdrawn_at timestamptz|channel text|evidence_key text|scope_hash text|purpose text',
'customer_verifications':'customer_id @customers|application_id @finance_applications|consent_id @customer_consents|verification_type text|provider text|request_reference text|data_source text|status text|verified_at timestamptz|expires_at timestamptz|reason text',
'otp_challenges':'verification_id @customer_verifications|session_id @staff_sessions|purpose text|destination_masked text|otp_hmac text|nonce text|expires_at timestamptz|attempt_count integer DEFAULT 0|max_attempts integer DEFAULT 5|consumed_at timestamptz|invalidated_at timestamptz|resend_after timestamptz',
'vehicle_brands':'code text|name text|active boolean DEFAULT true',
'vehicle_models':'brand_id @vehicle_brands|code text|name text|category text|active boolean DEFAULT true',
'vehicle_variants':'model_id @vehicle_models|code text|name text|fuel text|transmission text|engine_cc integer|seats integer|model_year integer|active boolean DEFAULT true',
'vehicle_prices':'branch_id @dealer_branches|variant_id @vehicle_variants|version integer|colour text|ex_showroom numeric(18,2)|registration numeric(18,2)|insurance numeric(18,2)|accessories numeric(18,2)|other_charges numeric(18,2)|discount numeric(18,2)|valid_from timestamptz|valid_to timestamptz|active boolean DEFAULT true|source text',
'banks':'code text|name text|contact text|active boolean DEFAULT true',
'dealer_bank_participations':'branch_id @dealer_branches|bank_id @banks|partner_code text|bank_branch_code text|relationship_contact text|valid_from timestamptz|valid_to timestamptz|enabled boolean DEFAULT true',
'bank_offers':'bank_id @banks|code text|name text|version integer|source text|rate_type text|repayment_method text|annual_rate numeric(7,4)|min_loan numeric(18,2)|max_loan numeric(18,2)|min_tenure integer|max_tenure integer|max_ltv numeric(7,4)|fee_type text|fee_value numeric(18,2)|fee_cap numeric(18,2)|tax_rate numeric(7,4)|terms_key text|valid_from timestamptz|valid_to timestamptz|active boolean DEFAULT true',
'bank_offer_scopes':'offer_id @bank_offers|participation_id @dealer_bank_participations|variant_id @vehicle_variants|employment_type text|available boolean DEFAULT true',
'eligibility_rule_sets':'bank_id @banks|code text|name text|version integer|policy text|valid_from timestamptz|valid_to timestamptz|publication_status text',
'eligibility_rules':'rule_set_id @eligibility_rule_sets|code text|input_attribute text|operator text|expected_value jsonb|reason text|severity text|sort_order integer|active boolean DEFAULT true',
'eligibility_checks':'application_id @finance_applications|financial_profile_id @customer_financial_profiles|vehicle_quote_id @application_vehicle_quotes|data_source text|simulation_profile_id @simulation_customer_profiles|input_snapshot_key text|input_hash text|calculation_version text|requested_at timestamptz DEFAULT now()|completed_at timestamptz|status text|expires_at timestamptz',
'eligibility_bank_results':'check_id @eligibility_checks|offer_scope_id @bank_offer_scopes|rule_set_id @eligibility_rule_sets|simulation_offer_id @simulation_bank_offers|bank_id @banks|outcome text|reason text|loan_amount numeric(18,2)|tenure integer|annual_rate numeric(7,4)|emi numeric(18,2)|processing_fee numeric(18,2)|fee_tax numeric(18,2)|final_instalment numeric(18,2)|total_repayment numeric(18,2)|cash_outflow numeric(18,2)|cost_rank integer|quoted_at timestamptz|valid_until timestamptz|terms_version text',
'eligibility_rule_results':'bank_result_id @eligibility_bank_results|rule_id @eligibility_rules|observed_cipher text|outcome text|reason text|evaluated_at timestamptz',
'finance_applications':'draft_reference text NOT NULL UNIQUE|dm_reference text UNIQUE|customer_id @customers|branch_id @dealer_branches|salesperson_id @users|status text DEFAULT \'DRAFT\'|requested_loan numeric(18,2)|down_payment numeric(18,2)|tenure integer|purpose text DEFAULT \'NEW_VEHICLE\'|mode text DEFAULT \'DEMO\'|simulation_dataset_id @simulation_datasets|scenario_code text|lead_created_at timestamptz|last_submitted_at timestamptz|withdrawn_at timestamptz|step integer DEFAULT 0',
'application_vehicle_quotes':'application_id @finance_applications|price_id @vehicle_prices|version integer|colour text|ex_showroom numeric(18,2)|registration numeric(18,2)|insurance numeric(18,2)|accessories numeric(18,2)|other_charges numeric(18,2)|discount numeric(18,2)|on_road_total numeric(18,2)|quoted_at timestamptz|valid_until timestamptz|is_current boolean DEFAULT true',
'application_offer_selections':'application_id @finance_applications|result_id @eligibility_bank_results|selected_by @users|selected_at timestamptz|is_current boolean DEFAULT true|superseded_at timestamptz',
'application_statuses':'code text|name text|sort_order integer|terminal boolean|active boolean DEFAULT true',
'application_status_transitions':'from_status text|to_status text|permission_code text|prerequisites jsonb|active boolean DEFAULT true',
'application_status_history':'application_id @finance_applications|transition_id @application_status_transitions|from_status text|to_status text|changed_at timestamptz DEFAULT now()|source text|reason text',
'application_submission_snapshots':'application_id @finance_applications|selection_id @application_offer_selections|quote_id @application_vehicle_quotes|financial_profile_id @customer_financial_profiles|dealer_consent_id @customer_consents|bank_consent_id @customer_consents|version integer|object_key text|sha256 text|schema_version text|frozen_at timestamptz',
'document_types':'code text|name text|description text|allowed_types text[]|max_megabytes integer|review_required boolean|default_retention_days integer|active boolean DEFAULT true|recipient text',
'document_checklist_rules':'document_type_id @document_types|bank_id @banks|employment_type text|purpose text|version integer|mandatory boolean|min_count integer|validity_days integer|active boolean DEFAULT true',
'application_document_requirements':'application_id @finance_applications|document_type_id @document_types|source_rule_id @document_checklist_rules|revision integer|minimum_count integer|mandatory boolean|generated_at timestamptz|is_current boolean DEFAULT true',
'documents':'branch_id @dealer_branches|customer_id @customers|document_type_id @document_types|application_id @finance_applications|display_name text|capture_source text|received_at timestamptz|lifecycle text|retain_until timestamptz|deletion_status text',
'document_versions':'document_id @documents|version integer|file_name text|mime_type text|byte_count bigint|sha256 text|object_key text|encryption_key_ref text|scan_status text|uploaded_at timestamptz|preview_key text',
'ocr_rule_sets':'document_type_id @document_types|version integer|template_code text|extraction_rules jsonb|matching_rules jsonb|min_confidence numeric|active boolean DEFAULT true',
'ocr_field_definitions':'rule_set_id @ocr_rule_sets|code text|name text|data_type text|required boolean|validation jsonb|sensitive boolean|sort_order integer',
'ocr_jobs':'document_version_id @document_versions|rule_set_id @ocr_rule_sets|engine text|engine_version text|status text|attempt_count integer|queued_at timestamptz|started_at timestamptz|completed_at timestamptz|output_key text|error_code text',
'ocr_extracted_fields':'job_id @ocr_jobs|field_definition_id @ocr_field_definitions|field_code text|page integer|occurrence integer|original_cipher text|normalized_value text|confidence numeric|bounding_box jsonb',
'document_reviews':'document_version_id @document_versions|ocr_job_id @ocr_jobs|assigned_user_id @users|decision text|started_at timestamptz|completed_at timestamptz|notes text',
'document_review_fields':'review_id @document_reviews|extracted_field_id @ocr_extracted_fields|field_definition_id @ocr_field_definitions|field_code text|original_cipher text|corrected_cipher text|reason text',
'document_lead_matches':'document_id @documents|document_version_id @document_versions|application_id @finance_applications|requirement_id @application_document_requirements|review_id @document_reviews|method text|confidence numeric|status text|confirmed_by @users|confirmed_at timestamptz|superseded_at timestamptz',
'integration_endpoints':'code text|config_version integer|target text|branch_id @dealer_branches|bank_id @banks|operation text|url text|http_method text|auth_type text|secret_reference text|timeout_ms integer|max_retry integer|retry_policy jsonb|environment text|active boolean DEFAULT true',
'integration_field_mappings':'endpoint_id @integration_endpoints|source_path text|destination_path text|data_type text|transform_code text|default_value text|required boolean|sort_order integer',
'outbound_events':'application_id @finance_applications|snapshot_id @application_submission_snapshots|event_type text|event_version integer|event_key text|queued_at timestamptz|published_at timestamptz|status text',
'outbound_submissions':'event_id @outbound_events|endpoint_id @integration_endpoints|target text|payload_key text|payload_hash text|payload_schema_version text|idempotency_key text NOT NULL UNIQUE|state text|attempt_count integer DEFAULT 0|last_attempt_at timestamptz|next_retry_at timestamptz|lease_token uuid|lease_until timestamptz|receipt_reference text|last_error text',
'outbound_submission_documents':'submission_id @outbound_submissions|document_version_id @document_versions|confirmed_match_id @document_lead_matches|approved_review_id @document_reviews|document_type_snapshot text|delivery_method text',
'outbound_delivery_attempts':'submission_id @outbound_submissions|attempt_number integer|started_at timestamptz|completed_at timestamptz|transport_outcome text|http_code integer|error_code text|redacted_message text|sender_reference text',
'simulation_datasets':'code text|name text|version integer|description text|enabled boolean DEFAULT true',
'simulation_customer_profiles':'dataset_id @simulation_datasets|scenario_code text|synthetic_key text|full_name text|date_of_birth date|mobile_alias text|employment_type text|net_income numeric(18,2)|other_income numeric(18,2)|total_existing_emi numeric(18,2)|other_obligations numeric(18,2)|score integer|expected_verification text|expected_eligibility text|reason text',
'simulation_bank_offers':'dataset_id @simulation_datasets|offer_scope_id @bank_offer_scopes|available boolean|rate_override numeric(7,4)|max_loan numeric(18,2)|min_tenure integer|max_tenure integer|fee_override numeric(18,2)|decision_override text|reason_override text|delay_ms integer|failure_code text',
'simulation_settings':'branch_id @dealer_branches|dataset_id @simulation_datasets|otp_enabled boolean|identity_enabled boolean|eligibility_enabled boolean|offer_enabled boolean|outbound_mode text|active boolean DEFAULT true|otp_expiry_seconds integer DEFAULT 120|otp_cooldown_seconds integer DEFAULT 30|otp_max_attempts integer DEFAULT 5',
'audit_events':'actor_id @users|actor_type text|service text|action text|entity_type text|entity_id uuid|application_id @finance_applications|request_id text|trace_id text|before_redacted jsonb|after_redacted jsonb|occurred_at timestamptz DEFAULT now()|channel text|outcome text',
# Narrow refinements: credentials, upload safety, fixture identity and receipt reconciliation.
'staff_credentials':'user_id @users|username text NOT NULL UNIQUE|password_hash text NOT NULL|failed_attempts integer DEFAULT 0|locked_until timestamptz',
'upload_reservations':'application_id @finance_applications|document_type_id @document_types|document_id @documents|document_version_id @document_versions|operation_key text|sha256 text|byte_count integer|file_name text|mime_type text|object_key text|state text|expires_at timestamptz',
'document_scan_runs':'document_version_id @document_versions|sha256 text|engine text|engine_version text|signature_version text|signature_date timestamptz|verdict text|reason text|scanned_at timestamptz',
'document_fixtures':'application_id @finance_applications|document_type_id @document_types|sha256 text|object_key text|fixture_version text|expected_reference text|expected_customer text|expected_amount numeric(18,2)|expected_date date',
'simulator_receipts':'submission_id @outbound_submissions|idempotency_key text UNIQUE|payload_hash text|receipt_reference text|received_at timestamptz',
'request_keys':'application_id @finance_applications|operation text|operation_key text|payload_hash text|result_id uuid',
}
common = 'id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1'
out=['-- Initial 61-table domain plus 6 documented support tables. Never edit after applying.', 'CREATE SEQUENCE dm_reference_sequence;']
refs=[]
for name, fields in tables.items():
    cols=[common]
    if name!='tenants': cols+=['tenant_id uuid NOT NULL REFERENCES tenants(id)', 'UNIQUE(tenant_id,id)']
    for field in fields.split('|'):
        if ' @' in field:
            col,target=field.split(' @'); cols+=[col+' uuid'];refs.append(f'ALTER TABLE {name} ADD FOREIGN KEY(tenant_id,{col}) REFERENCES {target}(tenant_id,id);')
        else: cols+=[field]
    out.append(f'CREATE TABLE {name} (\n  '+',\n  '.join(cols)+'\n);')
out+=refs
out+=['''CREATE UNIQUE INDEX one_current_profile ON customer_financial_profiles(tenant_id,customer_id) WHERE is_current;
CREATE UNIQUE INDEX profile_version ON customer_financial_profiles(tenant_id,customer_id,version);
CREATE UNIQUE INDEX one_quote ON application_vehicle_quotes(tenant_id,application_id) WHERE is_current;
CREATE UNIQUE INDEX quote_version ON application_vehicle_quotes(tenant_id,application_id,version);
CREATE UNIQUE INDEX one_selection ON application_offer_selections(tenant_id,application_id) WHERE is_current;
CREATE UNIQUE INDEX one_requirement ON application_document_requirements(tenant_id,application_id,document_type_id) WHERE is_current;
CREATE UNIQUE INDEX immutable_version ON document_versions(tenant_id,document_id,version);
CREATE UNIQUE INDEX upload_operation ON upload_reservations(tenant_id,application_id,operation_key);
CREATE UNIQUE INDEX one_snapshot ON application_submission_snapshots(tenant_id,application_id);
CREATE UNIQUE INDEX one_event ON outbound_events(tenant_id,application_id);
CREATE UNIQUE INDEX two_destinations ON outbound_submissions(tenant_id,event_id,target);
CREATE UNIQUE INDEX request_operation ON request_keys(tenant_id,application_id,operation,operation_key);
CREATE INDEX worker_due ON outbound_submissions(state,next_retry_at);
CREATE INDEX app_branch ON finance_applications(tenant_id,branch_id,created_at DESC);
ALTER TABLE finance_applications ADD CHECK(requested_loan IS NULL OR requested_loan>=0), ADD CHECK(down_payment IS NULL OR down_payment>=0), ADD CHECK(tenure IS NULL OR tenure BETWEEN 1 AND 84), ADD CHECK(mode='DEMO');
ALTER TABLE integration_endpoints ADD CHECK(environment='DEMO' AND url LIKE 'simulator://%');
ALTER TABLE document_versions ADD CHECK(byte_count BETWEEN 1 AND 10485760);
CREATE FUNCTION reject_immutable_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Immutable evidence cannot be modified'; END $$;
''']
for n in ['application_submission_snapshots','audit_events','application_status_history','outbound_delivery_attempts','simulator_receipts','document_scan_runs','document_review_fields','ocr_extracted_fields']:
    out.append(f'CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON {n} FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();')
for n in tables:
    if n=='tenants':continue
    out.append(f"ALTER TABLE {n} ENABLE ROW LEVEL SECURITY; ALTER TABLE {n} FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON {n} USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);")
out+=['''CREATE FUNCTION resolve_login(p_username text) RETURNS TABLE(tenant_id uuid,user_id uuid,password_hash text,status text,locked_until timestamptz) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT c.tenant_id,c.user_id,c.password_hash,u.status,c.locked_until FROM staff_credentials c JOIN users u ON u.tenant_id=c.tenant_id AND u.id=c.user_id WHERE c.username=p_username $$;
CREATE FUNCTION resolve_session(p_hash text) RETURNS TABLE(tenant_id uuid,session_id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT s.tenant_id,s.id FROM staff_sessions s WHERE s.token_hash=p_hash AND s.revoked_at IS NULL AND s.expires_at>now() AND s.last_seen>now()-interval '30 minutes' $$;
CREATE FUNCTION demo_tenants() RETURNS TABLE(id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT id FROM tenants WHERE environment='DEMO' AND status='ACTIVE' $$;
REVOKE ALL ON FUNCTION resolve_login(text),resolve_session(text),demo_tenants() FROM PUBLIC;
''']
path=Path(__file__).resolve().parents[1]/'migrations'/'001_initial.sql';path.parent.mkdir(exist_ok=True);path.write_text('\n'.join(out),encoding='utf-8')
print(f'{len(tables)} tables generated ({len(tables)-61} supporting)')
