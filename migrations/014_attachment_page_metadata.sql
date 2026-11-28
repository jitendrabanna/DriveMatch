-- Page count is bounded rendering metadata, populated once by the safety worker.
-- The original object/hash/filename and any previously measured page count stay immutable.
CREATE OR REPLACE FUNCTION protect_original_version() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF TG_OP='DELETE' OR (to_jsonb(NEW)-'scan_status'-'preview_key'-'page_count'-'updated_at'-'updated_by'-'row_version')
 IS DISTINCT FROM (to_jsonb(OLD)-'scan_status'-'preview_key'-'page_count'-'updated_at'-'updated_by'-'row_version')
 OR (OLD.page_count IS NOT NULL AND NEW.page_count IS DISTINCT FROM OLD.page_count) THEN
  RAISE EXCEPTION 'Original file identity is immutable; upload a replacement version';
 END IF;
 RETURN NEW;
END $$;
