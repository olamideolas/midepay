BEGIN;
-- Existing PIN code assigns TIMEZONE('utc', NOW()) to a timestamptz variable.
-- Pin the function's zone so a caller's session zone cannot shift that instant.
-- Function-local settings restore the caller's zone on return; ACLs are unchanged.
ALTER FUNCTION public._verify_pin_and_audit(uuid,text,text,boolean) SET timezone='UTC';
COMMIT;
