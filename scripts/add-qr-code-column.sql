-- Add qr_code_data column to students table
ALTER TABLE students
ADD COLUMN qr_code_data TEXT UNIQUE;

-- Optional: Update existing students with their email as qr_code_data
-- This ensures existing students also have a QR code identifier
UPDATE students
SET qr_code_data = email
WHERE qr_code_data IS NULL;
