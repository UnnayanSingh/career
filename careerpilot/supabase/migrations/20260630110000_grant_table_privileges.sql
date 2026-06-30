-- Fix: Grant required privileges to authenticated and anon roles
-- Error: permission denied for table user_profiles (code 42501)
-- Hint from Supabase: GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated

-- Grant full DML privileges on all app tables to authenticated role
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resumes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_analyses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmaps TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO authenticated;

-- Grant SELECT to anon role (needed for PostgREST schema introspection)
GRANT SELECT ON public.user_profiles TO anon;
GRANT SELECT ON public.resumes TO anon;
GRANT SELECT ON public.job_applications TO anon;
GRANT SELECT ON public.career_analyses TO anon;
GRANT SELECT ON public.roadmaps TO anon;
GRANT SELECT ON public.activities TO anon;

-- Grant usage on the public schema itself
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;
