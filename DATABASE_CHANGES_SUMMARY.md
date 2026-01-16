# ⚠️ DATABASE CHANGES SUMMARY

## IMPORTANT: You MUST Run the Migration Script

This document summarizes all database table modifications required for the new quiz features.

---

## 🔴 CRITICAL: Breaking Changes

The following changes require **running the migration script** before the application will work properly.

---

## Tables That Will Be Modified

### 1. `quiz_questions` table
**Action**: ALTER TABLE (Add column)

**New Column**:
- `requires_manual_evaluation` BOOLEAN DEFAULT FALSE

**Impact**: 
- ✅ Existing data preserved
- ✅ No data loss
- All existing questions will be marked as auto-graded

---

### 2. `quiz_attempts` table  
**Action**: ALTER TABLE (Add 5 columns)

**New Columns**:
- `has_manual_questions` BOOLEAN DEFAULT FALSE
- `manual_evaluation_status` VARCHAR(50) DEFAULT 'NOT_REQUIRED'
- `manual_score` INT DEFAULT 0
- `auto_graded_score` INT DEFAULT 0
- `final_score` INT DEFAULT 0

**Impact**:
- ✅ Existing data preserved
- ✅ No data loss  
- Existing attempts will have evaluation status set to 'NOT_REQUIRED'
- Existing scores will be copied to `auto_graded_score` and `final_score`

---

### 3. `courses` table
**Action**: UPDATE (Standardize data)

**Changes**:
- Uppercase all `difficulty_level` values
- Set NULL values to 'BEGINNER'

**Impact**:
- ✅ No structure changes
- ⚠️ Data values will be modified to uppercase
- Before: "beginner", "Intermediate", "advanced"
- After: "BEGINNER", "INTERMEDIATE", "ADVANCED"

---

### 4. `quizzes` table
**Action**: UPDATE (Standardize data)

**Changes**:
- Uppercase all `difficulty_level` values
- Set NULL values to 'MEDIUM'

**Impact**:
- ✅ No structure changes
- ⚠️ Data values will be modified to uppercase
- Before: "easy", "Medium", "HARD"
- After: "EASY", "MEDIUM", "HARD"

---

## New Tables That Will Be Created

### 1. `manual_answers`
**Purpose**: Store student manual text answers and instructor evaluations

**Columns**:
- id, attempt_id, question_id
- student_answer (TEXT)
- points_awarded, max_points
- evaluation_status (PENDING/EVALUATED)
- instructor_feedback
- evaluated_by, evaluated_at
- created_at

**Impact**: ✅ No impact on existing data

---

### 2. `course_completions`
**Purpose**: Track which courses students have completed

**Columns**:
- id, student_email, course_id
- completion_date
- completion_percentage
- average_score

**Impact**: ✅ No impact on existing data

---

### 3. `course_recommendations`
**Purpose**: Store recommended course paths

**Columns**:
- id, source_course_id, recommended_course_id
- difficulty_level
- recommendation_reason
- order_priority

**Impact**: ✅ No impact on existing data

---

## 📋 Migration Script Location

**File**: `DATABASE_MIGRATION_GUIDE.md`  
**Section**: "Complete Migration Script"

---

## 🚀 How to Apply Changes

### Option 1: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your database
3. Open the migration script from `DATABASE_MIGRATION_GUIDE.md`
4. Execute the entire script
5. Verify results with verification queries

### Option 2: Command Line
```bash
# Navigate to project directory
cd auth-backend

# Run migration script
mysql -u your_username -p your_database_name < migration_script.sql
```

### Option 3: Let Spring Boot Auto-Create (Not Recommended)
If you have `spring.jpa.hibernate.ddl-auto=update` in application.properties:
- Spring Boot will automatically add new columns
- Spring Boot will automatically create new tables
- ⚠️ But it WON'T standardize existing difficulty values
- ⚠️ You still need to run the UPDATE statements manually

---

## ✅ Verification Steps

After running migration, verify with these queries:

```sql
-- 1. Check new columns in quiz_questions
DESCRIBE quiz_questions;
-- Should see: requires_manual_evaluation

-- 2. Check new columns in quiz_attempts
DESCRIBE quiz_attempts;
-- Should see: has_manual_questions, manual_evaluation_status, etc.

-- 3. Verify new tables exist
SHOW TABLES LIKE '%manual%';
SHOW TABLES LIKE '%completion%';
SHOW TABLES LIKE '%recommendation%';

-- 4. Check difficulty standardization
SELECT DISTINCT difficulty_level FROM courses;
-- Should return: BEGINNER, INTERMEDIATE, ADVANCED

SELECT DISTINCT difficulty_level FROM quizzes;
-- Should return: EASY, MEDIUM, HARD

-- 5. Verify data integrity
SELECT COUNT(*) FROM quiz_questions;
SELECT COUNT(*) FROM quiz_attempts;
-- Counts should match before and after migration
```

---

## 🔄 What Happens If You Don't Run Migration

### Application Will Fail With Errors:

1. **Backend won't start**:
   ```
   Error: Column 'requires_manual_evaluation' not found
   Error: Table 'manual_answers' doesn't exist
   ```

2. **Creating quizzes will fail**:
   ```
   SQL Exception: Unknown column 'requires_manual_evaluation'
   ```

3. **Quiz attempts will fail**:
   ```
   SQL Exception: Unknown column 'has_manual_questions'
   ```

4. **Course features won't work**:
   ```
   Error: Table 'course_completions' doesn't exist
   ```

---

## 📊 Data Impact Summary

| Table | Action | Data Loss Risk | Notes |
|-------|--------|----------------|-------|
| quiz_questions | ALTER | ✅ None | New column added with default value |
| quiz_attempts | ALTER | ✅ None | New columns added, existing data preserved |
| courses | UPDATE | ✅ None | Only uppercase conversion |
| quizzes | UPDATE | ✅ None | Only uppercase conversion |
| manual_answers | CREATE | N/A | New table, no existing data |
| course_completions | CREATE | N/A | New table, no existing data |
| course_recommendations | CREATE | N/A | New table, no existing data |

**Overall Risk**: ⭐ LOW - All changes are additive or non-destructive

---

## 🔙 Rollback Instructions

If you need to undo the changes:

```sql
-- See "Rollback Script" section in DATABASE_MIGRATION_GUIDE.md
```

**Warning**: Rolling back will remove:
- All manual answer evaluations
- All course completion records
- All course recommendations
- Ability to use manual questions
- Evaluation tracking in quiz attempts

---

## ⏱️ Estimated Downtime

- **Migration Runtime**: 30-60 seconds
- **Backend Restart**: 20-30 seconds
- **Total Downtime**: ~1-2 minutes

---

## 📞 Support

If you encounter issues during migration:

1. Check verification queries
2. Review error messages
3. Ensure database user has ALTER TABLE permissions
4. Verify MySQL version compatibility (5.7+)

---

## ✨ After Migration

Once migration is complete, you can:

1. ✅ Create quizzes with manual text questions
2. ✅ Students can submit text answers
3. ✅ Instructors can evaluate manual answers
4. ✅ Track course completions
5. ✅ Show course recommendations
6. ✅ Filter quizzes by difficulty
7. ✅ See topic names with quizzes

---

**REMINDER**: Make a backup of your database before running migration!

```bash
mysqldump -u username -p database_name > backup_before_quiz_enhancement.sql
```

---

**Created**: January 16, 2026  
**Last Updated**: January 16, 2026  
**Status**: ⚠️ MIGRATION REQUIRED
