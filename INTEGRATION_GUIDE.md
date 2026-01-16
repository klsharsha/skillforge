# Integration Guide - Adding AI Features to Your Application

This guide shows how to integrate the AI quiz generator and progress tracker into your existing application.

## 1. Integrate AIQuizGenerator into Instructor Dashboard

### Step 1: Import the component
```javascript
// In InstructorDashboard.js
import AIQuizGenerator from '../components/AIQuizGenerator';
import { useState } from 'react';
```

### Step 2: Add state management
```javascript
const [showAIGenerator, setShowAIGenerator] = useState(false);
const [selectedTopic, setSelectedTopic] = useState(null);
```

### Step 3: Add button to trigger AI generator
```javascript
// In your topic display section
<button 
    onClick={() => {
        setSelectedTopic(topic);
        setShowAIGenerator(true);
    }}
    className="btn-ai-quiz"
>
    🧠 Generate AI Quiz
</button>
```

### Step 4: Render the AI generator modal/component
```javascript
// Add this in your JSX
{showAIGenerator && selectedTopic && (
    <div className="modal-overlay">
        <div className="modal-content">
            <AIQuizGenerator
                topicId={selectedTopic.id}
                topicTitle={selectedTopic.title}
                onQuizGenerated={(quiz) => {
                    console.log('Quiz generated:', quiz);
                    // Refresh quiz list or navigate to quiz
                    setShowAIGenerator(false);
                }}
                onClose={() => setShowAIGenerator(false)}
            />
        </div>
    </div>
)}
```

### Step 5: Add modal styles
```css
/* Add to your CSS file */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    border-radius: 12px;
    max-width: 600px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
}

.btn-ai-quiz {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
}

.btn-ai-quiz:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
```

---

## 2. Integrate ProgressTracker into Student Dashboard

### Step 1: Import the component
```javascript
// In StudentDashboard.js
import ProgressTracker from '../components/ProgressTracker';
```

### Step 2: Add navigation tab for progress
```javascript
const [activeTab, setActiveTab] = useState('courses'); // or 'progress'

// In your tab navigation
<div className="dashboard-tabs">
    <button 
        className={activeTab === 'courses' ? 'active' : ''}
        onClick={() => setActiveTab('courses')}
    >
        📚 My Courses
    </button>
    <button 
        className={activeTab === 'progress' ? 'active' : ''}
        onClick={() => setActiveTab('progress')}
    >
        📈 My Progress
    </button>
</div>
```

### Step 3: Conditionally render based on active tab
```javascript
// In your JSX
{activeTab === 'courses' && (
    <div>
        {/* Your existing courses content */}
    </div>
)}

{activeTab === 'progress' && (
    <ProgressTracker email={localStorage.getItem('email')} />
)}
```

---

## 3. Update TopicManager Component

### Add AI Quiz Button to Topic View

```javascript
// In TopicManager.js or CourseDetails.js
import { quizService } from '../services/quizService';
import AIQuizGenerator from './AIQuizGenerator';

// In your render
<div className="topic-actions">
    <button onClick={() => setShowAIGenerator(true)}>
        🧠 Generate AI Quiz
    </button>
    <button onClick={() => setShowQuizList(true)}>
        📝 View Quizzes
    </button>
</div>

{showAIGenerator && (
    <AIQuizGenerator
        topicId={topic.id}
        topicTitle={topic.title}
        onQuizGenerated={handleQuizGenerated}
        onClose={() => setShowAIGenerator(false)}
    />
)}
```

---

## 4. Create a Combined Quiz Management Page

### QuizManagementPage.js
```javascript
import React, { useState, useEffect } from 'react';
import { quizService } from '../services/quizService';
import AIQuizGenerator from '../components/AIQuizGenerator';

const QuizManagementPage = ({ topicId, topicTitle }) => {
    const [quizzes, setQuizzes] = useState([]);
    const [showGenerator, setShowGenerator] = useState(false);

    useEffect(() => {
        loadQuizzes();
    }, [topicId]);

    const loadQuizzes = async () => {
        try {
            const data = await quizService.getQuizzesForTopic(topicId);
            setQuizzes(data);
        } catch (err) {
            console.error('Error loading quizzes:', err);
        }
    };

    return (
        <div className="quiz-management">
            <div className="quiz-header">
                <h2>Quizzes for {topicTitle}</h2>
                <button 
                    onClick={() => setShowGenerator(true)}
                    className="btn-generate-ai"
                >
                    🧠 Generate AI Quiz
                </button>
            </div>

            {showGenerator && (
                <AIQuizGenerator
                    topicId={topicId}
                    topicTitle={topicTitle}
                    onQuizGenerated={(quiz) => {
                        loadQuizzes();
                        setShowGenerator(false);
                    }}
                    onClose={() => setShowGenerator(false)}
                />
            )}

            <div className="quiz-list">
                {quizzes.map(quiz => (
                    <div key={quiz.id} className="quiz-card">
                        <h3>{quiz.title}</h3>
                        <p>{quiz.description}</p>
                        <div className="quiz-meta">
                            <span>Difficulty: {quiz.difficultyLevel}</span>
                            <span>Questions: {quiz.questions?.length || 0}</span>
                            {quiz.isAiGenerated && <span className="ai-badge">🤖 AI Generated</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default QuizManagementPage;
```

---

## 5. Add Progress Widget to Dashboard

### Create a compact progress widget for the main dashboard

```javascript
// ProgressWidget.js
import React, { useState, useEffect } from 'react';
import { progressService } from '../services/quizService';

const ProgressWidget = ({ email }) => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        loadStats();
    }, [email]);

    const loadStats = async () => {
        try {
            const progress = await progressService.getStudentProgress(email);
            const completed = progress.filter(p => p.completed).length;
            const avgScore = progress.reduce((sum, p) => sum + (p.averageQuizScore || 0), 0) / progress.length;
            
            setStats({
                total: progress.length,
                completed,
                percentage: Math.round((completed / progress.length) * 100),
                avgScore: Math.round(avgScore)
            });
        } catch (err) {
            console.error('Error loading stats:', err);
        }
    };

    if (!stats) return null;

    return (
        <div className="progress-widget">
            <h3>Your Progress</h3>
            <div className="progress-bar">
                <div style={{ width: `${stats.percentage}%` }}>
                    {stats.percentage}%
                </div>
            </div>
            <div className="stats-row">
                <div>Topics: {stats.completed}/{stats.total}</div>
                <div>Avg Score: {stats.avgScore}%</div>
            </div>
        </div>
    );
};

export default ProgressWidget;
```

---

## 6. Update App Routing (if using React Router)

```javascript
// In App.js or Routes.js
import ProgressTracker from './components/ProgressTracker';
import QuizManagementPage from './pages/QuizManagementPage';

// Add routes
<Route path="/progress" element={<ProgressTracker email={userEmail} />} />
<Route path="/quizzes/:topicId" element={<QuizManagementPage />} />
```

---

## 7. Backend Setup Checklist

### ✅ Required Backend Changes

1. **application.properties** - Already updated with:
   ```properties
    gemini.api.key=YOUR_API_KEY
    gemini.api.url=https://generativelanguage.googleapis.com/v1/models/gemini-flash-latest:generateContent
   ```

2. **pom.xml** - Dependencies added:
   - OkHttp for HTTP requests
   - Gson for JSON parsing

3. **New Service** - GeminiAIService.java created

4. **Controller Update** - QuizController.java updated with:
   - POST /quizzes/generate-ai-quiz endpoint

5. **Model Update** - Quiz.java enhanced with new fields

### ✅ Database Migration (if needed)

Run these SQL commands if your database schema is outdated:

```sql
-- Add new columns to quizzes table
ALTER TABLE quizzes ADD COLUMN title VARCHAR(255);
ALTER TABLE quizzes ADD COLUMN description VARCHAR(1000);
ALTER TABLE quizzes ADD COLUMN difficulty_level VARCHAR(50) DEFAULT 'MEDIUM';
ALTER TABLE quizzes ADD COLUMN passing_score INT DEFAULT 60;
ALTER TABLE quizzes ADD COLUMN time_limit INT;
ALTER TABLE quizzes ADD COLUMN is_ai_generated BOOLEAN DEFAULT FALSE;
ALTER TABLE quizzes ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE quizzes ADD COLUMN created_by VARCHAR(255);

-- Or let Hibernate auto-update with:
-- spring.jpa.hibernate.ddl-auto=update
```

---

## 8. Testing the Integration

### Test AI Quiz Generation

1. Login as instructor/admin
2. Navigate to a topic
3. Click "Generate AI Quiz"
4. Fill in the form and submit
5. Verify quiz is created in database
6. Check that questions are properly formatted

### Test Progress Tracking

1. Login as student
2. Complete a quiz
3. Navigate to progress page
4. Verify statistics are correct
5. Check topic completion status

### Test Quiz Attempts

1. Login as student
2. Start a quiz
3. Answer questions
4. Submit quiz
5. Verify score calculation
6. Check progress update

---

## 9. Environment Variables (Production)

### Create .env file for frontend
```env
REACT_APP_API_URL=https://your-backend-url.com
```

### Create application-prod.properties for backend
```properties
gemini.api.key=${GEMINI_API_KEY}
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

---

## 10. Common Integration Issues & Solutions

### Issue: AI quiz not generating
**Check:**
- Gemini API key is valid
- Backend can reach Google API
- Topic has materials/content
- Request payload is correct

### Issue: Progress not updating
**Check:**
- StudentProgress table exists
- Quiz attempt is being saved
- Email matches student record
- Progress calculation logic

### Issue: Frontend components not rendering
**Check:**
- Component imports are correct
- CSS files are imported
- Props are passed correctly
- State management is working

---

## 11. Performance Optimization

### Backend
```java
// Add caching for quiz questions
@Cacheable("quizzes")
public Quiz getQuizById(Long id) {
    return quizRepository.findById(id).orElse(null);
}
```

### Frontend
```javascript
// Use React.memo for expensive components
const ProgressTracker = React.memo(({ email }) => {
    // Component code
});

// Use useMemo for expensive calculations
const stats = useMemo(() => {
    return calculateStats(progress);
}, [progress]);
```

---

## Support

If you encounter issues:
1. Check console logs (browser and backend)
2. Verify API endpoints are accessible
3. Check database connections
4. Review error messages
5. Consult the AI_FEATURES_README.md

Happy coding! 🚀
