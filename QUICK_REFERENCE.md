# Quick Reference Guide

## 🚀 Quick Start

### Start Backend
```bash
cd auth-backend
mvn spring-boot:run
```

### Start Frontend
```bash
cd auth-frontend
npm start
```

### Login Credentials (Test)
- **Instructor:** instructor@example.com / password
- **Student:** student@example.com / password
- **Admin:** admin@example.com / password

## 📍 Key Paths

### Frontend Routes
| Route | Role | Purpose |
|-------|------|---------|
| `/` | Any | Login page |
| `/register` | Any | Registration page |
| `/instructor-dashboard` | INSTRUCTOR/ADMIN | Manage courses, subjects, topics, quizzes |
| `/student-dashboard` | STUDENT | View courses, take quizzes |
| `/quiz/:quizId` | STUDENT | Take a quiz |

### Backend Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/login` | Authenticate user |
| POST | `/auth/register` | Register new user |
| GET | `/courses` | Get all courses |
| POST | `/courses` | Create course |
| GET | `/api/subjects/course/{id}` | Get subjects for course |
| POST | `/api/subjects` | Create subject |
| GET | `/api/topics/subject/{id}` | Get topics for subject |
| POST | `/api/topics` | Create topic |
| GET | `/quizzes/topic/{id}` | Get quizzes for topic |
| **POST** | **`/quizzes/generate-ai-quiz`** | **🤖 GENERATE AI QUIZ** |
| POST | `/quizzes/{id}/submit` | Submit quiz |

## 🎯 User Workflows

### Instructor Creating an AI Quiz

```
1. Login as INSTRUCTOR
   ↓
2. Instructor Dashboard opens automatically
   ↓
3. Select "Courses" → Create/Select Course
   ↓
4. Select "Subjects" → Create/Select Subject (NEW)
   ↓
5. Select "Topics" → Create/Select Topic
   ↓
6. Select "Quizzes" → Click "🤖 Generate AI Quiz"
   ↓
7. Fill quiz parameters:
   - Title: "Advanced React Concepts"
   - Difficulty: HARD
   - Number of Questions: 15
   - Time Limit: 45 minutes
   - Passing Score: 70%
   ↓
8. Click "🤖 Generate Quiz" button
   ↓
9. Gemini AI generates questions automatically
   ↓
10. Quiz appears in the quiz list
```

### Student Taking a Quiz

```
1. Login as STUDENT
   ↓
2. Student Dashboard opens automatically
   ↓
3. View available courses and quizzes
   ↓
4. Click "Take Quiz" on assigned quiz
   ↓
5. Review quiz instructions
   ↓
6. Answer questions (multiple choice, etc.)
   ↓
7. Submit quiz
   ↓
8. View score and results
   ↓
9. See performance feedback
```

## 🔧 Configuration Files

### Backend
- `application.properties` - Spring Boot configuration
  - `server.port`: Default 8080
  - `gemini.api.key`: Your Gemini API key
  - `spring.datasource.url`: Database URL
  - `spring.jpa.hibernate.ddl-auto`: auto

### Frontend
- `package.json` - React dependencies
- `api.js` - API base URL (http://localhost:8080)
- `.env` (if used) - Environment variables

## 🤖 AI Quiz Generator Usage

### How It Works
1. You select a topic and click "Generate AI Quiz"
2. Form collects quiz parameters
3. Request sent to backend with topic ID and parameters
4. Backend fetches topic content
5. GeminiAIService creates a prompt
6. Google Gemini API generates questions
7. Questions saved to database
8. Response sent back to frontend
9. Quiz appears in the list immediately

### Supported Parameters
- **Difficulty Levels:** EASY, MEDIUM, HARD
- **Question Count:** 5-30 questions
- **Time Limit:** 10-180 minutes
- **Passing Score:** 0-100%
- **Question Types:** Multiple choice (default from AI)

### Tips for Best Results
- Use clear, descriptive topic titles
- Ensure topic content is well-documented
- Try MEDIUM difficulty first
- Start with 10-15 questions
- Review generated questions for quality
- Edit questions if needed

## 🐛 Troubleshooting

### "Cannot GET /instructor-dashboard"
**Cause:** Not logged in or wrong role
**Fix:** Login with INSTRUCTOR/ADMIN account

### "API Error: 404 on /api/subjects"
**Cause:** Backend SubjectController not deployed
**Fix:** Recompile and restart backend

### "Quiz generation takes too long"
**Cause:** Gemini API is processing
**Fix:** Be patient, may take 30-60 seconds. Check API quota.

### "Generated questions don't make sense"
**Cause:** Topic content not provided to AI
**Fix:** Make sure topic has materials/description

### "Sidebar menu not working"
**Cause:** Browser cache or stale JavaScript
**Fix:** Clear cache (Ctrl+F5) and refresh

## 📊 Database Schema Quick Reference

### Key Tables
```sql
-- User Table
users (id, email, password, role)

-- Course Table
courses (id, title, description, created_by)

-- Subject Table (NEW)
subjects (id, course_id, name, description)

-- Topic Table
topics (id, subject_id, title, video_url, pdf_url, external_link)

-- Quiz Table
quizzes (id, topic_id, title, difficulty_level, passing_score, time_limit)

-- Quiz Questions Table
quiz_questions (id, quiz_id, question_text, options, correct_answer)

-- Quiz Attempts Table
quiz_attempts (id, student_email, quiz_id, score, timestamp)
```

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth
- **Role-Based Access Control** - Different views for different roles
- **Password Hashing** - Bcrypt for password security
- **CORS Configuration** - Prevents unauthorized requests
- **API Authentication** - Every request validated

## 📚 Important Files to Know

### Frontend
- `App.js` - Main routing configuration
- `Login.js` - Authentication entry point
- `pages/InstructorDashboard.js` - Instructor interface (YOUR CHANGES)
- `components/AIQuizGenerator.js` - AI quiz generation (YOUR FEATURE)
- `pages/StudentDashboard.js` - Student interface

### Backend
- `QuizController.java` - Quiz endpoints including AI generation
- `SubjectController.java` - Subject management (NEW)
- `TopicController.java` - Topic management (ENHANCED)
- `GeminiAIService.java` - AI integration (YOUR FEATURE)
- `AuthController.java` - Authentication

## 🎓 Learning Resources

### Understanding the Structure
1. Read `RESTRUCTURING_GUIDE.md` for detailed changes
2. Read `ARCHITECTURE_GUIDE.md` for visual diagrams
3. Check `MIGRATION_SUMMARY.md` for overview

### Customization Ideas
- Add more question types to AI generator
- Implement question difficulty auto-adjustment
- Add quiz recommendations based on performance
- Create quiz templates
- Add collaborative quiz creation

## 💡 Pro Tips

1. **Use meaningful topic titles** - AI works better with clear context
2. **Add topic descriptions** - Provides more context to AI
3. **Test with different difficulties** - Adjust based on needs
4. **Review first AI quiz** - Ensure quality before using in production
5. **Keep Gemini API quota in mind** - Monitor usage
6. **Regular backups** - Backup database regularly
7. **Monitor logs** - Check application logs for errors

## ✅ Verification Checklist

After deployment, verify:
- [ ] Backend starts without errors
- [ ] Database has subjects table
- [ ] Frontend loads without console errors
- [ ] Can login with test credentials
- [ ] InstructorDashboard displays properly
- [ ] Can create course
- [ ] Can create subject
- [ ] Can create topic
- [ ] "🤖 Generate AI Quiz" button visible
- [ ] AI quiz generation works
- [ ] Generated quiz appears in list
- [ ] StudentDashboard displays correctly
- [ ] Can take a quiz as student

## 🚨 Emergency Fixes

### Reset Database
```sql
DROP TABLE quiz_attempts;
DROP TABLE quiz_questions;
DROP TABLE quizzes;
DROP TABLE topics;
DROP TABLE subjects;
DROP TABLE courses;
-- Then let JPA recreate tables on startup
```

### Clear Frontend Cache
```javascript
// Run in browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### View Backend Logs
```bash
# If running with Maven
mvn spring-boot:run | grep -i error

# If running jar
java -jar auth-backend-0.0.1-SNAPSHOT.jar | grep -i error
```

---

**Need Help?** Check the detailed guides or contact your mentor! 🚀
