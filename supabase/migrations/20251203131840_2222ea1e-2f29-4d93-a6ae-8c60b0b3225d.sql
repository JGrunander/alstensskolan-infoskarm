-- Drop and recreate the SELECT policy as PERMISSIVE
DROP POLICY IF EXISTS "Anyone can view meals" ON public.meals;

CREATE POLICY "Anyone can view meals" 
ON public.meals 
FOR SELECT 
TO public
USING (true);