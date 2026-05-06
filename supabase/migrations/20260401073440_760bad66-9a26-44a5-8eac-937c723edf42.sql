
-- Swap meals for April 1 and April 2, 2026
UPDATE meals SET 
  meal_name = 'Broccolisoppa med  ostskiva och bröd',
  description = 'Vegetariskt, Glutenfritt, KRAV, Lagad från grunden, Ekologisk, Laktosfritt'
WHERE date = '2026-04-01';

UPDATE meals SET 
  meal_name = 'Ugnsbakad vårrulle med sweet  chilisås, Ugnsbakad fisk med skarpsås och potatis',
  description = 'Vegetariskt, Svenskproducerat, KRAV, Klimatsmart, Ekologisk, Gluten, Laktosfritt, Fisk, MSC'
WHERE date = '2026-04-02';
