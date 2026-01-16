import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import './StudentDashboard.css';

export default function StudentDashboard() {
    const location = useLocation();
    const [activeMenu, setActiveMenu] = useState(location.state?.activeMenu || 'courses');
    const [courses, setCourses] = useState([]);
    const [progress, setProgress] = useState([]);
    const [nextSuggestion, setNextSuggestion] = useState(null);
    const [suggestedCourseId, setSuggestedCourseId] = useState(null);
    const [recentActivity, setRecentActivity] = useState([]);
    const [courseProgressMap, setCourseProgressMap] = useState({});
    const [quizAttempts, setQuizAttempts] = useState([]);
    const [allQuizzes, setAllQuizzes] = useState([]);
    const email = localStorage.getItem('email');
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [lastQuiz, setLastQuiz] = useState(null);

    useEffect(() => {
        fetchData();
        fetchQuizAttempts();
    }, []);

    // Fetch all quizzes when quiz attempts are loaded
    useEffect(() => {
        console.log('📝 Quiz attempts state changed. Length:', quizAttempts.length);
        if (quizAttempts && quizAttempts.length > 0) {
            console.log('✅ Quiz attempts loaded, building quiz list...');
            fetchAllQuizzes();
        } else {
            console.log('⚠️ No quiz attempts loaded yet');
        }
    }, [quizAttempts]);

    // Refresh data when returning from quiz
    useEffect(() => {
        const fromQuiz = searchParams.get('from');
        console.log('URL param check - from:', fromQuiz);
        if (fromQuiz === 'quiz') {
            console.log('Quiz return detected, refreshing dashboard data...');
            fetchData();
            fetchQuizAttempts();
            // fetchAllQuizzes will be called automatically when courses update
            // Fetch last completed quiz to show in banner
            fetchLastCompletedQuiz();
        }
    }, [searchParams]);

    // Auto-refresh course progress every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            console.log('Auto-refreshing course progress...');
            if (courses && courses.length > 0) {
                refreshCourseProgress();
            }
            // Also check for any new quiz completions
            fetchLastCompletedQuiz();
        }, 5000); // 5 second interval

        return () => {
            clearInterval(interval);
        };
    }, []);

    // Log whenever courseProgressMap updates
    useEffect(() => {
        console.log('📊 courseProgressMap STATE UPDATED:', courseProgressMap);
        if (courses && courses.length > 0) {
            console.log('Course progress mapping:');
            courses.forEach(course => {
                const progress = courseProgressMap[course.id];
                console.log(`  Course ${course.id} (${course.title}): ${progress || 0}%`);
            });
        }
    }, [courseProgressMap]);

    // Log whenever courses update
    useEffect(() => {
        console.log('📚 COURSES STATE UPDATED:', courses);
    }, [courses]);

    async function fetchLastCompletedQuiz() {
        try {
            const res = await api.get(`/quizzes/completed?email=${email}`);
            console.log('Fetched all completed quizzes:', res.data);
            if (res.data && res.data.length > 0) {
                // Get the most recent completed quiz
                const mostRecent = res.data[0];
                const quizData = {
                    quizId: mostRecent.quiz?.id,
                    quizTitle: mostRecent.quiz?.title,
                    score: mostRecent.score,
                    isPassed: mostRecent.isPassed,
                    correctAnswers: mostRecent.correctAnswers,
                    totalQuestions: mostRecent.totalQuestions,
                    timeTakenMinutes: mostRecent.timeTakenMinutes,
                    passingScore: mostRecent.quiz?.passingScore,
                    manualEvaluationStatus: mostRecent.manualEvaluationStatus,
                    timestamp: new Date(mostRecent.completedAt).getTime()
                };
                console.log('Last completed quiz:', quizData);
                setLastQuiz(quizData);
            }
        } catch (err) {
            console.error('Error fetching completed quizzes:', err);
        }
    }

    async function fetchQuizAttempts() {
        try {
            const res = await api.get(`/quizzes/completed?email=${email}`);
            console.log('Fetched quiz attempts:', res.data);
            setQuizAttempts(res.data || []);
        } catch (err) {
            console.error('Error fetching quiz attempts:', err);
            setQuizAttempts([]);
        }
    }

    async function fetchAllQuizzes() {
        try {
            console.log('📚 Attempting to fetch all available quizzes...');
            
            // Try multiple potential endpoints
            const endpointsToTry = [
                `/quizzes/all`,
                `/quizzes/student/${email}`,
                `/quizzes/available?email=${email}`,
                `/quizzes`,
            ];
            
            for (const endpoint of endpointsToTry) {
                try {
                    console.log(`🔍 Trying endpoint: ${endpoint}`);
                    const res = await api.get(endpoint);
                    console.log(`✅ Success! Found ${res.data.length} quizzes from ${endpoint}`);
                    
                    // Enrich with any additional data from courses
                    const enrichedQuizzes = res.data.map(quiz => ({
                        ...quiz,
                        courseName: quiz.courseName || quiz.course?.title || 'Unknown Course',
                        topicName: quiz.topicName || quiz.topic?.name || quiz.topic?.title || 'Unknown Topic',
                        topicId: quiz.topicId || quiz.topic?.id
                    }));
                    
                    setAllQuizzes(enrichedQuizzes);
                    console.log('✅ Quiz list populated:', enrichedQuizzes);
                    return;
                } catch (err) {
                    console.log(`❌ ${endpoint} failed:`, err.response?.status, err.message);
                }
            }
            
            console.log('⚠️ All endpoints failed, falling back to extracting from quiz attempts');
            // Fallback: Extract from quiz attempts
            const quizzesMap = new Map();
            quizAttempts.forEach(attempt => {
                if (attempt.quiz && attempt.quiz.id) {
                    const quiz = attempt.quiz;
                    if (!quizzesMap.has(quiz.id)) {
                        quizzesMap.set(quiz.id, {
                            ...quiz,
                            courseName: quiz.courseName || 'Unknown Course',
                            topicName: quiz.topicName || 'Unknown Topic',
                            topicId: quiz.topicId || quiz.topic?.id
                        });
                    }
                }
            });
            
            const extractedQuizzes = Array.from(quizzesMap.values());
            console.log(`✅ Extracted ${extractedQuizzes.length} unique quizzes from attempts`);
            setAllQuizzes(extractedQuizzes);
        } catch (err) {
            console.error('❌ Error in fetchAllQuizzes:', err);
            setAllQuizzes([]);
        }
    }

    // Refresh only course progress (faster than full data load)
    async function refreshCourseProgress() {
        if (courses.length === 0) {
            console.log('No courses loaded yet, skipping progress refresh');
            return;
        }
        
        try {
            console.log('Refreshing course progress for', courses.length, 'courses');
            const progressMap = {};
            for (const course of courses) {
                try {
                    console.log(`  Fetching progress for course ${course.id} (${course.title})`);
                    const courseProgressRes = await api.get(`/progress/course/${course.id}?email=${email}`);
                    console.log(`    API Response for course ${course.id}:`, courseProgressRes.data);
                    const progress = courseProgressRes.data.overallCompletion || 0;
                    console.log(`    Extracted overallCompletion: ${progress}`);
                    progressMap[course.id] = progress;
                    console.log(`    ✓ Course ${course.id}: ${progress}%`);
                } catch (err) {
                    console.error(`  ✗ Error fetching progress for course ${course.id}:`, err);
                    console.error(`    Error message: ${err.message}`);
                    console.error(`    Error details:`, err.response?.data);
                    progressMap[course.id] = courseProgressMap[course.id] || 0; // Keep existing value
                }
            }
            console.log('Updated course progress map:', progressMap);
            console.log('About to call setCourseProgressMap...');
            setCourseProgressMap(progressMap);
            console.log('✅ setCourseProgressMap called with:', progressMap);
        } catch (err) {
            console.error('Error refreshing course progress:', err);
        }
    }

    async function fetchData() {
        try {
            console.log('=== Fetching all dashboard data ===');
            console.log('📧 Student email:', email);
            
            // Fetch only enrolled courses for the student
            const coursesRes = await api.get(`/courses/enrolled?email=${email}`);
            console.log('✅ Fetched', coursesRes.data.length, 'enrolled courses:', coursesRes.data.map(c => `${c.id}:${c.title}`));
            console.log('👉 About to call setCourses with:', coursesRes.data);
            setCourses(coursesRes.data);
            
            if (coursesRes.data.length === 0) {
                console.log('⚠️ No enrolled courses found for this student');
                console.log('💡 Ask your instructor to assign courses to you');
            }

            // Fetch student progress for each course and all courses
            const progressRes = await api.get(`/progress?email=${email}`);
            console.log('✅ Fetched student progress:', progressRes.data.length, 'records');
            setProgress(progressRes.data || []);

            // Fetch course progress for each course (completed quizzes / total quizzes)
            console.log('🔄 Fetching course progress for each course...');
            const progressMap = {};
            for (const course of coursesRes.data) {
                try {
                    console.log(`  📍 Course ${course.id} (${course.title}): Fetching progress...`);
                    const courseProgressRes = await api.get(`/progress/course/${course.id}?email=${email}`);
                    console.log(`    📨 API Response for course ${course.id}:`, courseProgressRes.data);
                    const progress = courseProgressRes.data.overallCompletion || 0;
                    console.log(`    ✓ Extracted progress: ${progress}%`);
                    progressMap[course.id] = progress;
                    console.log(`  ✅ Course ${course.id}: ${progress}% (from backend)`);
                } catch (err) {
                    console.error(`  ❌ Error fetching progress for course ${course.id}:`, err.message);
                    console.error(`    Full error:`, err.response?.data || err);
                    progressMap[course.id] = 0;
                }
            }
            console.log('📊 Final progress map:', progressMap);
            console.log('👉 About to call setCourseProgressMap with:', progressMap);
            setCourseProgressMap(progressMap);
            console.log('✅ setCourseProgressMap called successfully');

            // Fetch recent activity
            const recentRes = await api.get(`/progress/recent?email=${email}`);
            setRecentActivity(recentRes.data || []);

            // Fetch next suggestion for first enrolled course
            if (coursesRes.data.length > 0) {
                const courseId = coursesRes.data[0].id;
                setSuggestedCourseId(courseId);
                const suggestionRes = await api.get(`/progress/next-suggestion?email=${email}&courseId=${courseId}`);
                setNextSuggestion(suggestionRes.data);
            }
        } catch (err) {
            console.error('❌ Error fetching dashboard data:', err);
        }
    }

    function calculateOverallProgress() {
        if (courses.length === 0) return 0;
        const total = courses.reduce((sum, course) => sum + (courseProgressMap[course.id] || 0), 0);
        return Math.round(total / courses.length);
    }

    return (
        <div className="instructor-dashboard">
            <Sidebar active={activeMenu} onChange={setActiveMenu} role="student" onLogout={() => { localStorage.clear(); navigate('/'); }} />
            <div className="instructor-content">
                <div className="instructor-header">
                    <h1>Student Dashboard</h1>
                    <button 
                        className="analytics-quick-btn"
                        onClick={() => navigate('/student-analytics')}
                        style={{
                            padding: '10px 20px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.background = 'linear-gradient(135deg, #5a4fd9 0%, #6b3d99 100%)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                        }}
                    >
                        📊 View Analytics
                    </button>
                </div>

                {lastQuiz && (
                    <div className="alert" style={{
                        backgroundColor: lastQuiz.manualEvaluationStatus === 'PENDING' ? '#fff3cd' : (lastQuiz.isPassed ? '#d4edda' : '#f8d7da'),
                        borderLeft: `4px solid ${lastQuiz.manualEvaluationStatus === 'PENDING' ? '#ffc107' : (lastQuiz.isPassed ? '#28a745' : '#dc3545')}`,
                        padding: 'var(--spacing-lg)',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: 'var(--spacing-xl)'
                    }}>
                        <div style={{ fontWeight: 700, color: lastQuiz.manualEvaluationStatus === 'PENDING' ? '#856404' : (lastQuiz.isPassed ? '#155724' : '#721c24'), marginBottom: 'var(--spacing-xs)' }}>
                            {lastQuiz.manualEvaluationStatus === 'PENDING' 
                                ? '⏳ Quiz Awaiting Evaluation' 
                                : (lastQuiz.isPassed ? '✅ Quiz Completed' : '❌ Quiz Attempt Recorded')}
                        </div>
                        <div style={{ fontSize: 'var(--text-sm)', color: '#555' }}>
                            {lastQuiz.quizTitle ? `${lastQuiz.quizTitle}` : 'Quiz'}
                            {lastQuiz.manualEvaluationStatus === 'PENDING' 
                                ? ' - Pending instructor evaluation for short answer questions'
                                : ` - Score: ${lastQuiz.score}%`}
                        </div>
                        <button 
                            onClick={() => setLastQuiz(null)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(0,0,0,0.15)';
                            }}
                            style={{
                                marginTop: 'var(--spacing-sm)',
                                padding: 'var(--spacing-xs) var(--spacing-md)',
                                background: 'rgba(0,0,0,0.15)',
                                color: '#333',
                                border: 'none',
                                borderRadius: 'var(--radius-md)',
                                cursor: 'pointer',
                                fontWeight: '500'
                            }}
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* MY COURSES Section */}
                {activeMenu === 'courses' && (
                    <div className="menu-section">
                        <h3>My Courses</h3>
                        
                        {/* Overall Progress */}
                        <div className="list-item" style={{ marginBottom: 'var(--spacing-xl)', cursor: 'default' }}>
                            <h4 style={{ marginBottom: 'var(--spacing-md)' }}>Overall Progress</h4>
                            <div style={{ 
                                width: '100%', 
                                height: '30px', 
                                backgroundColor: 'var(--border)', 
                                borderRadius: 'var(--radius-full)', 
                                overflow: 'hidden',
                                position: 'relative'
                            }}>
                                <div style={{ 
                                    width: `${calculateOverallProgress()}%`, 
                                    height: '100%', 
                                    background: `linear-gradient(90deg, var(--primary), var(--secondary))`,
                                    transition: 'width 0.5s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontWeight: 'var(--font-bold)',
                                    fontSize: 'var(--text-sm)'
                                }}>
                                    {calculateOverallProgress()}%
                                </div>
                            </div>
                        </div>

                        {/* Recommended Course */}
                        {nextSuggestion && !nextSuggestion.completed && (
                            <div 
                                className="list-item" 
                                onClick={() => navigate(`/course/${suggestedCourseId}`)}
                                style={{ 
                                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
                                    color: 'white',
                                    marginBottom: 'var(--spacing-xl)',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.2)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <h3 style={{ 
                                    margin: '0 0 var(--spacing-sm) 0', 
                                    fontSize: 'var(--text-xl)',
                                    color: 'white',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                }}>
                                    🎯 Recommended Course
                                </h3>
                                <h4 style={{ 
                                    margin: '0 0 var(--spacing-sm) 0', 
                                    fontSize: 'var(--text-2xl)', 
                                    fontWeight: 'var(--font-bold)',
                                    color: 'white',
                                    textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                }}>
                                    {nextSuggestion.topic.title}
                                </h4>
                                <p style={{ 
                                    margin: '0', 
                                    color: 'white',
                                    fontSize: 'var(--text-base)',
                                    fontWeight: '500',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                }}>
                                    Click to continue your learning path with this recommended topic
                                </p>
                            </div>
                        )}

                        {/* Completion Badge */}
                        {nextSuggestion && nextSuggestion.completed && (
                            <div className="list-item" style={{ 
                                background: 'linear-gradient(135deg, var(--success), #10b981)', 
                                color: 'white', 
                                textAlign: 'center',
                                marginBottom: 'var(--spacing-xl)'
                            }}>
                                <h3 style={{ margin: '0', fontSize: 'var(--text-2xl)' }}>🎉 Congratulations!</h3>
                                <p style={{ margin: 'var(--spacing-md) 0 0 0', fontSize: 'var(--text-lg)' }}>
                                    You've completed all topics in this course!
                                </p>
                            </div>
                        )}

                        {/* Course Cards */}
                        <div className="list-section">
                            {courses.length === 0 ? (
                                <div className="list-item" style={{ 
                                    textAlign: 'center', 
                                    padding: 'var(--spacing-2xl)',
                                    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                                    border: '2px dashed #0ea5e9',
                                    cursor: 'default'
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: 'var(--spacing-md)' }}>📚</div>
                                    <h3 style={{ color: '#0369a1', marginBottom: 'var(--spacing-sm)' }}>No Courses Assigned Yet</h3>
                                    <p style={{ color: '#0c4a6e', marginBottom: 'var(--spacing-lg)' }}>
                                        You haven't been enrolled in any courses yet.
                                    </p>
                                    <p style={{ color: '#075985', fontSize: 'var(--text-sm)' }}>
                                        💡 Please contact your instructor to get assigned to courses.
                                    </p>
                                </div>
                            ) : (
                                courses.map(course => {
                                const avgCompletion = courseProgressMap[course.id] || 0;
                                const progressData = progress.find(p => p.course?.id === course.id);

                                return (
                                    <div key={course.id} className="list-item" onClick={() => navigate(`/course/${course.id}`)}>
                                        <div className="item-header">
                                            <h4 style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                                {course.title}
                                                {avgCompletion === 100 && (
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        width: '22px',
                                                        height: '22px',
                                                        borderRadius: 'var(--radius-full)',
                                                        background: 'var(--success)',
                                                        color: 'white',
                                                        fontSize: 'var(--text-sm)',
                                                        fontWeight: 'var(--font-bold)'
                                                    }}>
                                                        ✓
                                                    </span>
                                                )}
                                            </h4>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--spacing-md)' }}>
                                            {course.description}
                                        </p>
                                        
                                        {/* Progress Bar */}
                                        <div style={{ marginBottom: 'var(--spacing-md)' }}>
                                            <div style={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                marginBottom: 'var(--spacing-xs)',
                                                fontSize: 'var(--text-sm)',
                                                color: 'var(--text-secondary)'
                                            }}>
                                                <span>Progress</span>
                                                <span style={{ fontWeight: 'var(--font-bold)', color: 'var(--primary)' }}>
                                                    {avgCompletion}%
                                                </span>
                                            </div>
                                            <div style={{ 
                                                width: '100%', 
                                                height: '8px', 
                                                backgroundColor: 'var(--border)', 
                                                borderRadius: 'var(--radius-full)', 
                                                overflow: 'hidden'
                                            }}>
                                                <div style={{ 
                                                    width: `${avgCompletion}%`, 
                                                    height: '100%', 
                                                    background: `linear-gradient(90deg, var(--primary), var(--secondary))`,
                                                    transition: 'width 0.5s ease'
                                                }}></div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                                            <span className="badge badge-info">
                                                {course.difficultyLevel}
                                            </span>
                                            {progressData && progressData.averageQuizScore > 0 && (
                                                <span className="badge badge-warning">
                                                    📝 Avg Score: {progressData.averageQuizScore}%
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            }))}
                        </div>
                    </div>
                )}

                {/* PROGRESS Section */}
                {activeMenu === 'progress' && (
                    <div className="menu-section">
                        <h3>📈 My Progress</h3>
                        
                        {/* Overall Stats */}
                        <div className="list-item" style={{ marginBottom: 'var(--spacing-xl)', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white' }}>
                            <h4 style={{ color: 'white', marginBottom: 'var(--spacing-md)' }}>Overall Completion</h4>
                            <div style={{ fontSize: '48px', fontWeight: '700', marginBottom: 'var(--spacing-md)' }}>
                                {calculateOverallProgress()}%
                            </div>
                            <div style={{ 
                                width: '100%', 
                                height: '20px', 
                                backgroundColor: 'rgba(255,255,255,0.2)', 
                                borderRadius: 'var(--radius-full)', 
                                overflow: 'hidden'
                            }}>
                                <div style={{ 
                                    width: `${calculateOverallProgress()}%`, 
                                    height: '100%', 
                                    background: 'white',
                                    transition: 'width 0.5s ease'
                                }}></div>
                            </div>
                        </div>

                        {/* Course Progress Details */}
                        {courses.length > 0 && (
                            <>
                                <h4 style={{ marginBottom: 'var(--spacing-md)', color: '#1e293b' }}>Course Progress</h4>
                                <div className="list-section">
                                    {courses.map(course => {
                                        const avgCompletion = courseProgressMap[course.id] || 0;
                                        const progressData = progress.find(p => p.course?.id === course.id);
                                        
                                        return (
                                            <div key={course.id} className="list-item">
                                                <div className="item-header">
                                                    <h4>{course.title}</h4>
                                                    <span style={{ fontSize: '20px', fontWeight: '700', color: '#4f46e5' }}>
                                                        {avgCompletion}%
                                                    </span>
                                                </div>
                                                <div style={{ 
                                                    width: '100%', 
                                                    height: '10px', 
                                                    backgroundColor: '#e2e8f0', 
                                                    borderRadius: 'var(--radius-full)', 
                                                    overflow: 'hidden',
                                                    marginTop: 'var(--spacing-sm)'
                                                }}>
                                                    <div style={{ 
                                                        width: `${avgCompletion}%`, 
                                                        height: '100%', 
                                                        background: 'linear-gradient(90deg, #4f46e5, #7c3aed)',
                                                        transition: 'width 0.5s ease'
                                                    }}></div>
                                                </div>
                                                {progressData && progressData.averageQuizScore > 0 && (
                                                    <p style={{ margin: 'var(--spacing-sm) 0 0 0', fontSize: 'var(--text-sm)', color: '#64748b' }}>
                                                        📝 Average Quiz Score: <strong>{progressData.averageQuizScore}%</strong>
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {/* Recent Activity */}
                        {recentActivity.length > 0 && (
                            <>
                                <h4 style={{ marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-md)', color: '#1e293b' }}>Recent Activity</h4>
                                <div className="list-section">
                                    {recentActivity.map((activity, index) => (
                                        <div key={index} className="list-item">
                                            <div className="item-header">
                                                <h4>{activity.topic?.title || 'Unknown Topic'}</h4>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ 
                                                        fontSize: 'var(--text-xl)', 
                                                        fontWeight: 'var(--font-bold)', 
                                                        color: 'var(--primary)'
                                                    }}>
                                                        {activity.completionPercentage}%
                                                    </div>
                                                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                                                        {activity.timeSpentMinutes} min
                                                    </div>
                                                </div>
                                            </div>
                                            <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                                                {activity.course?.title || 'Unknown Course'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* MY QUIZZES Section */}
                {activeMenu === 'quizzes' && (
                    <div className="menu-section">
                        <h3>❓ My Quizzes</h3>
                        <p style={{ color: '#64748b', marginBottom: 'var(--spacing-lg)' }}>
                            Track your quiz progress. Complete unfinished quizzes and review your performance on completed ones.
                        </p>
                        

                        {/* Unfinished/Available Quizzes Section - Prioritized */}
                        <div style={{ marginBottom: '32px' }}>
                            <h4 style={{ 
                                color: '#1e293b', 
                                fontSize: '20px', 
                                fontWeight: '700',
                                marginBottom: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                🎯 Unfinished Quizzes ({allQuizzes.filter(q => !quizAttempts.some(a => a.quiz?.id === q.id)).length})
                            </h4>
                            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
                                These quizzes are available for you to complete. Start your learning journey!
                            </p>
                            
                            {/* Show loading if quizzes haven't loaded yet */}
                            {allQuizzes.length === 0 && courses.length > 0 ? (
                                <div className="list-item" style={{ 
                                    textAlign: 'center', 
                                    background: '#f0f9ff',
                                    border: '2px dashed #0ea5e9',
                                    cursor: 'default',
                                    padding: '30px'
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>⏳</div>
                                    <p style={{ color: '#0369a1', margin: 0, fontSize: '16px', fontWeight: '600' }}>
                                        Loading quizzes...
                                    </p>
                                </div>
                            ) : allQuizzes.filter(quiz => !quizAttempts.some(attempt => attempt.quiz?.id === quiz.id)).length === 0 ? (
                                <div className="list-item" style={{ 
                                    textAlign: 'center', 
                                    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                                    border: '2px solid #22c55e',
                                    cursor: 'default',
                                    padding: '30px'
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                                    <p style={{ color: '#15803d', margin: 0, fontSize: '16px', fontWeight: '600' }}>
                                        Great job! You've attempted all available quizzes.
                                    </p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {allQuizzes
                                        .filter(quiz => !quizAttempts.some(attempt => attempt.quiz?.id === quiz.id))
                                        .map((quiz, index) => (
                                            <div 
                                                key={quiz.id} 
                                                className="list-item"
                                                style={{
                                                    borderLeft: `6px solid ${
                                                        quiz.difficultyLevel === 'EASY' ? '#10b981' :
                                                        quiz.difficultyLevel === 'MEDIUM' ? '#f59e0b' :
                                                        '#ef4444'
                                                    }`,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.3s',
                                                    background: 'white',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                                    padding: '20px'
                                                }}
                                                onClick={() => navigate(`/courses/${quiz.topicId}`)}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.transform = 'translateX(8px)';
                                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.transform = 'translateX(0)';
                                                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                                                }}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                                                    <div style={{ flex: 1, minWidth: '250px' }}>
                                                        <h4 style={{ 
                                                            margin: '0 0 10px 0', 
                                                            color: '#0f172a',
                                                            fontSize: '18px',
                                                            fontWeight: '700'
                                                        }}>
                                                            {quiz.title}
                                                        </h4>
                                                        <div style={{ 
                                                            fontSize: '14px', 
                                                            color: '#475569',
                                                            marginBottom: '12px',
                                                            fontWeight: '500'
                                                        }}>
                                                            📚 {quiz.courseName} • 📖 {quiz.topicName}
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '14px', alignItems: 'center' }}>
                                                            <span style={{
                                                                padding: '6px 14px',
                                                                borderRadius: '16px',
                                                                background: quiz.difficultyLevel === 'EASY' ? '#d1fae5' :
                                                                            quiz.difficultyLevel === 'MEDIUM' ? '#fef3c7' : '#fee2e2',
                                                                color: quiz.difficultyLevel === 'EASY' ? '#065f46' :
                                                                       quiz.difficultyLevel === 'MEDIUM' ? '#92400e' : '#991b1b',
                                                                fontWeight: '700',
                                                                fontSize: '13px'
                                                            }}>
                                                                {quiz.difficultyLevel === 'EASY' ? '🟢 Easy' :
                                                                 quiz.difficultyLevel === 'MEDIUM' ? '🟡 Medium' : '🔴 Hard'}
                                                            </span>
                                                            <span style={{ color: '#1e293b', fontWeight: '600' }}>
                                                                📝 {quiz.questions?.length || 0} Questions
                                                            </span>
                                                            <span style={{ color: '#1e293b', fontWeight: '600' }}>
                                                                🎯 Passing: {quiz.passingScore}%
                                                            </span>
                                                            {quiz.timeLimit && (
                                                                <span style={{ color: '#1e293b', fontWeight: '600' }}>
                                                                    ⏱️ {quiz.timeLimit} min
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate(`/courses/${quiz.topicId}`);
                                                        }}
                                                        style={{
                                                            padding: '12px 24px',
                                                            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '10px',
                                                            cursor: 'pointer',
                                                            fontWeight: '700',
                                                            fontSize: '15px',
                                                            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.4)',
                                                            transition: 'all 0.3s',
                                                            whiteSpace: 'nowrap'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(79, 70, 229, 0.5)';
                                                            e.currentTarget.style.background = 'linear-gradient(135deg, #4338ca, #6d28d9)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.transform = 'translateY(0)';
                                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(79, 70, 229, 0.4)';
                                                            e.currentTarget.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
                                                        }}
                                                    >
                                                        ▶️ Start Quiz
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>

                        {/* Completed Quizzes Section */}
                        <div style={{ marginBottom: '32px' }}>
                            <h4 style={{ 
                                color: '#1e293b', 
                                fontSize: '18px', 
                                fontWeight: '700',
                                marginBottom: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                ✅ Completed Quizzes ({quizAttempts.length})
                            </h4>
                            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '16px' }}>
                                Review your quiz performance and track your learning progress.
                            </p>
                            {quizAttempts.length === 0 ? (
                                <div className="list-item" style={{ textAlign: 'center', background: '#f8fafc', cursor: 'default' }}>
                                    <p style={{ color: '#64748b', margin: 0 }}>
                                        📝 No quizzes completed yet. Start with the unfinished quizzes above!
                                    </p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                    {quizAttempts.map((attempt, index) => (
                                    <div 
                                        key={index} 
                                        className="list-item"
                                        style={{
                                            borderLeft: `4px solid ${
                                                attempt.manualEvaluationStatus === 'PENDING' 
                                                    ? '#ffc107' 
                                                    : attempt.isPassed 
                                                        ? '#10b981' 
                                                        : '#ef4444'
                                            }`,
                                            cursor: 'default'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                                            <div style={{ flex: 1, minWidth: '200px' }}>
                                                <h4 style={{ 
                                                    margin: '0 0 8px 0', 
                                                    color: '#1e293b',
                                                    fontSize: '16px'
                                                }}>
                                                    {attempt.quiz?.title || 'Quiz'}
                                                </h4>
                                                <div style={{ 
                                                    fontSize: '13px', 
                                                    color: '#64748b',
                                                    marginBottom: '8px'
                                                }}>
                                                    Completed: {new Date(attempt.completedAt).toLocaleDateString()} at {new Date(attempt.completedAt).toLocaleTimeString()}
                                                </div>
                                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '14px' }}>
                                                    <span>
                                                        <strong>Time:</strong> {attempt.timeTakenMinutes} min
                                                    </span>
                                                    <span>
                                                        <strong>Questions:</strong> {attempt.correctAnswers}/{attempt.totalQuestions}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <div style={{ textAlign: 'right' }}>
                                                {attempt.manualEvaluationStatus === 'PENDING' ? (
                                                    <div style={{
                                                        padding: '8px 16px',
                                                        backgroundColor: '#fff3cd',
                                                        border: '1px solid #ffc107',
                                                        borderRadius: '6px',
                                                        fontSize: '14px',
                                                        fontWeight: '600',
                                                        color: '#856404'
                                                    }}>
                                                        ⏳ Pending Evaluation
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div style={{
                                                            fontSize: '32px',
                                                            fontWeight: 'bold',
                                                            color: attempt.isPassed ? '#10b981' : '#ef4444',
                                                            marginBottom: '4px'
                                                        }}>
                                                            {attempt.score}%
                                                        </div>
                                                        <div style={{
                                                            fontSize: '14px',
                                                            fontWeight: '600',
                                                            color: attempt.isPassed ? '#10b981' : '#ef4444'
                                                        }}>
                                                            {attempt.isPassed ? '✅ Passed' : '❌ Failed'}
                                                        </div>
                                                        <div style={{
                                                            fontSize: '12px',
                                                            color: '#64748b',
                                                            marginTop: '4px'
                                                        }}>
                                                            Passing: {attempt.quiz?.passingScore}%
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        </div>
                        
                        <button
                            onClick={() => setActiveMenu('courses')}
                            style={{
                                marginTop: 'var(--spacing-lg)',
                                padding: '12px 24px',
                                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '14px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, #4338ca, #6d28d9)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, #4f46e5, #7c3aed)';
                            }}
                        >
                            📚 Browse Courses
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
