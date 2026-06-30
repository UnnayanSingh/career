-- Fix: permission denied for table user_profiles (error code 42501)
-- Explicitly grant table-level privileges to authenticated and anon roles
-- These are required in addition to RLS policies

-- Schema usage
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- user_profiles
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_profiles TO authenticated;
GRANT SELECT ON public.user_profiles TO anon;

-- resumes
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resumes TO authenticated;
GRANT SELECT ON public.resumes TO anon;

-- job_applications
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_applications TO authenticated;
GRANT SELECT ON public.job_applications TO anon;

-- career_analyses
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_analyses TO authenticated;
GRANT SELECT ON public.career_analyses TO anon;

-- roadmaps
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmaps TO authenticated;
GRANT SELECT ON public.roadmaps TO anon;

-- activities
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO authenticated;
GRANT SELECT ON public.activities TO anon;

-- Also ensure the trigger function has proper permissions
ALTER FUNCTION public.handle_new_user() SECURITY DEFINER;
ALTER FUNCTION public.update_updated_at_column() SECURITY DEFINER;
