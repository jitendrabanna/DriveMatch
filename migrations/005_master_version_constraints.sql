-- Complete master-version identities without editing previously applied migrations.
CREATE UNIQUE INDEX rule_set_version ON eligibility_rule_sets(tenant_id,bank_id,code,version);
CREATE UNIQUE INDEX checklist_rule_version ON document_checklist_rules(tenant_id,document_type_id,bank_id,purpose,version) NULLS NOT DISTINCT;
CREATE UNIQUE INDEX ocr_rules_version ON ocr_rule_sets(tenant_id,document_type_id,version);
CREATE UNIQUE INDEX endpoint_config_version ON integration_endpoints(tenant_id,code,config_version);
CREATE UNIQUE INDEX consent_notice_version ON consent_templates(tenant_id,purpose,notice_version,language);

-- Enable/disable is an operating switch. Content changes require a new master/version.
CREATE FUNCTION protect_simulation_master() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE switch_column text;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Simulation master history cannot be deleted'; END IF;
 switch_column := CASE WHEN TG_TABLE_NAME='simulation_datasets' THEN 'enabled' ELSE 'active' END;
 IF (to_jsonb(NEW)-switch_column-'updated_at'-'updated_by'-'row_version') IS DISTINCT FROM
    (to_jsonb(OLD)-switch_column-'updated_at'-'updated_by'-'row_version') THEN
   RAISE EXCEPTION 'Publish a new simulation master version; existing content is immutable';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER immutable_master_content BEFORE UPDATE OR DELETE ON simulation_datasets FOR EACH ROW EXECUTE FUNCTION protect_simulation_master();
CREATE TRIGGER immutable_master_content BEFORE UPDATE OR DELETE ON simulation_settings FOR EACH ROW EXECUTE FUNCTION protect_simulation_master();
