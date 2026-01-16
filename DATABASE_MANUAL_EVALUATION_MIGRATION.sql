-- Migration script to add manual evaluation fields to quiz_attempts table
-- Run this script on your MySQL database

-- Add columns if they don't exist
ALTER TABLE quiz_attempts 
ADD COLUMN IF NOT EXISTS has_manual_questions BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS manual_evaluation_status VARCHAR(50) DEFAULT 'NOT_REQUIRED',
ADD COLUMN IF NOT EXISTS manual_score INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS auto_graded_score INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS final_score INT DEFAULT 0;

-- Update existing records to have default values
UPDATE quiz_attempts 
SET has_manual_questions = FALSE,
    manual_evaluation_status = 'NOT_REQUIRED',
    manual_score = 0,
    auto_graded_score = score,
    final_score = score
WHERE has_manual_questions IS NULL;

-- Verify the changes
SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'quiz_attempts'
AND TABLE_SCHEMA = DATABASE()
ORDER BY ORDINAL_POSITION;
