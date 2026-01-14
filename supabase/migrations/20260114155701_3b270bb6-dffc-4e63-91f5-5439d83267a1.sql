-- Add vegetarian meal column to meals table
ALTER TABLE public.meals 
ADD COLUMN vegetarian_name TEXT;