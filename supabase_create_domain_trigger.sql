-- ============================================
-- DATABASE TRIGGER TO PREVENT UNAUTHORIZED USERS
-- ============================================
-- This trigger automatically deletes users with non-@newtral.io email domains
-- Run this in Supabase SQL Editor

-- Step 1: Create the validation function
CREATE OR REPLACE FUNCTION validate_user_email_domain()
RETURNS TRIGGER AS $$
DECLARE
  email_domain TEXT;
BEGIN
  -- Extract domain from email
  email_domain := split_part(NEW.email, '@', 2);
  
  -- Check if domain is exactly 'newtral.io'
  IF LOWER(email_domain) != 'newtral.io' THEN
    -- Log the rejection
    RAISE NOTICE 'Rejected unauthorized email domain: %', NEW.email;
    
    -- Delete the user immediately
    DELETE FROM auth.users WHERE id = NEW.id;
    
    -- Raise an exception to prevent the insert
    RAISE EXCEPTION 'Access restricted. Only @newtral.io email addresses are allowed. Email: %', NEW.email;
  END IF;
  
  -- Log the approval
  RAISE NOTICE 'Approved email domain: %', NEW.email;
  
  -- Allow the insert
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Drop existing trigger if it exists
DROP TRIGGER IF EXISTS validate_email_domain_trigger ON auth.users;

-- Step 3: Create the trigger
CREATE TRIGGER validate_email_domain_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION validate_user_email_domain();

-- Step 4: Verify the trigger was created
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'validate_email_domain_trigger';

-- ============================================
-- TESTING
-- ============================================
-- After creating the trigger, test by:
-- 1. Trying to sign in with a non-@newtral.io email
--    - Should see error and account should NOT be created
-- 2. Trying to sign in with a @newtral.io email
--    - Should work normally and account should be created
-- ============================================
