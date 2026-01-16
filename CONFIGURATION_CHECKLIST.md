# AI Features Configuration Checklist

## ✅ Pre-requisites

- [ ] Java 17 or higher installed
- [ ] Maven 3.6+ installed
- [ ] Node.js 16+ installed
- [ ] MySQL 8.0+ installed and running
- [ ] Google Gemini API key obtained

---

## ✅ Backend Configuration

### 1. Database Setup
- [ ] MySQL server is running
- [ ] Database `skillforge` created
- [ ] Database credentials configured in `application.properties`

```sql
CREATE DATABASE skillforge;
```

### 2. Application Properties
File: `auth-backend/src/main/resources/application.properties`

- [ ] Database URL configured
  ```properties
  spring.datasource.url=jdbc:mysql://localhost:3306/skillforge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
  ```

- [ ] Database credentials set
  ```properties
  spring.datasource.username=root
  spring.datasource.password=YOUR_PASSWORD
  ```

- [ ] Gemini API key added (Free tier model)
  ```properties
  gemini.api.key=YOUR_ACTUAL_GEMINI_API_KEY
  gemini.api.url=https://generativelanguage.googleapis.com/v1/models/gemini-flash-latest:generateContent
  ```

- [ ] JWT secret configured
  ```properties
  jwt.secret=mysupersecretkeythatshouldbeatleast32characterslong
  ```

- [ ] CORS origins configured
  ```properties
  spring.web.cors.allowed-origins=http://localhost:5173,http://localhost:3000
  ```

### 3. Dependencies
- [ ] `pom.xml` updated with OkHttp dependency
- [ ] `pom.xml` updated with Gson dependency
- [ ] All Maven dependencies resolved

### 4. New Files Created
- [ ] `GeminiAIService.java` exists
- [ ] `Quiz.java` updated with new fields
- [ ] `QuizController.java` updated with AI endpoint

---

## ✅ Frontend Configuration

### 1. Dependencies
- [ ] All npm packages installed
  ```bash
  cd auth-frontend
  npm install
  ```

### 2. New Components Created
- [ ] `AIQuizGenerator.js` exists
- [ ] `AIQuizGenerator.css` exists
- [ ] `ProgressTracker.js` exists
- [ ] `ProgressTracker.css` exists

### 3. New Services Created
- [ ] `services/quizService.js` exists
- [ ] API base URL configured in `api.js`

### 4. API Configuration
File: `auth-frontend/src/api.js`

- [ ] Base URL points to backend
  ```javascript
  baseURL: "http://localhost:8080"
  ```

- [ ] JWT interceptor configured

---

## ✅ Database Schema

### Required Tables

- [ ] `users` table exists
- [ ] `courses` table exists
- [ ] `topics` table exists
- [ ] `materials` table exists
- [ ] `quizzes` table exists with new columns:
  - [ ] `title` VARCHAR(255)
  - [ ] `description` VARCHAR(1000)
  - [ ] `difficulty_level` VARCHAR(50)
  - [ ] `passing_score` INT
  - [ ] `time_limit` INT
  - [ ] `is_ai_generated` BOOLEAN
  - [ ] `created_at` TIMESTAMP
  - [ ] `created_by` VARCHAR(255)
- [ ] `quiz_questions` table exists
- [ ] `quiz_attempts` table exists
- [ ] `student_progress` table exists

### Auto-update Option
- [ ] `spring.jpa.hibernate.ddl-auto=update` is set (tables will be created automatically)

---

## ✅ API Keys & Secrets

### Get Gemini API Key
1. [ ] Visit https://makersuite.google.com/app/apikey
2. [ ] Create or select a project
3. [ ] Generate API key
4. [ ] Copy API key to `application.properties`

### Security
- [ ] Gemini API key is NOT committed to Git
- [ ] `.env` or `application.properties` is in `.gitignore`
- [ ] JWT secret is strong and unique

---

## ✅ Testing Checklist

### Backend Tests
- [ ] Backend starts without errors
  ```bash
  cd auth-backend
  mvn spring-boot:run
  ```
- [ ] Database connection successful
- [ ] Check logs for: "Started AuthBackendApplication"
- [ ] No errors in console

### Frontend Tests
- [ ] Frontend starts without errors
  ```bash
  cd auth-frontend
  npm start
  ```
- [ ] Browser opens to http://localhost:3000
- [ ] No console errors
- [ ] Login page loads

### API Tests
- [ ] Can register a new user
- [ ] Can login and receive JWT token
- [ ] Can access protected endpoints

### AI Features Tests
- [ ] Can create a topic
- [ ] Can click "Generate AI Quiz"
- [ ] AI quiz generation form opens
- [ ] Can submit quiz generation request
- [ ] Quiz is created successfully
- [ ] Questions are displayed properly

### Progress Tracking Tests
- [ ] Can view progress page
- [ ] Statistics are displayed
- [ ] Quiz attempts show in history
- [ ] Progress percentage calculates correctly

---

## ✅ Production Checklist

### Security
- [ ] Change default JWT secret
- [ ] Use environment variables for sensitive data
- [ ] Enable HTTPS
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable SQL injection protection

### Performance
- [ ] Enable database connection pooling
- [ ] Add response caching where appropriate
- [ ] Optimize database queries
- [ ] Minify frontend assets
- [ ] Enable gzip compression

### Monitoring
- [ ] Set up logging
- [ ] Configure error tracking
- [ ] Monitor API usage
- [ ] Track Gemini API quota

---

## 🚨 Troubleshooting

### Backend won't start
- [ ] Check MySQL is running
- [ ] Verify database credentials
- [ ] Check port 8080 is not in use
- [ ] Review application.properties syntax

### Frontend won't start
- [ ] Check Node version (16+)
- [ ] Delete node_modules and reinstall
- [ ] Clear npm cache
- [ ] Check port 3000 is not in use

### AI quiz not generating
- [ ] Verify Gemini API key is correct
- [ ] Check internet connection
- [ ] Review backend console for errors
- [ ] Check API quota limits

### Database errors
- [ ] Verify MySQL is running
- [ ] Check database exists
- [ ] Verify user permissions
- [ ] Review schema matches models

---

## 📝 Next Steps After Setup

1. [ ] Create admin user account
2. [ ] Create sample course
3. [ ] Add topics to course
4. [ ] Upload materials to topics
5. [ ] Generate first AI quiz
6. [ ] Test as student user
7. [ ] Review progress tracking

---

## 📞 Support Resources

- **Documentation**: AI_FEATURES_README.md
- **Integration Guide**: INTEGRATION_GUIDE.md
- **Backend Logs**: Check terminal running Spring Boot
- **Frontend Logs**: Check browser console (F12)
- **Database**: Use MySQL Workbench or phpMyAdmin

---

## ✅ Final Verification

Run this command to verify everything:
```bash
# Backend health check
curl http://localhost:8080/actuator/health

# Or visit in browser:
http://localhost:8080/actuator/health
```

If response is `{"status":"UP"}`, backend is running correctly!

---

**Date Completed**: __________

**Configured By**: __________

**Notes**:
_______________________________________
_______________________________________
_______________________________________
