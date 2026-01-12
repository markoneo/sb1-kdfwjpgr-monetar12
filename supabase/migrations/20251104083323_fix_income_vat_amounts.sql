/*
  # Fix Income VAT Amounts

  1. Problem
    - The vat_amount field for older income records contains the net amount (amount excluding VAT)
    - It should contain only the VAT portion
    
  2. Solution
    - For records where vat_amount appears to be the net amount (vat_amount > amount * 0.5)
    - Calculate actual VAT as: amount - vat_amount
    - Update those records with the correct VAT amount
    
  3. Logic
    - If vat_amount is more than 50% of amount, it's likely the net amount
    - The actual VAT = amount - stored_vat_amount
    
  Note: This only affects records where vat_amount > amount * 0.5
*/

-- Update income records where vat_amount appears to be the net amount
UPDATE income
SET vat_amount = amount - vat_amount
WHERE vat_amount > amount * 0.5;
