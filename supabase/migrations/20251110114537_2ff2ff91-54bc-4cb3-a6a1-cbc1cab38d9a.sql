-- Create meals table for the school menu
CREATE TABLE public.meals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  meal_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;

-- Public can view all meals
CREATE POLICY "Anyone can view meals" 
ON public.meals 
FOR SELECT 
USING (true);

-- Only authenticated users can insert meals
CREATE POLICY "Authenticated users can insert meals" 
ON public.meals 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Only authenticated users can update meals
CREATE POLICY "Authenticated users can update meals" 
ON public.meals 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

-- Only authenticated users can delete meals
CREATE POLICY "Authenticated users can delete meals" 
ON public.meals 
FOR DELETE 
USING (auth.uid() IS NOT NULL);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_meals_updated_at
BEFORE UPDATE ON public.meals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index on date for faster queries
CREATE INDEX idx_meals_date ON public.meals(date);