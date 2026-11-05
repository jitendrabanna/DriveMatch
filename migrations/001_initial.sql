-- Initial 61-table domain plus 6 documented support tables. Never edit after applying.
CREATE SEQUENCE dm_reference_sequence;
CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  legal_name text,
  timezone text DEFAULT 'Asia/Kolkata',
  currency text DEFAULT 'INR',
  environment text DEFAULT 'DEMO',
  status text DEFAULT 'ACTIVE'
);
CREATE TABLE dealers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  legal_name text,
  registration_number text,
  address text,
  contact text,
  active boolean DEFAULT true
);
CREATE TABLE dealer_branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  dealer_id uuid,
  code text,
  name text,
  address text,
  city text,
  state text,
  postal_code text,
  country text DEFAULT 'IN',
  contact text,
  active boolean DEFAULT true
);
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  staff_code text,
  full_name text,
  work_email text,
  mobile text,
  identity_provider text,
  subject text,
  status text DEFAULT 'ACTIVE',
  last_login timestamptz
);
CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  description text,
  system_role boolean DEFAULT true,
  active boolean DEFAULT true
);
CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  module text,
  action text,
  description text
);
CREATE TABLE role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  role_id uuid,
  permission_id uuid
);
CREATE TABLE user_role_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  user_id uuid,
  role_id uuid,
  scope_type text,
  dealer_id uuid,
  branch_id uuid,
  valid_from timestamptz DEFAULT now(),
  valid_to timestamptz,
  active boolean DEFAULT true
);
CREATE TABLE staff_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  user_id uuid,
  branch_id uuid,
  token_hash text NOT NULL UNIQUE,
  csrf_hash text,
  device_hash text,
  started_at timestamptz DEFAULT now(),
  last_seen timestamptz DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz
);
CREATE TABLE dealer_brand_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  branch_id uuid,
  brand_id uuid,
  active boolean DEFAULT true
);
CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  full_name text,
  date_of_birth date,
  mobile_cipher text,
  mobile_lookup text,
  email_cipher text,
  aadhaar_token text,
  aadhaar_last4 text,
  pan_token text,
  pan_last4 text,
  profile_status text DEFAULT 'DRAFT',
  data_source text DEFAULT 'SIMULATED',
  simulation_profile_id uuid,
  branch_id uuid
);
CREATE TABLE customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  customer_id uuid,
  address_type text,
  address_cipher text,
  city text,
  state text,
  postal_code text,
  country text,
  is_current boolean DEFAULT true
);
CREATE TABLE customer_employment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  customer_id uuid,
  employment_type text,
  employer text,
  occupation text,
  start_date date,
  city text,
  is_current boolean DEFAULT true
);
CREATE TABLE customer_financial_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  customer_id uuid,
  version integer,
  net_income numeric(18,2),
  other_income numeric(18,2),
  total_existing_emi numeric(18,2),
  other_obligations numeric(18,2),
  turnover numeric(18,2),
  score integer,
  score_source text,
  observed_at timestamptz,
  data_source text,
  captured_at timestamptz DEFAULT now(),
  is_current boolean DEFAULT true,
  correction_reason text
);
CREATE TABLE consent_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  purpose text,
  notice_version text,
  language text,
  notice_text text,
  valid_from timestamptz,
  valid_to timestamptz,
  active boolean DEFAULT true
);
CREATE TABLE customer_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  customer_id uuid,
  application_id uuid,
  template_id uuid,
  bank_id uuid,
  status text,
  granted_at timestamptz,
  withdrawn_at timestamptz,
  channel text,
  evidence_key text,
  scope_hash text,
  purpose text
);
CREATE TABLE customer_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  customer_id uuid,
  application_id uuid,
  consent_id uuid,
  verification_type text,
  provider text,
  request_reference text,
  data_source text,
  status text,
  verified_at timestamptz,
  expires_at timestamptz,
  reason text
);
CREATE TABLE otp_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  verification_id uuid,
  session_id uuid,
  purpose text,
  destination_masked text,
  otp_hmac text,
  nonce text,
  expires_at timestamptz,
  attempt_count integer DEFAULT 0,
  max_attempts integer DEFAULT 5,
  consumed_at timestamptz,
  invalidated_at timestamptz,
  resend_after timestamptz
);
CREATE TABLE vehicle_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  active boolean DEFAULT true
);
CREATE TABLE vehicle_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  brand_id uuid,
  code text,
  name text,
  category text,
  active boolean DEFAULT true
);
CREATE TABLE vehicle_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  model_id uuid,
  code text,
  name text,
  fuel text,
  transmission text,
  engine_cc integer,
  seats integer,
  model_year integer,
  active boolean DEFAULT true
);
CREATE TABLE vehicle_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  branch_id uuid,
  variant_id uuid,
  version integer,
  colour text,
  ex_showroom numeric(18,2),
  registration numeric(18,2),
  insurance numeric(18,2),
  accessories numeric(18,2),
  other_charges numeric(18,2),
  discount numeric(18,2),
  valid_from timestamptz,
  valid_to timestamptz,
  active boolean DEFAULT true,
  source text
);
CREATE TABLE banks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  contact text,
  active boolean DEFAULT true
);
CREATE TABLE dealer_bank_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  branch_id uuid,
  bank_id uuid,
  partner_code text,
  bank_branch_code text,
  relationship_contact text,
  valid_from timestamptz,
  valid_to timestamptz,
  enabled boolean DEFAULT true
);
CREATE TABLE bank_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  bank_id uuid,
  code text,
  name text,
  version integer,
  source text,
  rate_type text,
  repayment_method text,
  annual_rate numeric(7,4),
  min_loan numeric(18,2),
  max_loan numeric(18,2),
  min_tenure integer,
  max_tenure integer,
  max_ltv numeric(7,4),
  fee_type text,
  fee_value numeric(18,2),
  fee_cap numeric(18,2),
  tax_rate numeric(7,4),
  terms_key text,
  valid_from timestamptz,
  valid_to timestamptz,
  active boolean DEFAULT true
);
CREATE TABLE bank_offer_scopes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  offer_id uuid,
  participation_id uuid,
  variant_id uuid,
  employment_type text,
  available boolean DEFAULT true
);
CREATE TABLE eligibility_rule_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  bank_id uuid,
  code text,
  name text,
  version integer,
  policy text,
  valid_from timestamptz,
  valid_to timestamptz,
  publication_status text
);
CREATE TABLE eligibility_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  rule_set_id uuid,
  code text,
  input_attribute text,
  operator text,
  expected_value jsonb,
  reason text,
  severity text,
  sort_order integer,
  active boolean DEFAULT true
);
CREATE TABLE eligibility_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  financial_profile_id uuid,
  vehicle_quote_id uuid,
  data_source text,
  simulation_profile_id uuid,
  input_snapshot_key text,
  input_hash text,
  calculation_version text,
  requested_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  status text,
  expires_at timestamptz
);
CREATE TABLE eligibility_bank_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  check_id uuid,
  offer_scope_id uuid,
  rule_set_id uuid,
  simulation_offer_id uuid,
  bank_id uuid,
  outcome text,
  reason text,
  loan_amount numeric(18,2),
  tenure integer,
  annual_rate numeric(7,4),
  emi numeric(18,2),
  processing_fee numeric(18,2),
  fee_tax numeric(18,2),
  final_instalment numeric(18,2),
  total_repayment numeric(18,2),
  cash_outflow numeric(18,2),
  cost_rank integer,
  quoted_at timestamptz,
  valid_until timestamptz,
  terms_version text
);
CREATE TABLE eligibility_rule_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  bank_result_id uuid,
  rule_id uuid,
  observed_cipher text,
  outcome text,
  reason text,
  evaluated_at timestamptz
);
CREATE TABLE finance_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  draft_reference text NOT NULL UNIQUE,
  dm_reference text UNIQUE,
  customer_id uuid,
  branch_id uuid,
  salesperson_id uuid,
  status text DEFAULT 'DRAFT',
  requested_loan numeric(18,2),
  down_payment numeric(18,2),
  tenure integer,
  purpose text DEFAULT 'NEW_VEHICLE',
  mode text DEFAULT 'DEMO',
  simulation_dataset_id uuid,
  scenario_code text,
  lead_created_at timestamptz,
  last_submitted_at timestamptz,
  withdrawn_at timestamptz,
  step integer DEFAULT 0
);
CREATE TABLE application_vehicle_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  price_id uuid,
  version integer,
  colour text,
  ex_showroom numeric(18,2),
  registration numeric(18,2),
  insurance numeric(18,2),
  accessories numeric(18,2),
  other_charges numeric(18,2),
  discount numeric(18,2),
  on_road_total numeric(18,2),
  quoted_at timestamptz,
  valid_until timestamptz,
  is_current boolean DEFAULT true
);
CREATE TABLE application_offer_selections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  result_id uuid,
  selected_by uuid,
  selected_at timestamptz,
  is_current boolean DEFAULT true,
  superseded_at timestamptz
);
CREATE TABLE application_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  sort_order integer,
  terminal boolean,
  active boolean DEFAULT true
);
CREATE TABLE application_status_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  from_status text,
  to_status text,
  permission_code text,
  prerequisites jsonb,
  active boolean DEFAULT true
);
CREATE TABLE application_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  transition_id uuid,
  from_status text,
  to_status text,
  changed_at timestamptz DEFAULT now(),
  source text,
  reason text
);
CREATE TABLE application_submission_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  selection_id uuid,
  quote_id uuid,
  financial_profile_id uuid,
  dealer_consent_id uuid,
  bank_consent_id uuid,
  version integer,
  object_key text,
  sha256 text,
  schema_version text,
  frozen_at timestamptz
);
CREATE TABLE document_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  description text,
  allowed_types text[],
  max_megabytes integer,
  review_required boolean,
  default_retention_days integer,
  active boolean DEFAULT true,
  recipient text
);
CREATE TABLE document_checklist_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_type_id uuid,
  bank_id uuid,
  employment_type text,
  purpose text,
  version integer,
  mandatory boolean,
  min_count integer,
  validity_days integer,
  active boolean DEFAULT true
);
CREATE TABLE application_document_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  document_type_id uuid,
  source_rule_id uuid,
  revision integer,
  minimum_count integer,
  mandatory boolean,
  generated_at timestamptz,
  is_current boolean DEFAULT true
);
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  branch_id uuid,
  customer_id uuid,
  document_type_id uuid,
  application_id uuid,
  display_name text,
  capture_source text,
  received_at timestamptz,
  lifecycle text,
  retain_until timestamptz,
  deletion_status text
);
CREATE TABLE document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_id uuid,
  version integer,
  file_name text,
  mime_type text,
  byte_count bigint,
  sha256 text,
  object_key text,
  encryption_key_ref text,
  scan_status text,
  uploaded_at timestamptz,
  preview_key text
);
CREATE TABLE ocr_rule_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_type_id uuid,
  version integer,
  template_code text,
  extraction_rules jsonb,
  matching_rules jsonb,
  min_confidence numeric,
  active boolean DEFAULT true
);
CREATE TABLE ocr_field_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  rule_set_id uuid,
  code text,
  name text,
  data_type text,
  required boolean,
  validation jsonb,
  sensitive boolean,
  sort_order integer
);
CREATE TABLE ocr_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_version_id uuid,
  rule_set_id uuid,
  engine text,
  engine_version text,
  status text,
  attempt_count integer,
  queued_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  output_key text,
  error_code text
);
CREATE TABLE ocr_extracted_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  job_id uuid,
  field_definition_id uuid,
  field_code text,
  page integer,
  occurrence integer,
  original_cipher text,
  normalized_value text,
  confidence numeric,
  bounding_box jsonb
);
CREATE TABLE document_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_version_id uuid,
  ocr_job_id uuid,
  assigned_user_id uuid,
  decision text,
  started_at timestamptz,
  completed_at timestamptz,
  notes text
);
CREATE TABLE document_review_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  review_id uuid,
  extracted_field_id uuid,
  field_definition_id uuid,
  field_code text,
  original_cipher text,
  corrected_cipher text,
  reason text
);
CREATE TABLE document_lead_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_id uuid,
  document_version_id uuid,
  application_id uuid,
  requirement_id uuid,
  review_id uuid,
  method text,
  confidence numeric,
  status text,
  confirmed_by uuid,
  confirmed_at timestamptz,
  superseded_at timestamptz
);
CREATE TABLE integration_endpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  config_version integer,
  target text,
  branch_id uuid,
  bank_id uuid,
  operation text,
  url text,
  http_method text,
  auth_type text,
  secret_reference text,
  timeout_ms integer,
  max_retry integer,
  retry_policy jsonb,
  environment text,
  active boolean DEFAULT true
);
CREATE TABLE integration_field_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  endpoint_id uuid,
  source_path text,
  destination_path text,
  data_type text,
  transform_code text,
  default_value text,
  required boolean,
  sort_order integer
);
CREATE TABLE outbound_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  snapshot_id uuid,
  event_type text,
  event_version integer,
  event_key text,
  queued_at timestamptz,
  published_at timestamptz,
  status text
);
CREATE TABLE outbound_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  event_id uuid,
  endpoint_id uuid,
  target text,
  payload_key text,
  payload_hash text,
  payload_schema_version text,
  idempotency_key text NOT NULL UNIQUE,
  state text,
  attempt_count integer DEFAULT 0,
  last_attempt_at timestamptz,
  next_retry_at timestamptz,
  lease_token uuid,
  lease_until timestamptz,
  receipt_reference text,
  last_error text
);
CREATE TABLE outbound_submission_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  submission_id uuid,
  document_version_id uuid,
  confirmed_match_id uuid,
  approved_review_id uuid,
  document_type_snapshot text,
  delivery_method text
);
CREATE TABLE outbound_delivery_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  submission_id uuid,
  attempt_number integer,
  started_at timestamptz,
  completed_at timestamptz,
  transport_outcome text,
  http_code integer,
  error_code text,
  redacted_message text,
  sender_reference text
);
CREATE TABLE simulation_datasets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  code text,
  name text,
  version integer,
  description text,
  enabled boolean DEFAULT true
);
CREATE TABLE simulation_customer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  dataset_id uuid,
  scenario_code text,
  synthetic_key text,
  full_name text,
  date_of_birth date,
  mobile_alias text,
  employment_type text,
  net_income numeric(18,2),
  other_income numeric(18,2),
  total_existing_emi numeric(18,2),
  other_obligations numeric(18,2),
  score integer,
  expected_verification text,
  expected_eligibility text,
  reason text
);
CREATE TABLE simulation_bank_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  dataset_id uuid,
  offer_scope_id uuid,
  available boolean,
  rate_override numeric(7,4),
  max_loan numeric(18,2),
  min_tenure integer,
  max_tenure integer,
  fee_override numeric(18,2),
  decision_override text,
  reason_override text,
  delay_ms integer,
  failure_code text
);
CREATE TABLE simulation_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  branch_id uuid,
  dataset_id uuid,
  otp_enabled boolean,
  identity_enabled boolean,
  eligibility_enabled boolean,
  offer_enabled boolean,
  outbound_mode text,
  active boolean DEFAULT true,
  otp_expiry_seconds integer DEFAULT 120,
  otp_cooldown_seconds integer DEFAULT 30,
  otp_max_attempts integer DEFAULT 5
);
CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  actor_id uuid,
  actor_type text,
  service text,
  action text,
  entity_type text,
  entity_id uuid,
  application_id uuid,
  request_id text,
  trace_id text,
  before_redacted jsonb,
  after_redacted jsonb,
  occurred_at timestamptz DEFAULT now(),
  channel text,
  outcome text
);
CREATE TABLE staff_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  user_id uuid,
  username text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  failed_attempts integer DEFAULT 0,
  locked_until timestamptz
);
CREATE TABLE upload_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  document_type_id uuid,
  document_id uuid,
  document_version_id uuid,
  operation_key text,
  sha256 text,
  byte_count integer,
  file_name text,
  mime_type text,
  object_key text,
  state text,
  expires_at timestamptz
);
CREATE TABLE document_scan_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  document_version_id uuid,
  sha256 text,
  engine text,
  engine_version text,
  signature_version text,
  signature_date timestamptz,
  verdict text,
  reason text,
  scanned_at timestamptz
);
CREATE TABLE document_fixtures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  document_type_id uuid,
  sha256 text,
  object_key text,
  fixture_version text,
  expected_reference text,
  expected_customer text,
  expected_amount numeric(18,2),
  expected_date date
);
CREATE TABLE simulator_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  submission_id uuid,
  idempotency_key text UNIQUE,
  payload_hash text,
  receipt_reference text,
  received_at timestamptz
);
CREATE TABLE request_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(), created_by uuid, updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid, row_version integer NOT NULL DEFAULT 1,
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  UNIQUE(tenant_id,id),
  application_id uuid,
  operation text,
  operation_key text,
  payload_hash text,
  result_id uuid
);
ALTER TABLE dealer_branches ADD FOREIGN KEY(tenant_id,dealer_id) REFERENCES dealers(tenant_id,id);
ALTER TABLE role_permissions ADD FOREIGN KEY(tenant_id,role_id) REFERENCES roles(tenant_id,id);
ALTER TABLE role_permissions ADD FOREIGN KEY(tenant_id,permission_id) REFERENCES permissions(tenant_id,id);
ALTER TABLE user_role_assignments ADD FOREIGN KEY(tenant_id,user_id) REFERENCES users(tenant_id,id);
ALTER TABLE user_role_assignments ADD FOREIGN KEY(tenant_id,role_id) REFERENCES roles(tenant_id,id);
ALTER TABLE user_role_assignments ADD FOREIGN KEY(tenant_id,dealer_id) REFERENCES dealers(tenant_id,id);
ALTER TABLE user_role_assignments ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE staff_sessions ADD FOREIGN KEY(tenant_id,user_id) REFERENCES users(tenant_id,id);
ALTER TABLE staff_sessions ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE dealer_brand_mappings ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE dealer_brand_mappings ADD FOREIGN KEY(tenant_id,brand_id) REFERENCES vehicle_brands(tenant_id,id);
ALTER TABLE customers ADD FOREIGN KEY(tenant_id,simulation_profile_id) REFERENCES simulation_customer_profiles(tenant_id,id);
ALTER TABLE customers ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE customer_addresses ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE customer_employment ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE customer_financial_profiles ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE customer_consents ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE customer_consents ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE customer_consents ADD FOREIGN KEY(tenant_id,template_id) REFERENCES consent_templates(tenant_id,id);
ALTER TABLE customer_consents ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE customer_verifications ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE customer_verifications ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE customer_verifications ADD FOREIGN KEY(tenant_id,consent_id) REFERENCES customer_consents(tenant_id,id);
ALTER TABLE otp_challenges ADD FOREIGN KEY(tenant_id,verification_id) REFERENCES customer_verifications(tenant_id,id);
ALTER TABLE otp_challenges ADD FOREIGN KEY(tenant_id,session_id) REFERENCES staff_sessions(tenant_id,id);
ALTER TABLE vehicle_models ADD FOREIGN KEY(tenant_id,brand_id) REFERENCES vehicle_brands(tenant_id,id);
ALTER TABLE vehicle_variants ADD FOREIGN KEY(tenant_id,model_id) REFERENCES vehicle_models(tenant_id,id);
ALTER TABLE vehicle_prices ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE vehicle_prices ADD FOREIGN KEY(tenant_id,variant_id) REFERENCES vehicle_variants(tenant_id,id);
ALTER TABLE dealer_bank_participations ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE dealer_bank_participations ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE bank_offers ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE bank_offer_scopes ADD FOREIGN KEY(tenant_id,offer_id) REFERENCES bank_offers(tenant_id,id);
ALTER TABLE bank_offer_scopes ADD FOREIGN KEY(tenant_id,participation_id) REFERENCES dealer_bank_participations(tenant_id,id);
ALTER TABLE bank_offer_scopes ADD FOREIGN KEY(tenant_id,variant_id) REFERENCES vehicle_variants(tenant_id,id);
ALTER TABLE eligibility_rule_sets ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE eligibility_rules ADD FOREIGN KEY(tenant_id,rule_set_id) REFERENCES eligibility_rule_sets(tenant_id,id);
ALTER TABLE eligibility_checks ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE eligibility_checks ADD FOREIGN KEY(tenant_id,financial_profile_id) REFERENCES customer_financial_profiles(tenant_id,id);
ALTER TABLE eligibility_checks ADD FOREIGN KEY(tenant_id,vehicle_quote_id) REFERENCES application_vehicle_quotes(tenant_id,id);
ALTER TABLE eligibility_checks ADD FOREIGN KEY(tenant_id,simulation_profile_id) REFERENCES simulation_customer_profiles(tenant_id,id);
ALTER TABLE eligibility_bank_results ADD FOREIGN KEY(tenant_id,check_id) REFERENCES eligibility_checks(tenant_id,id);
ALTER TABLE eligibility_bank_results ADD FOREIGN KEY(tenant_id,offer_scope_id) REFERENCES bank_offer_scopes(tenant_id,id);
ALTER TABLE eligibility_bank_results ADD FOREIGN KEY(tenant_id,rule_set_id) REFERENCES eligibility_rule_sets(tenant_id,id);
ALTER TABLE eligibility_bank_results ADD FOREIGN KEY(tenant_id,simulation_offer_id) REFERENCES simulation_bank_offers(tenant_id,id);
ALTER TABLE eligibility_bank_results ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE eligibility_rule_results ADD FOREIGN KEY(tenant_id,bank_result_id) REFERENCES eligibility_bank_results(tenant_id,id);
ALTER TABLE eligibility_rule_results ADD FOREIGN KEY(tenant_id,rule_id) REFERENCES eligibility_rules(tenant_id,id);
ALTER TABLE finance_applications ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE finance_applications ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE finance_applications ADD FOREIGN KEY(tenant_id,salesperson_id) REFERENCES users(tenant_id,id);
ALTER TABLE finance_applications ADD FOREIGN KEY(tenant_id,simulation_dataset_id) REFERENCES simulation_datasets(tenant_id,id);
ALTER TABLE application_vehicle_quotes ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE application_vehicle_quotes ADD FOREIGN KEY(tenant_id,price_id) REFERENCES vehicle_prices(tenant_id,id);
ALTER TABLE application_offer_selections ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE application_offer_selections ADD FOREIGN KEY(tenant_id,result_id) REFERENCES eligibility_bank_results(tenant_id,id);
ALTER TABLE application_offer_selections ADD FOREIGN KEY(tenant_id,selected_by) REFERENCES users(tenant_id,id);
ALTER TABLE application_status_history ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE application_status_history ADD FOREIGN KEY(tenant_id,transition_id) REFERENCES application_status_transitions(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,selection_id) REFERENCES application_offer_selections(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,quote_id) REFERENCES application_vehicle_quotes(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,financial_profile_id) REFERENCES customer_financial_profiles(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,dealer_consent_id) REFERENCES customer_consents(tenant_id,id);
ALTER TABLE application_submission_snapshots ADD FOREIGN KEY(tenant_id,bank_consent_id) REFERENCES customer_consents(tenant_id,id);
ALTER TABLE document_checklist_rules ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE document_checklist_rules ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE application_document_requirements ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE application_document_requirements ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE application_document_requirements ADD FOREIGN KEY(tenant_id,source_rule_id) REFERENCES document_checklist_rules(tenant_id,id);
ALTER TABLE documents ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE documents ADD FOREIGN KEY(tenant_id,customer_id) REFERENCES customers(tenant_id,id);
ALTER TABLE documents ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE documents ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE document_versions ADD FOREIGN KEY(tenant_id,document_id) REFERENCES documents(tenant_id,id);
ALTER TABLE ocr_rule_sets ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE ocr_field_definitions ADD FOREIGN KEY(tenant_id,rule_set_id) REFERENCES ocr_rule_sets(tenant_id,id);
ALTER TABLE ocr_jobs ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE ocr_jobs ADD FOREIGN KEY(tenant_id,rule_set_id) REFERENCES ocr_rule_sets(tenant_id,id);
ALTER TABLE ocr_extracted_fields ADD FOREIGN KEY(tenant_id,job_id) REFERENCES ocr_jobs(tenant_id,id);
ALTER TABLE ocr_extracted_fields ADD FOREIGN KEY(tenant_id,field_definition_id) REFERENCES ocr_field_definitions(tenant_id,id);
ALTER TABLE document_reviews ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE document_reviews ADD FOREIGN KEY(tenant_id,ocr_job_id) REFERENCES ocr_jobs(tenant_id,id);
ALTER TABLE document_reviews ADD FOREIGN KEY(tenant_id,assigned_user_id) REFERENCES users(tenant_id,id);
ALTER TABLE document_review_fields ADD FOREIGN KEY(tenant_id,review_id) REFERENCES document_reviews(tenant_id,id);
ALTER TABLE document_review_fields ADD FOREIGN KEY(tenant_id,extracted_field_id) REFERENCES ocr_extracted_fields(tenant_id,id);
ALTER TABLE document_review_fields ADD FOREIGN KEY(tenant_id,field_definition_id) REFERENCES ocr_field_definitions(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,document_id) REFERENCES documents(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,requirement_id) REFERENCES application_document_requirements(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,review_id) REFERENCES document_reviews(tenant_id,id);
ALTER TABLE document_lead_matches ADD FOREIGN KEY(tenant_id,confirmed_by) REFERENCES users(tenant_id,id);
ALTER TABLE integration_endpoints ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE integration_endpoints ADD FOREIGN KEY(tenant_id,bank_id) REFERENCES banks(tenant_id,id);
ALTER TABLE integration_field_mappings ADD FOREIGN KEY(tenant_id,endpoint_id) REFERENCES integration_endpoints(tenant_id,id);
ALTER TABLE outbound_events ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE outbound_events ADD FOREIGN KEY(tenant_id,snapshot_id) REFERENCES application_submission_snapshots(tenant_id,id);
ALTER TABLE outbound_submissions ADD FOREIGN KEY(tenant_id,event_id) REFERENCES outbound_events(tenant_id,id);
ALTER TABLE outbound_submissions ADD FOREIGN KEY(tenant_id,endpoint_id) REFERENCES integration_endpoints(tenant_id,id);
ALTER TABLE outbound_submission_documents ADD FOREIGN KEY(tenant_id,submission_id) REFERENCES outbound_submissions(tenant_id,id);
ALTER TABLE outbound_submission_documents ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE outbound_submission_documents ADD FOREIGN KEY(tenant_id,confirmed_match_id) REFERENCES document_lead_matches(tenant_id,id);
ALTER TABLE outbound_submission_documents ADD FOREIGN KEY(tenant_id,approved_review_id) REFERENCES document_reviews(tenant_id,id);
ALTER TABLE outbound_delivery_attempts ADD FOREIGN KEY(tenant_id,submission_id) REFERENCES outbound_submissions(tenant_id,id);
ALTER TABLE simulation_customer_profiles ADD FOREIGN KEY(tenant_id,dataset_id) REFERENCES simulation_datasets(tenant_id,id);
ALTER TABLE simulation_bank_offers ADD FOREIGN KEY(tenant_id,dataset_id) REFERENCES simulation_datasets(tenant_id,id);
ALTER TABLE simulation_bank_offers ADD FOREIGN KEY(tenant_id,offer_scope_id) REFERENCES bank_offer_scopes(tenant_id,id);
ALTER TABLE simulation_settings ADD FOREIGN KEY(tenant_id,branch_id) REFERENCES dealer_branches(tenant_id,id);
ALTER TABLE simulation_settings ADD FOREIGN KEY(tenant_id,dataset_id) REFERENCES simulation_datasets(tenant_id,id);
ALTER TABLE audit_events ADD FOREIGN KEY(tenant_id,actor_id) REFERENCES users(tenant_id,id);
ALTER TABLE audit_events ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE staff_credentials ADD FOREIGN KEY(tenant_id,user_id) REFERENCES users(tenant_id,id);
ALTER TABLE upload_reservations ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE upload_reservations ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE upload_reservations ADD FOREIGN KEY(tenant_id,document_id) REFERENCES documents(tenant_id,id);
ALTER TABLE upload_reservations ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE document_scan_runs ADD FOREIGN KEY(tenant_id,document_version_id) REFERENCES document_versions(tenant_id,id);
ALTER TABLE document_fixtures ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
ALTER TABLE document_fixtures ADD FOREIGN KEY(tenant_id,document_type_id) REFERENCES document_types(tenant_id,id);
ALTER TABLE simulator_receipts ADD FOREIGN KEY(tenant_id,submission_id) REFERENCES outbound_submissions(tenant_id,id);
ALTER TABLE request_keys ADD FOREIGN KEY(tenant_id,application_id) REFERENCES finance_applications(tenant_id,id);
CREATE UNIQUE INDEX one_current_profile ON customer_financial_profiles(tenant_id,customer_id) WHERE is_current;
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

CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON application_submission_snapshots FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON audit_events FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON application_status_history FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON outbound_delivery_attempts FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON simulator_receipts FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON document_scan_runs FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON document_review_fields FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
CREATE TRIGGER immutable_evidence BEFORE UPDATE OR DELETE ON ocr_extracted_fields FOR EACH ROW EXECUTE FUNCTION reject_immutable_change();
ALTER TABLE dealers ENABLE ROW LEVEL SECURITY; ALTER TABLE dealers FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON dealers USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE dealer_branches ENABLE ROW LEVEL SECURITY; ALTER TABLE dealer_branches FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON dealer_branches USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE users ENABLE ROW LEVEL SECURITY; ALTER TABLE users FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON users USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE roles ENABLE ROW LEVEL SECURITY; ALTER TABLE roles FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON roles USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY; ALTER TABLE permissions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON permissions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY; ALTER TABLE role_permissions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON role_permissions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE user_role_assignments ENABLE ROW LEVEL SECURITY; ALTER TABLE user_role_assignments FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON user_role_assignments USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE staff_sessions ENABLE ROW LEVEL SECURITY; ALTER TABLE staff_sessions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON staff_sessions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE dealer_brand_mappings ENABLE ROW LEVEL SECURITY; ALTER TABLE dealer_brand_mappings FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON dealer_brand_mappings USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customers ENABLE ROW LEVEL SECURITY; ALTER TABLE customers FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customers USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY; ALTER TABLE customer_addresses FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customer_addresses USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customer_employment ENABLE ROW LEVEL SECURITY; ALTER TABLE customer_employment FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customer_employment USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customer_financial_profiles ENABLE ROW LEVEL SECURITY; ALTER TABLE customer_financial_profiles FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customer_financial_profiles USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE consent_templates ENABLE ROW LEVEL SECURITY; ALTER TABLE consent_templates FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON consent_templates USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customer_consents ENABLE ROW LEVEL SECURITY; ALTER TABLE customer_consents FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customer_consents USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE customer_verifications ENABLE ROW LEVEL SECURITY; ALTER TABLE customer_verifications FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON customer_verifications USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE otp_challenges ENABLE ROW LEVEL SECURITY; ALTER TABLE otp_challenges FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON otp_challenges USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE vehicle_brands ENABLE ROW LEVEL SECURITY; ALTER TABLE vehicle_brands FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON vehicle_brands USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE vehicle_models ENABLE ROW LEVEL SECURITY; ALTER TABLE vehicle_models FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON vehicle_models USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE vehicle_variants ENABLE ROW LEVEL SECURITY; ALTER TABLE vehicle_variants FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON vehicle_variants USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE vehicle_prices ENABLE ROW LEVEL SECURITY; ALTER TABLE vehicle_prices FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON vehicle_prices USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE banks ENABLE ROW LEVEL SECURITY; ALTER TABLE banks FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON banks USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE dealer_bank_participations ENABLE ROW LEVEL SECURITY; ALTER TABLE dealer_bank_participations FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON dealer_bank_participations USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE bank_offers ENABLE ROW LEVEL SECURITY; ALTER TABLE bank_offers FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON bank_offers USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE bank_offer_scopes ENABLE ROW LEVEL SECURITY; ALTER TABLE bank_offer_scopes FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON bank_offer_scopes USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE eligibility_rule_sets ENABLE ROW LEVEL SECURITY; ALTER TABLE eligibility_rule_sets FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON eligibility_rule_sets USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE eligibility_rules ENABLE ROW LEVEL SECURITY; ALTER TABLE eligibility_rules FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON eligibility_rules USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE eligibility_checks ENABLE ROW LEVEL SECURITY; ALTER TABLE eligibility_checks FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON eligibility_checks USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE eligibility_bank_results ENABLE ROW LEVEL SECURITY; ALTER TABLE eligibility_bank_results FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON eligibility_bank_results USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE eligibility_rule_results ENABLE ROW LEVEL SECURITY; ALTER TABLE eligibility_rule_results FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON eligibility_rule_results USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE finance_applications ENABLE ROW LEVEL SECURITY; ALTER TABLE finance_applications FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON finance_applications USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_vehicle_quotes ENABLE ROW LEVEL SECURITY; ALTER TABLE application_vehicle_quotes FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_vehicle_quotes USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_offer_selections ENABLE ROW LEVEL SECURITY; ALTER TABLE application_offer_selections FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_offer_selections USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_statuses ENABLE ROW LEVEL SECURITY; ALTER TABLE application_statuses FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_statuses USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_status_transitions ENABLE ROW LEVEL SECURITY; ALTER TABLE application_status_transitions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_status_transitions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_status_history ENABLE ROW LEVEL SECURITY; ALTER TABLE application_status_history FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_status_history USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_submission_snapshots ENABLE ROW LEVEL SECURITY; ALTER TABLE application_submission_snapshots FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_submission_snapshots USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_types ENABLE ROW LEVEL SECURITY; ALTER TABLE document_types FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_types USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_checklist_rules ENABLE ROW LEVEL SECURITY; ALTER TABLE document_checklist_rules FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_checklist_rules USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE application_document_requirements ENABLE ROW LEVEL SECURITY; ALTER TABLE application_document_requirements FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON application_document_requirements USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE documents ENABLE ROW LEVEL SECURITY; ALTER TABLE documents FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON documents USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY; ALTER TABLE document_versions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_versions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE ocr_rule_sets ENABLE ROW LEVEL SECURITY; ALTER TABLE ocr_rule_sets FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON ocr_rule_sets USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE ocr_field_definitions ENABLE ROW LEVEL SECURITY; ALTER TABLE ocr_field_definitions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON ocr_field_definitions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE ocr_jobs ENABLE ROW LEVEL SECURITY; ALTER TABLE ocr_jobs FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON ocr_jobs USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE ocr_extracted_fields ENABLE ROW LEVEL SECURITY; ALTER TABLE ocr_extracted_fields FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON ocr_extracted_fields USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_reviews ENABLE ROW LEVEL SECURITY; ALTER TABLE document_reviews FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_reviews USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_review_fields ENABLE ROW LEVEL SECURITY; ALTER TABLE document_review_fields FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_review_fields USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_lead_matches ENABLE ROW LEVEL SECURITY; ALTER TABLE document_lead_matches FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_lead_matches USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE integration_endpoints ENABLE ROW LEVEL SECURITY; ALTER TABLE integration_endpoints FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON integration_endpoints USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE integration_field_mappings ENABLE ROW LEVEL SECURITY; ALTER TABLE integration_field_mappings FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON integration_field_mappings USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE outbound_events ENABLE ROW LEVEL SECURITY; ALTER TABLE outbound_events FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON outbound_events USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE outbound_submissions ENABLE ROW LEVEL SECURITY; ALTER TABLE outbound_submissions FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON outbound_submissions USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE outbound_submission_documents ENABLE ROW LEVEL SECURITY; ALTER TABLE outbound_submission_documents FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON outbound_submission_documents USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE outbound_delivery_attempts ENABLE ROW LEVEL SECURITY; ALTER TABLE outbound_delivery_attempts FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON outbound_delivery_attempts USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE simulation_datasets ENABLE ROW LEVEL SECURITY; ALTER TABLE simulation_datasets FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON simulation_datasets USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE simulation_customer_profiles ENABLE ROW LEVEL SECURITY; ALTER TABLE simulation_customer_profiles FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON simulation_customer_profiles USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE simulation_bank_offers ENABLE ROW LEVEL SECURITY; ALTER TABLE simulation_bank_offers FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON simulation_bank_offers USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE simulation_settings ENABLE ROW LEVEL SECURITY; ALTER TABLE simulation_settings FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON simulation_settings USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY; ALTER TABLE audit_events FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON audit_events USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE staff_credentials ENABLE ROW LEVEL SECURITY; ALTER TABLE staff_credentials FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON staff_credentials USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE upload_reservations ENABLE ROW LEVEL SECURITY; ALTER TABLE upload_reservations FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON upload_reservations USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_scan_runs ENABLE ROW LEVEL SECURITY; ALTER TABLE document_scan_runs FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_scan_runs USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE document_fixtures ENABLE ROW LEVEL SECURITY; ALTER TABLE document_fixtures FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON document_fixtures USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE simulator_receipts ENABLE ROW LEVEL SECURITY; ALTER TABLE simulator_receipts FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON simulator_receipts USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE request_keys ENABLE ROW LEVEL SECURITY; ALTER TABLE request_keys FORCE ROW LEVEL SECURITY; CREATE POLICY tenant_isolation ON request_keys USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
CREATE FUNCTION resolve_login(p_username text) RETURNS TABLE(tenant_id uuid,user_id uuid,password_hash text,status text,locked_until timestamptz) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT c.tenant_id,c.user_id,c.password_hash,u.status,c.locked_until FROM staff_credentials c JOIN users u ON u.tenant_id=c.tenant_id AND u.id=c.user_id WHERE c.username=p_username $$;
CREATE FUNCTION resolve_session(p_hash text) RETURNS TABLE(tenant_id uuid,session_id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT s.tenant_id,s.id FROM staff_sessions s WHERE s.token_hash=p_hash AND s.revoked_at IS NULL AND s.expires_at>now() AND s.last_seen>now()-interval '30 minutes' $$;
CREATE FUNCTION demo_tenants() RETURNS TABLE(id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public,pg_temp AS $$ SELECT id FROM tenants WHERE environment='DEMO' AND status='ACTIVE' $$;
REVOKE ALL ON FUNCTION resolve_login(text),resolve_session(text),demo_tenants() FROM PUBLIC;
