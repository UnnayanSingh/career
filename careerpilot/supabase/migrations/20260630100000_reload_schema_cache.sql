-- Force PostgREST to reload its schema cache
-- This fixes "Could not find the table 'public.user_profiles' in the schema cache" errors

NOTIFY pgrst, 'reload schema';
