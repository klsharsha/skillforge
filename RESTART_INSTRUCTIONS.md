# 🔧 Fix for "Failed to Load Pending Evaluations"

## Root Cause
The database schema needs to be updated with new columns for the manual evaluation feature:
- `has_manual_questions`
- `manual_evaluation_status`
- `manual_score`
- `auto_graded_score`
- `final_score`

## Solution: Restart the Backend

Since `spring.jpa.hibernate.ddl-auto=update` is configured in `application.properties`, Hibernate will automatically create these columns when the backend starts.

### Steps:

#### 1. Stop the Backend (if running)
- Press `Ctrl+C` in the terminal where the backend is running
- Or close the terminal/stop the Spring Boot application

#### 2. Start the Backend
```bash
cd auth-backend
mvnw spring-boot:run
```
**OR** if using the batch file:
```bash
start_backend.bat
```

#### 3. Verify Schema Update
Look for Hibernate SQL logs in the console showing:
```sql
ALTER TABLE quiz_attempts ADD COLUMN has_manual_questions...
ALTER TABLE quiz_attempts ADD COLUMN manual_evaluation_status...
```

#### 4. Test the Feature
1. Login as instructor
2. Navigate to "Pending Evaluations" menu
3. You should now see the list (empty if no pending evaluations exist)

### Alternative: Manual SQL Migration

If automatic schema update doesn't work, run this SQL script manually:

```sql
-- See DATABASE_MANUAL_EVALUATION_MIGRATION.sql for the complete script
ALTER TABLE quiz_attempts 
ADD COLUMN has_manual_questions BOOLEAN DEFAULT FALSE,
ADD COLUMN manual_evaluation_status VARCHAR(50) DEFAULT 'NOT_REQUIRED',
ADD COLUMN manual_score INT DEFAULT 0,
ADD COLUMN auto_graded_score INT DEFAULT 0,
ADD COLUMN final_score INT DEFAULT 0;
```

### Testing the Feature

To create a pending evaluation for testing:
1. Create a quiz with at least one SHORT_ANSWER question
2. Have a student take the quiz
3. The submission will appear in "Pending Evaluations"

### Troubleshooting

If still not working:
1. Check backend console for errors
2. Verify MySQL is running on `localhost:3306`
3. Verify database name is `skillforge`
4. Check frontend console (F12) for API errors
5. Ensure both frontend and backend are running on correct ports (3000/5173 and 8080)
