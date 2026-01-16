# Architecture & Structure Guide

## Backend Architecture

### Database Schema (Simplified)

```
┌─────────────────┐
│    User         │
├─────────────────┤
│ id              │
│ email           │
│ password        │
│ role            │
└─────────────────┘
        ▲
        │ created
        │
┌─────────────────────┐
│      Course         │
├─────────────────────┤
│ id                  │
│ title               │
│ description         │
│ createdBy (FK)      │
└─────────────────────┘
        │
        │ has
        ▼
┌─────────────────────┐
│      Subject        │  ← NEW
├─────────────────────┤
│ id                  │
│ courseId (FK)       │
│ name                │
│ description         │
└─────────────────────┘
        │
        │ has
        ▼
┌─────────────────────┐
│       Topic         │
├─────────────────────┤
│ id                  │
│ subjectId (FK)      │ ← UPDATED
│ title               │
│ videoUrl            │
│ pdfUrl              │
│ externalLink        │
└─────────────────────┘
        │
        ├─────┬─────┐
        │     │     │
        ▼     ▼     ▼
┌──────────┐ ┌────────┐ ┌────────────┐
│ Material │ │ Quiz   │ │ QuizAttempt│
└──────────┘ └────────┘ └────────────┘
                │
                ▼
         ┌──────────────┐
         │ QuizQuestion │
         └──────────────┘
```

## Frontend Component Structure

### InstructorDashboard Hierarchy

```
InstructorDashboard
├─ Sidebar (Menu Navigation)
│  ├─ Courses Menu
│  ├─ Subjects Menu
│  ├─ Topics Menu
│  └─ Quizzes Menu
│
└─ Main Content Area
   ├─ COURSES Section
   │  ├─ CourseForm (Create)
   │  └─ CourseList
   │     └─ [Click Course] → Load Subjects
   │
   ├─ SUBJECTS Section (After Course Selected)
   │  ├─ SubjectForm (Create)
   │  └─ SubjectList
   │     └─ [Click Subject] → Load Topics
   │
   ├─ TOPICS Section (After Subject Selected)
   │  ├─ TopicForm (Create)
   │  └─ TopicList
   │     └─ [Click Topic] → Load Quizzes
   │
   └─ QUIZZES Section (After Topic Selected)
      ├─ 🤖 Generate AI Quiz Button
      │  └─ AIQuizGenerator Component
      │     ├─ Title Input
      │     ├─ Difficulty Selector
      │     ├─ Number of Questions
      │     ├─ Time Limit
      │     ├─ Passing Score
      │     └─ [Generate] Button
      │
      └─ QuizList
         ├─ Quiz Item 1
         ├─ Quiz Item 2
         └─ ...Quiz Item N
```

### StudentDashboard Hierarchy

```
StudentDashboard
├─ Course Cards
│  ├─ Enrolled Courses
│  ├─ Progress Display
│  └─ [View] Button
│
├─ Quiz Assignment Section
│  ├─ Assigned Quizzes
│  └─ [Take Quiz] Button
│
├─ Progress Tracking
│  ├─ Completed Topics
│  ├─ In Progress Topics
│  └─ Suggested Next Topics
│
└─ Learning Statistics
   ├─ Overall Score
   ├─ Topics Completed
   └─ Time Spent
```

## API Request Flow

### Creating a Quiz with AI

```
1. User clicks "🤖 Generate AI Quiz" button
   │
   ├─ Frontend: InstructorDashboard.js
   │  └─ Shows AIQuizGenerator component
   │
2. User fills form and submits
   │
   ├─ Frontend: AIQuizGenerator.js
   │  ├─ Validates input
   │  └─ Calls quizService.generateAIQuiz()
   │
3. API Request
   │
   ├─ POST /quizzes/generate-ai-quiz
   │  └─ Payload:
   │     {
   │       topicId: 123,
   │       title: "AI Quiz - React Basics",
   │       difficulty: "MEDIUM",
   │       numberOfQuestions: 10,
   │       timeLimit: 30,
   │       passingScore: 60,
   │       createdBy: "instructor@example.com"
   │     }
   │
4. Backend Processing
   │
   ├─ QuizController: generateAIQuiz()
   │  ├─ Validates request
   │  ├─ Loads topic content
   │  └─ Calls GeminiAIService.generateQuizQuestions()
   │
5. Gemini AI Processing
   │
   ├─ GeminiAIService: generateQuizQuestions()
   │  ├─ Builds prompt with topic content
   │  ├─ Calls Gemini API
   │  └─ Parses JSON response with questions
   │
6. Database Storage
   │
   ├─ QuizController: Saves to database
   │  ├─ Creates Quiz record
   │  ├─ Creates QuizQuestion records
   │  └─ Returns response
   │
7. Response to Frontend
   │
   ├─ Frontend receives:
   │  {
   │    quiz: { id: 789, title: "...", ... },
   │    questionsCount: 10,
   │    success: true
   │  }
   │
8. UI Update
   │
   └─ Quiz appears in QuizList
```

## Role-Based Navigation Flow

```
┌─────────────────────┐
│   Login Page        │
│  (Any User)         │
└──────────┬──────────┘
           │
           │ POST /auth/login
           │ { email, password }
           │
    ┌──────▼──────┐
    │ Authenticate│
    │ & Get Role  │
    └──────┬──────┘
           │
      ┌────┴────┬─────────┬──────────┐
      │          │         │          │
      ▼          ▼         ▼          ▼
   STUDENT   INSTRUCTOR  ADMIN      INVALID
      │          │         │          │
      │          └────┬────┘          │
      │               │               │
      ▼               ▼               ▼
  /student-    /instructor-       /login
  dashboard    dashboard        (redirect)
      │              │
      │              │
   Student        Instructor
  Dashboard      Dashboard
   Interface      Interface
```

## Data Flow: Hierarchy Navigation

```
User selects a Course
  │
  ├─ Fetch: GET /api/subjects/course/{courseId}
  │  └─ Load: subjects array
  │
  ├─ Display subjects in list
  │  └─ User clicks a subject
  │
User selects a Subject
  │
  ├─ Fetch: GET /api/topics/subject/{subjectId}
  │  └─ Load: topics array
  │
  ├─ Display topics in list
  │  └─ User clicks a topic
  │
User selects a Topic
  │
  ├─ Fetch: GET /quizzes/topic/{topicId}
  │  └─ Load: quizzes array
  │
  ├─ Display quizzes in list
  │  └─ Show "🤖 Generate AI Quiz" button
  │
User clicks AI Generator button
  │
  ├─ Display AIQuizGenerator form
  │  └─ User fills form and submits
  │
AI Quiz is Generated
  │
  ├─ POST /quizzes/generate-ai-quiz
  │  └─ Backend calls Gemini AI
  │
  ├─ Quiz created and saved
  │  └─ Refreshes quiz list
  │
  └─ Quiz appears in QuizList
```

## Component Dependencies

### Frontend Component Tree

```
App.js
├─ Login.js
├─ Register.js
├─ InstructorDashboard.js
│  ├─ Sidebar.js (menu navigation)
│  ├─ AIQuizGenerator.js ⭐ (YOUR FEATURE)
│  │  └─ Uses: quizService.generateAIQuiz()
│  ├─ CourseForm.js
│  ├─ CourseList.js
│  ├─ SubjectForm.js (NEW)
│  ├─ SubjectList.js (derived)
│  ├─ TopicForm.js
│  ├─ TopicList.js
│  └─ QuizList.js
│
├─ StudentDashboard.js
│  ├─ ProgressCard.js
│  ├─ QuizCard.js
│  └─ SuggestedTopics.js
│
└─ QuizStandalone.js
   ├─ QuizComponent.js
   └─ ProgressTracker.js
```

## Backend Service Architecture

```
Request
  │
  ▼
QuizController
  ├─ generateAIQuiz()
  ├─ createQuiz()
  ├─ getQuizzesForTopic()
  ├─ submitQuiz()
  └─ ...
  │
  ├─ Uses ▼ GeminiAIService
  │       ├─ generateQuizQuestions()
  │       ├─ buildPrompt()
  │       └─ callGeminiAPI()
  │
  ├─ Uses ▼ QuizRepository
  │       └─ save(), find(), delete()...
  │
  ├─ Uses ▼ QuizQuestionRepository
  │       └─ save(), find(), delete()...
  │
  └─ Uses ▼ TopicRepository
          └─ find(), findById()...
         
SubjectController
  ├─ getSubjectsByCourse()
  ├─ createSubject()
  ├─ updateSubject()
  └─ ...
  │
  └─ Uses ▼ SubjectRepository
          └─ save(), find(), delete()...

TopicController
  ├─ getTopicsBySubject()  (NEW)
  ├─ createTopic()
  ├─ updateTopic()
  └─ ...
  │
  └─ Uses ▼ TopicRepository
          └─ save(), find(), delete()...
```

## Authentication & Authorization

```
Login Request
  │
  ├─ AuthController: authenticate()
  │  ├─ Verify email & password
  │  ├─ Generate JWT token
  │  └─ Return: { token, role, email }
  │
Store in localStorage:
  ├─ token: JWT token
  ├─ role: STUDENT | INSTRUCTOR | ADMIN
  └─ email: user@example.com
  │
On every API request:
  │
  ├─ API Interceptor (api.js)
  │  └─ Add "Authorization: Bearer {token}" header
  │
Backend validates:
  │
  ├─ SecurityConfig
  │  ├─ Check token validity
  │  ├─ Check endpoint access by role
  │  └─ Allow/Deny request
  │
Frontend protects routes:
  │
  └─ App.js Route
     ├─ Check role in localStorage
     ├─ STUDENT → /student-dashboard
     ├─ INSTRUCTOR → /instructor-dashboard
     └─ ADMIN → /instructor-dashboard
```

---

This architecture provides:
✅ Clear separation of concerns
✅ Scalable data hierarchy (Course → Subject → Topic)
✅ Easy navigation flow
✅ Integrated AI functionality
✅ Role-based access control
✅ Professional UX/UI
