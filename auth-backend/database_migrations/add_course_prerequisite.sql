-- Add prerequisite_id column to courses table
-- This allows courses to have prerequisite courses that must be completed first

ALTER TABLE courses ADD COLUMN prerequisite_id BIGINT;

-- Add foreign key constraint to ensure prerequisite_id references a valid course
ALTER TABLE courses ADD CONSTRAINT fk_course_prerequisite 
    FOREIGN KEY (prerequisite_id) REFERENCES courses(id) ON DELETE SET NULL;

-- Add comment to document the purpose
COMMENT ON COLUMN courses.prerequisite_id IS 'Course ID that must be completed before this course (optional)';
