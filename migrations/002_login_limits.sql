-- Additional credential protection; no previously applied migration is replaced.
CREATE FUNCTION record_login_attempt(p_username text,p_success boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 UPDATE staff_credentials SET failed_attempts=CASE WHEN p_success THEN 0 ELSE failed_attempts+1 END,
 locked_until=CASE WHEN p_success THEN NULL WHEN failed_attempts+1>=5 THEN now()+interval '5 minutes' ELSE locked_until END
 WHERE username=p_username;
END $$;
REVOKE ALL ON FUNCTION record_login_attempt(text,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION record_login_attempt(text,boolean) TO drivematch_runtime;
