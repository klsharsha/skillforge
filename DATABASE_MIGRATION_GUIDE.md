# Database Schema Changes - Quiz Enhancement Features

## Overview
This document outlines all the SQL table modifications required for implementing the new quiz features.

---

## ⚠️ IMPORTANT: Database Migration Required

**BREAKING CHANGES**: The following modifications will require re-creating or altering existing tables and data.

---

## 1. QUIZ QUESTIONS - Add Manual Answer Type

### Current Table: `quiz_questions`
```sql
-- EXISTING STRUCTURE (Reference)
CREATE TABLE quiz_questions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    quiz_id BIGINT,
    question_text VARCHAR(1000) NOT NULL,
    question_type VARCHAR(50) NOT NULL DEFAULT 'MULTIPLE_CHOICE',
    correct_answer VARCHAR(500) NOT NULL,
    explanation VARCHAR(1000),
    points INT DEFAULT 1,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
```

### 🔄 MODIFICATION REQUIRED:
```sql
-- Add new column for question type differentiation
ALTER TABLE quiz_questions 
ADD COLUMN requires_manual_evaluation BOOLEAN DEFAULT FALSE;

-- Update existing data (all existing questions are auto-graded)
UPDATE quiz_questions SET requires_manual_evaluation = FALSE;
```

### New Question Types:
- **MULTIPLE_CHOICE** (Auto-graded) - existing
- **TRUE_FALSE** (Auto-graded) - existing  
- **SHORT_ANSWER** (Auto-graded) - existing
- **MANUAL_TEXT** (Manual evaluation) - **NEW**

---

## 2. MANUAL ANSWERS - New Table for Student Responses

### ✨ NEW TABLE: `manual_answers`
```sql
CREATE TABLE manual_answers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    student_answer TEXT NOT NULL,
    points_awarded INT DEFAULT 0,
    max_points INT NOT NULL,
    evaluation_status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, EVALUATED
    instructor_feedback TEXT,
    evaluated_by VARCHAR(255),  -- Instructor email
    evaluated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE,
    
    INDEX idx_attempt_id (attempt_id),
    INDEX idx_question_id (question_id),
    INDEX idx_evaluation_status (evaluation_status)
);
```

---

## 3. QUIZ ATTEMPTS - Track Evaluation Status

### Current Table: `quiz_attempts`
```sql
-- EXISTING STRUCTURE (Reference)
CREATE TABLE quiz_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_email VARCHAR(255) NOT NULL,
    quiz_id BIGINT,
    score INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    total_questions INT DEFAULT 0,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    time_taken_minutes INT,
    is_passed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id)
);
```

### 🔄 MODIFICATION REQUIRED:
```sql
-- Add columns to track manual evaluation
ALTER TABLE quiz_attempts 
ADD COLUMN has_manual_questions BOOLEAN DEFAULT FALSE,
ADD COLUMN manual_evaluation_status VARCHAR(50) DEFAULT 'NOT_REQUIRED',  -- NOT_REQUIRED, PENDING, COMPLETED
ADD COLUMN manual_score INT DEFAULT 0,
ADD COLUMN auto_graded_score INT DEFAULT 0,
ADD COLUMN final_score INT DEFAULT 0;

-- Update existing data
UPDATE quiz_attempts 
SET has_manual_questions = FALSE,
    manual_evaluation_status = 'NOT_REQUIRED',
    manual_score = 0,
    auto_graded_score = score,
    final_score = score;
```

### Evaluation Status Values:
- **NOT_REQUIRED**: Quiz has no manual questions
- **PENDING**: Waiting for instructor evaluation
- **COMPLETED**: All manual questions evaluated

---

## 4. COURSE COMPLETION - New Table

### ✨ NEW TABLE: `course_completions`
```sql
CREATE TABLE course_completions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_email VARCHAR(255) NOT NULL,
    course_id BIGINT NOT NULL,
    completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completion_percentage INT DEFAULT 100,
    average_score INT DEFAULT 0,
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_student_course (student_email, course_id),
    INDEX idx_student_email (student_email),
    INDEX idx_course_id (course_id)
);
```

---

## 5. COURSE RECOMMENDATIONS - New Table

### ✨ NEW TABLE: `course_recommendations`
```sql
CREATE TABLE course_recommendations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    source_course_id BIGINT NOT NULL,
    recommended_course_id BIGINT NOT NULL,
    difficulty_level VARCHAR(50),  -- BEGINNER, INTERMEDIATE, ADVANCED
    recommendation_reason VARCHAR(500),
    order_priority INT DEFAULT 0,
    
    FOREIGN KEY (source_course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (recommended_course_id) REFERENCES courses(id) ON DELETE CASCADE,
    
    INDEX idx_source_course (source_course_id),
    INDEX idx_difficulty (difficulty_level)
);
```

---

## 6. COURSES Table - Update Difficulty Levels

### Current Table: `courses`
The `difficulty_level` column already exists but may need standardization.

### 🔄 VERIFICATION REQUIRED:
```sql
-- Ensure all courses have standardized difficulty levels
UPDATE courses 
SET difficulty_level = UPPER(difficulty_level) 
WHERE difficulty_level IS NOT NULL;

-- Set default for NULL values
UPDATE courses 
SET difficulty_level = 'BEGINNER' 
WHERE difficulty_level IS NULL;

-- Verify values are standardized (BEGINNER, INTERMEDIATE, ADVANCED)
SELECT DISTINCT difficulty_level FROM courses;
```

---

## 7. QUIZZES Table - Standardize Difficulty Levels

### Current Table: `quizzes`
The `difficulty_level` column already exists.

### 🔄 MODIFICATION REQUIRED:
```sql
-- Standardize difficulty levels to uppercase
UPDATE quizzes 
SET difficulty_level = UPPER(difficulty_level) 
WHERE difficulty_level IS NOT NULL;

-- Set default for NULL values  
UPDATE quizzes 
SET difficulty_level = 'MEDIUM' 
WHERE difficulty_level IS NULL;

-- Verify values (should be EASY, MEDIUM, HARD)
SELECT DISTINCT difficulty_level FROM quizzes;
```

---

## Complete Migration Script

### 📋 Run this script to apply all changes:

```sql
-- ============================================
-- QUIZ ENHANCEMENT FEATURES - MIGRATION SCRIPT
-- ============================================

START TRANSACTION;

-- 1. Modify quiz_questions table
ALTER TABLE quiz_questions 
ADD COLUMN IF NOT EXISTS requires_manual_evaluation BOOLEAN DEFAULT FALSE;

UPDATE quiz_questions SET requires_manual_evaluation = FALSE 
WHERE requires_manual_evaluation IS NULL;

-- 2. Create manual_answers table
CREATE TABLE IF NOT EXISTS manual_answers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    student_answer TEXT NOT NULL,
    points_awarded INT DEFAULT 0,
    max_points INT NOT NULL,
    evaluation_status VARCHAR(50) DEFAULT 'PENDING',
    instructor_feedback TEXT,
    evaluated_by VARCHAR(255),
    evaluated_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE,
    
    INDEX idx_attempt_id (attempt_id),
    INDEX idx_question_id (question_id),
    INDEX idx_evaluation_status (evaluation_status)
);

-- 3. Modify quiz_attempts table
ALTER TABLE quiz_attempts 
ADD COLUMN IF NOT EXISTS has_manual_questions BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS manual_evaluation_status VARCHAR(50) DEFAULT 'NOT_REQUIRED',
ADD COLUMN IF NOT EXISTS manual_score INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS auto_graded_score INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS final_score INT DEFAULT 0;

UPDATE quiz_attempts 
SET has_manual_questions = FALSE,
    manual_evaluation_status = 'NOT_REQUIRED',
    manual_score = 0,
    auto_graded_score = COALESCE(score, 0),
    final_score = COALESCE(score, 0)
WHERE has_manual_questions IS NULL;

-- 4. Create course_completions table
CREATE TABLE IF NOT EXISTS course_completions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    student_email VARCHAR(255) NOT NULL,
    course_id BIGINT NOT NULL,
    completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completion_percentage INT DEFAULT 100,
    average_score INT DEFAULT 0,
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    
    UNIQUE KEY unique_student_course (student_email, course_id),
    INDEX idx_student_email (student_email),
    INDEX idx_course_id (course_id)
);

-- 5. Create course_recommendations table
CREATE TABLE IF NOT EXISTS course_recommendations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    source_course_id BIGINT NOT NULL,
    recommended_course_id BIGINT NOT NULL,
    difficulty_level VARCHAR(50),
    recommendation_reason VARCHAR(500),
    order_priority INT DEFAULT 0,
    
    FOREIGN KEY (source_course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (recommended_course_id) REFERENCES courses(id) ON DELETE CASCADE,
    
    INDEX idx_source_course (source_course_id),
    INDEX idx_difficulty (difficulty_level)
);

-- 6. Standardize course difficulty levels
UPDATE courses 
SET difficulty_level = UPPER(TRIM(difficulty_level)) 
WHERE difficulty_level IS NOT NULL AND difficulty_level != '';

UPDATE courses 
SET difficulty_level = 'BEGINNER' 
WHERE difficulty_level IS NULL OR difficulty_level = '';

-- 7. Standardize quiz difficulty levels
UPDATE quizzes 
SET difficulty_level = UPPER(TRIM(difficulty_level)) 
WHERE difficulty_level IS NOT NULL AND difficulty_level != '';

UPDATE quizzes 
SET difficulty_level = 'MEDIUM' 
WHERE difficulty_level IS NULL OR difficulty_level = '';

COMMIT;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check quiz_questions
SELECT COUNT(*) as total_questions, 
       SUM(CASE WHEN requires_manual_evaluation THEN 1 ELSE 0 END) as manual_questions
FROM quiz_questions;

-- Check quiz_attempts columns
SELECT COUNT(*) as total_attempts,
       SUM(CASE WHEN has_manual_questions THEN 1 ELSE 0 END) as with_manual_questions
FROM quiz_attempts;

-- Check difficulty levels
SELECT 'Courses' as table_name, difficulty_level, COUNT(*) as count
FROM courses
GROUP BY difficulty_level
UNION ALL
SELECT 'Quizzes' as table_name, difficulty_level, COUNT(*) as count
FROM quizzes
GROUP BY difficulty_level;

-- Check new tables
SELECT COUNT(*) FROM manual_answers;
SELECT COUNT(*) FROM course_completions;
SELECT COUNT(*) FROM course_recommendations;
```

---

## Summary of Changes

### New Tables Created (3):
1. ✅ `manual_answers` - Store manual text answers and evaluations
2. ✅ `course_completions` - Track student course completions
3. ✅ `course_recommendations` - Store course recommendations

### Modified Tables (3):
1. ✅ `quiz_questions` - Added `requires_manual_evaluation` column
2. ✅ `quiz_attempts` - Added 5 columns for manual evaluation tracking
3. ✅ `courses` - Standardized `difficulty_level` values
4. ✅ `quizzes` - Standardized `difficulty_level` values

### Data Impact:
- **Existing quiz questions**: All marked as auto-graded (requires_manual_evaluation = FALSE)
- **Existing quiz attempts**: All marked as not requiring manual evaluation
- **Existing courses/quizzes**: Difficulty levels standardized to uppercase

---

## Rollback Script (If Needed)

```sql
-- ⚠️ WARNING: This will remove all new features!

START TRANSACTION;

-- Drop new tables
DROP TABLE IF EXISTS course_recommendations;
DROP TABLE IF EXISTS course_completions;
DROP TABLE IF EXISTS manual_answers;

-- Remove new columns from quiz_attempts
ALTER TABLE quiz_attempts 
DROP COLUMN IF EXISTS final_score,
DROP COLUMN IF EXISTS auto_graded_score,
DROP COLUMN IF EXISTS manual_score,
DROP COLUMN IF EXISTS manual_evaluation_status,
DROP COLUMN IF EXISTS has_manual_questions;

-- Remove new column from quiz_questions
ALTER TABLE quiz_questions 
DROP COLUMN IF EXISTS requires_manual_evaluation;

COMMIT;
```

---

## Post-Migration Steps

1. ✅ Run the migration script on your database
2. ✅ Verify all tables created successfully
3. ✅ Check data integrity with verification queries
4. ✅ Update application.properties if needed
5. ✅ Restart the backend server
6. ✅ Test all new features

---

**Created**: January 16, 2026  
**Status**: Ready for Implementation  
**Impact**: Medium - Requires database migration
