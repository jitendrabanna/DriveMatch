-- Add an optional exact scenario binding without rewriting existing fixtures/results.
ALTER TABLE simulation_bank_offers ADD COLUMN scenario_profile_id uuid;
ALTER TABLE simulation_bank_offers ADD CONSTRAINT simulation_offer_scenario_tenant
  FOREIGN KEY(tenant_id,scenario_profile_id) REFERENCES simulation_customer_profiles(tenant_id,id);
