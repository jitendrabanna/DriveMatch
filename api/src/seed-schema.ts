// Column allowlist for the reviewed Phase 1 relational seed. No SQL or executable rules in input.
import { z } from 'zod';
const text=z.string().min(1).max(1000);
const reference=z.string().regex(/^@id:[A-Za-z0-9_.\-]{1,100}$/);
const amount=z.string().regex(/^(0|[1-9][0-9]{0,9})\.[0-9]{2}$/);
const dateOffset=z.strictObject({daysFromInstallation:z.number().int().min(-366).max(366)});
export const seedTables={
  permissions: z.strictObject({
    code: text,
    module: text,
    action: text
  }),
  role_permissions: z.strictObject({
    role_id: reference,
    permission_id: reference
  }),
  simulation_datasets: z.strictObject({
    code: text,
    name: text,
    version: z.literal(1),
    description: text
  }),
  simulation_settings: z.strictObject({
    branch_id: reference,
    dataset_id: reference,
    otp_enabled: z.boolean(),
    identity_enabled: z.boolean(),
    eligibility_enabled: z.boolean(),
    offer_enabled: z.boolean(),
    outbound_mode: z.literal('LOCAL_SIMULATOR'),
    version: z.literal(1)
  }),
  simulation_customer_profiles: z.strictObject({
    dataset_id: reference,
    scenario_code: text,
    synthetic_key: z.string().regex(/^DEMO-ID-[0-9]{3}$/),
    full_name: z.string().min(5).max(80).endsWith(' Demo'),
    date_of_birth: z.iso.date(),
    mobile_alias: z.string().regex(/^DEMO-MOB-[0-9]{3}$/),
    employment_type: text,
    net_income: amount.nullable(),
    other_income: amount.nullable(),
    total_existing_emi: amount.nullable(),
    other_obligations: amount.nullable(),
    score: z.number().int().min(300).max(900).nullable(),
    expected_verification: z.enum(['SUCCESS','FAIL']),
    expected_eligibility: z.enum(['MATCH','INELIGIBLE']),
    reason: text,
    version: z.literal(1)
  }),
  consent_templates: z.strictObject({
    purpose: text,
    notice_version: text,
    language: text,
    notice_text: text,
    valid_from: dateOffset,
    valid_to: dateOffset
  }),
  vehicle_brands: z.strictObject({
    code: text,
    name: text
  }),
  dealer_brand_mappings: z.strictObject({
    branch_id: reference,
    brand_id: reference
  }),
  vehicle_models: z.strictObject({
    brand_id: reference,
    code: text,
    name: text,
    category: text
  }),
  vehicle_variants: z.strictObject({
    model_id: reference,
    code: text,
    name: text,
    fuel: text,
    transmission: text,
    seats: z.number().int().min(0).max(10000),
    model_year: z.number().int().min(0).max(10000)
  }),
  vehicle_prices: z.strictObject({
    branch_id: reference,
    variant_id: reference,
    version: z.literal(1),
    colour: text,
    ex_showroom: amount,
    registration: amount,
    insurance: amount,
    accessories: amount,
    other_charges: amount,
    discount: amount,
    valid_from: dateOffset,
    valid_to: dateOffset,
    source: text
  }),
  banks: z.strictObject({
    code: text,
    name: text
  }),
  dealer_bank_participations: z.strictObject({
    branch_id: reference,
    bank_id: reference,
    partner_code: text,
    valid_from: dateOffset,
    valid_to: dateOffset
  }),
  bank_offers: z.strictObject({
    bank_id: reference,
    code: text,
    name: text,
    version: z.literal(1),
    source: text,
    rate_type: z.literal('FIXED_NOMINAL_ANNUAL'),
    repayment_method: z.literal('MONTHLY_REDUCING_BALANCE'),
    annual_rate: amount,
    min_loan: amount,
    max_loan: amount,
    min_tenure: z.number().int().min(0).max(10000),
    max_tenure: z.number().int().min(0).max(10000),
    max_ltv: amount,
    fee_type: z.literal('UPFRONT_FIXED'),
    fee_value: amount.nullable(),
    tax_rate: amount,
    terms_key: text,
    valid_from: dateOffset,
    valid_to: dateOffset
  }),
  bank_offer_scopes: z.strictObject({
    offer_id: reference,
    participation_id: reference,
    employment_type: text,
    available: z.boolean()
  }),
  simulation_bank_offers: z.strictObject({
    dataset_id: reference,
    offer_scope_id: reference,
    available: z.boolean(),
    delay_ms: z.number().int().min(0).max(10000),
    reason_override: text.nullable(),
    version: z.literal(1)
  }),
  eligibility_rule_sets: z.strictObject({
    bank_id: reference,
    code: text,
    name: text,
    version: z.literal(1),
    policy: z.literal('DEMO'),
    valid_from: dateOffset,
    valid_to: dateOffset,
    publication_status: text
  }),
  eligibility_rules: z.strictObject({
    rule_set_id: reference,
    code: text,
    input_attribute: text,
    operator: text,
    expected_value: text,
    reason: text,
    severity: text,
    sort_order: z.number().int().min(0).max(10000)
  }),
  document_types: z.strictObject({
    code: text,
    name: text,
    description: text,
    allowed_types: z.array(z.enum(['application/pdf','image/jpeg','image/png'])).min(1).max(3),
    max_megabytes: z.number().int().min(0).max(10000),
    review_required: z.boolean(),
    recipient: text
  }),
  document_checklist_rules: z.strictObject({
    document_type_id: reference,
    purpose: text,
    version: z.literal(1),
    mandatory: z.boolean(),
    min_count: z.number().int().min(0).max(10000)
  }),
  ocr_rule_sets: z.strictObject({
    document_type_id: reference,
    version: z.literal(1),
    template_code: text,
    extraction_rules: z.literal('{"mode":"SHA256_FIXTURE"}'),
    matching_rules: z.literal('{"critical":["reference","customer","amount"]}')
  }),
  ocr_field_definitions: z.strictObject({
    rule_set_id: reference,
    code: text,
    name: text,
    data_type: text,
    required: z.boolean(),
    sensitive: z.boolean(),
    sort_order: z.number().int().min(0).max(10000)
  }),
  integration_endpoints: z.strictObject({
    code: text,
    config_version: z.number().int().min(0).max(10000),
    target: text,
    branch_id: reference,
    operation: text,
    url: z.enum(['simulator://crm','simulator://bank']),
    http_method: z.literal('LOCAL'),
    auth_type: z.literal('NONE_LOCAL_ONLY'),
    timeout_ms: z.number().int().min(0).max(10000),
    max_retry: z.number().int().min(0).max(10000),
    retry_policy: z.literal('{"delaysSeconds":[5,30],"jitterMaxMs":500}'),
    environment: z.literal('DEMO')
  }),
  integration_field_mappings: z.strictObject({
    endpoint_id: reference,
    source_path: text,
    destination_path: text,
    data_type: text,
    transform_code: z.literal('ALLOWLIST_COPY'),
    required: z.boolean(),
    sort_order: z.number().int().min(0).max(10000)
  }),
  application_statuses: z.strictObject({
    code: text,
    name: text,
    sort_order: z.number().int().min(0).max(10000),
    terminal: z.boolean()
  }),
  simulation_scenario_behaviors: z.strictObject({
    profile_id: reference,
    version: z.literal(1),
    missing_fee_bank_id: reference.nullable(),
    failed_target: z.enum(['CRM','BANK']).nullable(),
    failure_attempts: z.number().int().min(0).max(2),
    accepted_timeout_target: z.enum(['CRM','BANK']).nullable()
  })
};

