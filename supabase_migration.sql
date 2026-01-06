-- Migration: Add difficulty_level to companions table
-- Run this SQL in your Supabase SQL Editor

-- Add difficulty_level column to companions table
ALTER TABLE companions 
ADD COLUMN difficulty_level VARCHAR(20) DEFAULT 'basic' CHECK (difficulty_level IN ('basic', 'intermediate', 'advanced'));

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_companions_difficulty ON companions(difficulty_level);

-- Update any existing companions to have 'basic' difficulty level (if not already set)
UPDATE companions 
SET difficulty_level = 'basic' 
WHERE difficulty_level IS NULL;
