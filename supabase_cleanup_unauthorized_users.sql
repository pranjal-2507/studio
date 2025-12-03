-- ============================================
-- DELETE EXISTING UNAUTHORIZED USERS
-- ============================================
-- This script deletes all users whose email domain is not exactly 'newtral.io'
-- Run this in Supabase SQL Editor

-- Step 1: Preview users that will be deleted
SELECT 
  email,
  created_at,
  split_part(email, '@', 2) as domain
FROM auth.users
WHERE LOWER(split_part(email, '@', 2)) != 'newtral.io'
ORDER BY created_at DESC;

-- Step 2: Delete unauthorized users
DELETE FROM auth.users
WHERE LOWER(split_part(email, '@', 2)) != 'newtral.io';

-- Step 3: Verify deletion - should only show @newtral.io emails
SELECT 
  email,
  created_at,
  split_part(email, '@', 2) as domain
FROM auth.users
ORDER BY created_at DESC;
