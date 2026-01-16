# 🎓 SkillForge - AI-Powered Learning Management System

## 🧠 AI Quiz Generator using Gemini AI (Advanced Feature)

### Overview
An intelligent quiz generation system integrated with Google Gemini AI that automatically creates high-quality, contextually relevant quiz questions from topic content.

### Features
- **Automated Quiz Creation**: Generate multiple-choice questions automatically from topic materials
- **Difficulty Levels**: Support for EASY, MEDIUM, and HARD difficulty levels
- **Customizable Parameters**: 
  - Number of questions (5-30)
  - Time limits (10-180 minutes)
  - Passing score threshold
- **Intelligent Question Design**: AI generates questions that test understanding, not just memorization
- **Comprehensive Explanations**: Each question includes detailed explanations for learning

### Architecture

#### Backend Components

1. **GeminiAIService** (`auth-backend/src/main/java/com/skillforge/authbackend/service/GeminiAIService.java`)
   - Handles communication with Google Gemini API
   - Constructs intelligent prompts for quiz generation
   - Validates and parses AI responses
   - Error handling and retry logic

2. **QuizController Endpoint** (`POST /quizzes/generate-ai-quiz`)
   ```json
   Request Body:
   {
     "topicId": 1,
     "title": "Java Basics Quiz",
     "difficulty": "MEDIUM",
     "numberOfQuestions": 10,
     "timeLimit": 30,
     "passingScore": 60,
     "createdBy": "instructor@example.com"
   }
   ```

3. **Enhanced Quiz Model**
   - Support for AI-generated quizzes
   - Relationship with topics and questions
   - Metadata tracking (created by, created at, AI flag)

#### Frontend Components

1. **AIQuizGenerator Component**
   - User-friendly form for quiz generation
   - Real-time validation
   - Loading states and error handling
   - Success feedback

2. **Quiz Service** (`auth-frontend/src/services/quizService.js`)
   - Centralized API calls for quiz operations
   - Type-safe methods for all quiz operations

### Security Considerations

✅ **API Key Protection**
- Gemini API key stored securely in backend configuration (`application.properties`)
- Never exposed to frontend
- All AI calls proxied through backend

✅ **Authentication & Authorization**
- Only instructors and admins can generate quizzes
- JWT token validation required
- Role-based access control

✅ **Input Validation**
- Backend validates all request parameters
- JSON format validation for AI responses
- Protection against injection attacks

### Setup Instructions

#### 1. Get Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create or select a project
3. Generate an API key

#### 2. Configure Backend
Edit `auth-backend/src/main/resources/application.properties`:
```properties
gemini.api.key=YOUR_ACTUAL_API_KEY_HERE
gemini.api.url=https://generativelanguage.googleapis.com/v1/models/gemini-flash-latest:generateContent
```

**Note:** We're using `gemini-flash-latest` which is available in the free tier!

#### 3. Install Dependencies
```bash
cd auth-backend
mvn clean install
```

#### 4. Run Backend
```bash
mvn spring-boot:run
```

#### 5. Run Frontend
```bash
cd auth-frontend
npm install
npm start
```

### Usage Example

#### For Instructors/Admins:
1. Navigate to a course topic
2. Click "Generate AI Quiz"
3. Configure quiz parameters:
   - Set quiz title
   - Choose difficulty level
   - Specify number of questions
   - Set time limit and passing score
4. Click "Generate Quiz" button
5. AI will create the quiz in seconds
6. Quiz is automatically saved and ready for students

#### For Students:
1. Browse available quizzes for enrolled topics
2. Start quiz attempt
3. Answer questions with AI-generated options
4. Submit and receive instant feedback
5. View explanations for each answer
6. Track progress and scores

---

## 🧪 Quiz Attempt & Evaluation System

### Features

#### Student Quiz Experience
- **Dynamic Question Rendering**: Questions displayed one at a time or all at once
- **Category Filtering**: Filter questions by difficulty (EASY, MEDIUM, HARD)
- **Timer Support**: Countdown timer for timed quizzes
- **Answer Submission**: Single or multiple attempts per quiz
- **Instant Grading**: Automatic scoring upon submission

#### Evaluation System
- **Automatic Scoring**: Backend calculates scores based on correct answers
- **Passing Criteria**: Configurable passing threshold (default 60%)
- **Detailed Feedback**: Shows correct answers and explanations
- **Attempt History**: Students can view all past attempts
- **Time Tracking**: Records time taken for each attempt

### API Endpoints

```javascript
// Submit Quiz
POST /quizzes/{quizId}/submit?email=student@example.com&category=MEDIUM
Body: { questionId: "answer", ... }

// Get Student Attempts
GET /quizzes/attempts?email=student@example.com

// Get Quiz-specific Attempts
GET /quizzes/{quizId}/attempts?email=student@example.com

// Get Completed Quizzes
GET /quizzes/completed?email=student@example.com
```

### Database Schema

**QuizAttempt Table:**
- id (Primary Key)
- studentEmail
- quiz (Foreign Key)
- score (percentage)
- totalQuestions
- correctAnswers
- isPassed (boolean)
- startedAt (timestamp)
- completedAt (timestamp)
- timeTakenMinutes
- studentAnswers (JSON)

---

## 📈 Progress Tracking System

### Features

#### Student Progress Dashboard
- **Overall Progress**: Percentage of completed topics
- **Quiz Performance**: Average scores across all attempts
- **Topic Completion**: Track which topics are completed
- **Achievement Badges**: Visual indicators for milestones

#### Statistics & Metrics
- Total topics enrolled
- Completed topics count
- Total quizzes attempted
- Quizzes passed
- Average quiz score
- Recent attempt history

#### Visual Components
- **Progress Cards**: Key metrics at a glance
- **Progress Bar**: Visual representation of course completion
- **Topic List**: Detailed progress per topic
- **Attempts Table**: Recent quiz history with scores

### ProgressTracker Component

```javascript
import ProgressTracker from './components/ProgressTracker';

// Usage
<ProgressTracker email={studentEmail} />
```

### Backend Support

**StudentProgress Model:**
- studentEmail
- topicId
- completed (boolean)
- completedAt (timestamp)
- averageQuizScore

**API Endpoints:**
```javascript
GET /progress/student?email=student@example.com
GET /progress/topic?email=student@example.com&topicId=1
POST /progress/complete?email=student@example.com&topicId=1
PUT /progress/update
```

---

## 🎨 UI & User Experience

### Design Principles
- **Clean & Modern**: Minimalist design with focus on content
- **Responsive**: Mobile-first approach, works on all devices
- **Intuitive Navigation**: Clear hierarchy and navigation patterns
- **Accessibility**: WCAG 2.1 compliant

### Dashboard Features

#### Admin Dashboard
- User management (add/edit/delete users)
- Course creation and management
- Quiz oversight and analytics
- System-wide statistics

#### Instructor Dashboard
- Course and topic management
- AI quiz generation
- Student performance analytics
- Material uploads
- Quiz creation and editing

#### Student Dashboard
- Enrolled courses view
- Available quizzes
- Progress tracking
- Quiz attempt history
- Performance analytics

### UI Components

**Navigation:**
- Top navbar with role-based menu items
- Breadcrumb navigation
- Quick action buttons

**Forms:**
- Client-side validation
- Error messages
- Loading states
- Success feedback

**Data Visualization:**
- Progress bars
- Score charts
- Statistics cards
- Performance graphs

### Logout Functionality
- Secure token invalidation
- Session cleanup
- Redirect to login page
- Confirmation dialogs

---

## 🔄 Adaptive Learning (Future Enhancement)

### Planned Features

1. **Difficulty Adjustment**
   - Analyze student performance
   - Automatically adjust question difficulty
   - Recommend appropriate learning paths

2. **Personalized Recommendations**
   - Suggest topics based on weak areas
   - Recommend additional materials
   - Custom quiz generation for improvement

3. **Learning Analytics**
   - Identify knowledge gaps
   - Track learning patterns
   - Predict student success

4. **Spaced Repetition**
   - Schedule review quizzes
   - Reinforce weak concepts
   - Optimize retention

---

## 🛠️ Technology Stack

### Backend
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: MySQL
- **Security**: Spring Security + JWT
- **AI Integration**: Google Gemini AI
- **Build Tool**: Maven

### Frontend
- **Framework**: React 18
- **HTTP Client**: Axios
- **Styling**: CSS3 + Custom Components
- **State Management**: React Hooks

### Dependencies
```xml
<!-- Gemini AI -->
<dependency>
    <groupId>com.squareup.okhttp3</groupId>
    <artifactId>okhttp</artifactId>
    <version>4.12.0</version>
</dependency>
<dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
</dependency>
```

---

## 📊 Database Schema

### Core Tables

**Users**
- id, email, username, password, role

**Courses**
- id, title, description, createdBy

**Topics**
- id, title, courseId

**Materials**
- id, title, description, fileUrl, topicId

**Quizzes**
- id, title, description, topicId, difficulty, passingScore, timeLimit, isAiGenerated

**QuizQuestions**
- id, quizId, questionText, questionType, options, correctAnswer, explanation, categories

**QuizAttempts**
- id, studentEmail, quizId, score, isPassed, startedAt, completedAt

**StudentProgress**
- id, studentEmail, topicId, completed, completedAt, averageQuizScore

---

## 🚀 Deployment Guide

### Prerequisites
- Java 17+
- Node.js 16+
- MySQL 8.0+
- Gemini API Key

### Backend Deployment
```bash
# Build
cd auth-backend
mvn clean package

# Run
java -jar target/auth-backend-0.0.1-SNAPSHOT.jar
```

### Frontend Deployment
```bash
cd auth-frontend
npm run build
# Deploy build/ folder to web server
```

---

## 🔒 Security Best Practices

1. **API Keys**: Never commit API keys to version control
2. **Environment Variables**: Use environment variables for sensitive data
3. **HTTPS**: Always use HTTPS in production
4. **JWT Expiration**: Set appropriate token expiration times
5. **Input Sanitization**: Validate all user inputs
6. **SQL Injection**: Use parameterized queries
7. **XSS Protection**: Sanitize HTML outputs
8. **CORS**: Configure CORS properly for production

---

## 📝 API Documentation

### Authentication Endpoints
```
POST /auth/register - Register new user
POST /auth/login - Login and get JWT token
GET /auth/verify - Verify token validity
```

### Quiz Endpoints
```
POST /quizzes/generate-ai-quiz - Generate quiz using AI
GET /quizzes/topic/{topicId} - Get quizzes for topic
POST /quizzes/{id}/submit - Submit quiz attempt
GET /quizzes/attempts - Get student attempts
```

### Progress Endpoints
```
GET /progress/student - Get student progress
POST /progress/complete - Mark topic completed
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue**: Gemini API returns error
**Solution**: Check API key validity and rate limits

**Issue**: Quiz not saving
**Solution**: Verify database connection and schema

**Issue**: Frontend can't connect to backend
**Solution**: Check CORS configuration and backend URL

---

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Check documentation
- Contact system administrator

---

## 📄 License

Copyright © 2026 SkillForge. All rights reserved.

---

## 🎯 Future Roadmap

- [ ] Video integration for topics
- [ ] Real-time collaboration features
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Gamification elements
- [ ] Certificate generation
- [ ] Multi-language support
- [ ] Offline mode support
