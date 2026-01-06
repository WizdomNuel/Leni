-- Migration: Add notes and assessments tables
-- Run this SQL in your Supabase SQL Editor AFTER running the difficulty_level migration

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    companion_id UUID REFERENCES companions(id) ON DELETE CASCADE,
    session_id VARCHAR(255),
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_companion ON notes(companion_id);
CREATE INDEX IF NOT EXISTS idx_notes_session ON notes(session_id);

-- Create assessments table
CREATE TABLE IF NOT EXISTS assessments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    companion_id UUID REFERENCES companions(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    questions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_companion ON assessments(companion_id);

-- Create assessment_results table
CREATE TABLE IF NOT EXISTS assessment_results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    companion_id UUID REFERENCES companions(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    answers JSONB NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessment_results_user ON assessment_results(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_companion ON assessment_results(companion_id);

-- Insert sample assessments for existing companions (optional)
-- You can customize these questions based on your subjects
INSERT INTO assessments (companion_id, title, questions)
SELECT 
    id,
    'Quick Knowledge Check',
    '[
        {
            "id": 1,
            "question": "What was the main topic covered in this session?",
            "type": "multiple_choice",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": 0
        },
        {
            "id": 2,
            "question": "Did you understand the key concepts?",
            "type": "true_false",
            "correctAnswer": true
        },
        {
            "id": 3,
            "question": "What is one thing you learned today?",
            "type": "short_answer"
        }
    ]'::jsonb
FROM companions
WHERE NOT EXISTS (
    SELECT 1 FROM assessments WHERE assessments.companion_id = companions.id
);
