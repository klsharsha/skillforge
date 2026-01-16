import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import TopicManager from "./TopicManager";
import MaterialViewer from "./MaterialViewer";
import QuizComponent from "./QuizComponent";
import Sidebar from "./Sidebar";

function CourseDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [editingTopic, setEditingTopic] = useState(null);
    const [quizzesByTopic, setQuizzesByTopic] = useState({});
    const [selectedQuizId, setSelectedQuizId] = useState(null);
    const [selectedTopicId, setSelectedTopicId] = useState(null);
    const [completedQuizzes, setCompletedQuizzes] = useState({});
    const [newQuizForm, setNewQuizForm] = useState({
        topicId: null,
        title: "",
        description: "",
        difficultyLevel: "Beginner",
        passingScore: 70,
        timeLimit: ""
    });
    const [newQuestionForm, setNewQuestionForm] = useState({
        quizId: null,
        questionText: "",
        questionType: "MULTIPLE_CHOICE",
        options: ["", ""],
        correctAnswer: "",
        points: 1,
        categories: []
    });
    const [materialForm, setMaterialForm] = useState({
        topicId: null,
        videoFile: null,
        pdfFile: null,
        externalLink: ""
    });
    const [expandedTopicMaterials, setExpandedTopicMaterials] = useState({});
    const role = localStorage.getItem("role");

    useEffect(() => {
        fetchCourse();
        fetchCompletedQuizzes();
    }, [id]);

    async function fetchCompletedQuizzes() {
        const email = localStorage.getItem("email");
        if (!email) return;
        try {
            const res = await api.get(`/quizzes/completed?email=${encodeURIComponent(email)}`);
            const map = {};
            (res.data || []).forEach(attempt => {
                if (attempt.quiz?.id) map[attempt.quiz.id] = true;
            });
            setCompletedQuizzes(map);
        } catch (err) {
            console.error("Failed to load completed quizzes", err);
        }
    }

    async function fetchCourse() {
        try {
            const res = await api.get("/courses");
            const found = res.data.find(c => c.id === parseInt(id));
            setCourse(found);

            if (found?.topics) {
                found.topics.forEach(t => fetchQuizzesForTopic(t.id));
            }
        } catch (err) {
            console.error(err);
        }
    }

    function handleQuestionTypeChange(type) {
        if (type === "MULTIPLE_CHOICE") {
            const nonEmpty = sanitizeOptions(newQuestionForm.options);
            setNewQuestionForm({
                ...newQuestionForm,
                questionType: type,
                options: newQuestionForm.options.length ? newQuestionForm.options : ["", ""],
                correctAnswer: nonEmpty[0] || ""
            });
            return;
        }

        if (type === "TRUE_FALSE") {
            setNewQuestionForm({
                ...newQuestionForm,
                questionType: type,
                options: ["True", "False"],
                correctAnswer: "True"
            });
            return;
        }

        setNewQuestionForm({
            ...newQuestionForm,
            questionType: type,
            options: [],
            correctAnswer: ""
        });
    }

    async function fetchQuizzesForTopic(topicId) {
        try {
            const res = await api.get(`/quizzes/topic/${topicId}`);
            setQuizzesByTopic(prev => ({ ...prev, [topicId]: res.data }));
        } catch (err) {
            console.error("Failed to load quizzes", err);
        }
    }

    async function handleDeleteTopic(topicId) {
        if (window.confirm("Are you sure you want to delete this topic?")) {
            try {
                await api.delete(`/courses/topics/${topicId}`);
                alert("Topic deleted successfully!");
                fetchCourse();
            } catch (err) {
                console.error(err);
                alert("Failed to delete topic");
            }
        }
    }

    async function handleRemoveMaterial(materialId) {
        if (!window.confirm("Are you sure you want to remove this material?")) {
            return;
        }
        try {
            await api.delete(`/courses/materials/${materialId}`);
            alert("Material removed successfully!");
            fetchCourse();
        } catch (err) {
            console.error(err);
            alert("Failed to remove material");
        }
    }

    async function handleAddMaterial(topicId) {
        const { videoFile, pdfFile, externalLink } = materialForm;
        
        // Check if at least one material is provided
        if (!videoFile && !pdfFile && !externalLink.trim()) {
            alert("Please provide at least one material (video, PDF, or link)");
            return;
        }

        try {
            // Add video
            if (videoFile) {
                const formData = new FormData();
                formData.append("file", videoFile);
                await api.post(`/courses/topics/${topicId}/materials`, formData);
            }

            // Add PDF
            if (pdfFile) {
                const formData = new FormData();
                formData.append("file", pdfFile);
                await api.post(`/courses/topics/${topicId}/materials`, formData);
            }

            // Add external link
            if (externalLink.trim()) {
                await api.post(`/courses/topics/${topicId}/materials?url=${encodeURIComponent(externalLink)}&type=LINK`);
            }

            alert("Material(s) added successfully!");
            setMaterialForm({ topicId: null, videoFile: null, pdfFile: null, externalLink: "" });
            setExpandedTopicMaterials(prev => ({ ...prev, [topicId]: false }));
            fetchCourse();
        } catch (err) {
            console.error(err);
            alert("Failed to add material(s)");
        }
    }

    function handleEditTopic(topic) {
        setEditingTopic(topic);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleCancelEdit() {
        setEditingTopic(null);
    }

    function handleTopicUpdated() {
        fetchCourse();
        setEditingTopic(null);
    }

    async function handleCreateQuiz(e, topicId) {
        e.preventDefault();
        try {
            const payload = {
                title: newQuizForm.title,
                description: newQuizForm.description,
                difficultyLevel: newQuizForm.difficultyLevel,
                passingScore: Number(newQuizForm.passingScore) || 70,
                timeLimit: newQuizForm.timeLimit ? Number(newQuizForm.timeLimit) : null,
                topic: { id: topicId },
                questions: []
            };
            await api.post("/quizzes", payload);
            setNewQuizForm({
                topicId: null,
                title: "",
                description: "",
                difficultyLevel: "Beginner",
                passingScore: 70,
                timeLimit: ""
            });
            fetchQuizzesForTopic(topicId);
            alert("Quiz created");
        } catch (err) {
            console.error(err);
            alert("Failed to create quiz");
        }
    }

    function sanitizeOptions(options) {
        return options.map(o => o.trim()).filter(o => o !== "");
    }

    async function handleAddQuestion(e) {
        e.preventDefault();
        if (!newQuestionForm.quizId) {
            alert("Select a quiz first");
            return;
        }

        const trimmedOptions = newQuestionForm.questionType === "MULTIPLE_CHOICE"
            ? sanitizeOptions(newQuestionForm.options)
            : newQuestionForm.questionType === "TRUE_FALSE"
                ? ["True", "False"]
                : [];

        if (newQuestionForm.questionType === "MULTIPLE_CHOICE") {
            if (trimmedOptions.length < 2) {
                alert("Please provide at least two options.");
                return;
            }
            if (!trimmedOptions.includes(newQuestionForm.correctAnswer)) {
                alert("Correct answer must match one of the options.");
                return;
            }
        }

        if (newQuestionForm.questionType === "TRUE_FALSE" && !["True", "False"].includes(newQuestionForm.correctAnswer)) {
            alert("Correct answer must be True or False.");
            return;
        }

        const selectedCategories = (newQuestionForm.categories || []).filter(Boolean);
        if (selectedCategories.length === 0) {
            alert("Please select at least one category (Easy, Medium, Hard).");
            return;
        }

        try {
            const payload = {
                questionText: newQuestionForm.questionText,
                questionType: newQuestionForm.questionType,
                options: trimmedOptions,
                correctAnswer: newQuestionForm.correctAnswer,
                points: Number(newQuestionForm.points) || 1,
                categories: (newQuestionForm.categories || []).map(c => c.toUpperCase())
            };
            await api.post(`/quizzes/${newQuestionForm.quizId}/questions`, payload);
            setNewQuestionForm({
                quizId: newQuestionForm.quizId,
                questionText: "",
                questionType: "MULTIPLE_CHOICE",
                options: ["", ""],
                correctAnswer: "",
                points: 1,
                categories: []
            });
            const topicId = Object.entries(quizzesByTopic).find(([, list]) => list?.some(q => q.id === newQuestionForm.quizId))?.[0];
            if (topicId) fetchQuizzesForTopic(topicId);
            alert("Question added");
        } catch (err) {
            console.error(err);
            alert("Failed to add question");
        }
    }

    function renderQuizActions(topicId) {
        const quizzes = quizzesByTopic[topicId] || [];
        return (
            <div style={{ marginTop: "10px" }}>
                {quizzes.length === 0 ? (
                    <p style={{ color: "#777" }}>No quizzes yet.</p>
                ) : (
                    quizzes.map(quiz => (
                        <div key={quiz.id} style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "8px 0",
                            borderBottom: "1px solid #eee"
                        }}>
                            <div>
                                <div style={{ fontWeight: "bold", color: "#333", display: "flex", alignItems: "center", gap: "6px" }}>
                                    {quiz.title}
                                    {completedQuizzes[quiz.id] && (
                                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "18px", height: "18px", borderRadius: "50%", backgroundColor: "#28a745", color: "white", fontSize: "12px", fontWeight: "bold" }}>✓</span>
                                    )}
                                </div>
                                <div style={{ fontSize: "12px", color: "#666" }}>Difficulty: {quiz.difficultyLevel} · Passing: {quiz.passingScore}%</div>
                            </div>
                            <button
                                onClick={() => navigate(`/quiz/${quiz.id}?topicId=${topicId}&returnTo=/course/${id}`)}
                                style={{ padding: "6px 12px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                            >
                                Take Quiz
                            </button>
                        </div>
                    ))
                )}

                {(role === "INSTRUCTOR" || role === "ADMIN") && (
                    <form onSubmit={(e) => handleCreateQuiz(e, topicId)} style={{ marginTop: "12px", backgroundColor: "#f8f9fa", padding: "10px", borderRadius: "8px" }}>
                        <h5 style={{ margin: "0 0 8px 0" }}>Add Quiz</h5>
                        <input
                            value={newQuizForm.title}
                            onChange={(e) => setNewQuizForm({ ...newQuizForm, title: e.target.value })}
                            placeholder="Quiz title"
                            style={{ width: "100%", padding: "6px", marginBottom: "6px" }}
                            required
                        />
                        <input
                            value={newQuizForm.description}
                            onChange={(e) => setNewQuizForm({ ...newQuizForm, description: e.target.value })}
                            placeholder="Description"
                            style={{ width: "100%", padding: "6px", marginBottom: "6px" }}
                        />
                        <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
                            <select
                                value={newQuizForm.difficultyLevel}
                                onChange={(e) => setNewQuizForm({ ...newQuizForm, difficultyLevel: e.target.value })}
                                style={{ flex: 1, padding: "6px" }}
                            >
                                <option>Beginner</option>
                                <option>Intermediate</option>
                                <option>Advanced</option>
                            </select>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={newQuizForm.passingScore}
                                onChange={(e) => setNewQuizForm({ ...newQuizForm, passingScore: e.target.value })}
                                placeholder="Pass %"
                                style={{ width: "90px", padding: "6px" }}
                            />
                            <input
                                type="number"
                                min="0"
                                value={newQuizForm.timeLimit}
                                onChange={(e) => setNewQuizForm({ ...newQuizForm, timeLimit: e.target.value })}
                                placeholder="Time (min)"
                                style={{ width: "110px", padding: "6px" }}
                            />
                        </div>
                        <button type="submit" style={{ padding: "6px 12px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                            Save Quiz
                        </button>
                    </form>
                )}
            </div>
        );
    }

    if (!course) return <div>Loading...</div>;

    return (
        <div className="sf-layout">
            <Sidebar role={localStorage.getItem('role')} />
            <div className="sf-content" style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
            <button 
                onClick={() => navigate(-1)}
                style={{ 
                    padding: "10px 20px", 
                    backgroundColor: "#6c757d", 
                    color: "white", 
                    border: "none", 
                    borderRadius: "5px", 
                    cursor: "pointer", 
                    marginBottom: "20px",
                    fontSize: "14px",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                }}
            >
                ← Back
            </button>
            
            <div style={{ backgroundColor: "#f8f9fa", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
                <h2 style={{ color: "#333", margin: "0 0 10px 0" }}>{course.title}</h2>
                <p style={{ color: "#666" }}>{course.description}</p>
                <span style={{ display: "inline-block", marginTop: "10px", padding: "5px 10px", backgroundColor: "#e9ecef", borderRadius: "5px", fontSize: "0.9em" }}>
                    {course.difficultyLevel}
                </span>
                {(role === "INSTRUCTOR" || role === "ADMIN") && (
                    <div style={{ marginTop: "12px", display: "flex", gap: "12px" }}>
                        <button
                            onClick={() => navigate(`/course/${id}/quizzes`)}
                            style={{ 
                                padding: "10px 20px", 
                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", 
                                color: "white", 
                                border: "none", 
                                borderRadius: "6px", 
                                cursor: "pointer",
                                fontWeight: "600",
                                fontSize: "14px",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                            }}
                        >
                            📝 Manage Quizzes
                        </button>
                    </div>
                )}
            </div>

            {(role === "INSTRUCTOR" || role === "ADMIN") && (
                <TopicManager 
                    courseId={id} 
                    onTopicAdded={editingTopic ? handleTopicUpdated : fetchCourse}
                    editingTopic={editingTopic}
                    onCancelEdit={handleCancelEdit}
                />
            )}

            <div style={{ marginTop: "30px" }}>
                <h3 style={{ borderBottom: "2px solid #6f42c1", paddingBottom: "10px", color: "#6f42c1" }}>📚 Course Topics</h3>

                {course.topics && course.topics.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "20px" }}>
                        {course.topics.map((topic, index) => (
                            <div key={topic.id} style={{
                                padding: "20px",
                                border: "1px solid #ddd",
                                borderRadius: "8px",
                                backgroundColor: "#f9f9f9",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
                            }}>
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "15px"
                                }}>
                                    <h4 style={{ margin: "0", color: "#333", fontSize: "1.1em" }}>
                                        📌 {topic.title}
                                    </h4>
                                    {(role === "INSTRUCTOR" || role === "ADMIN") && (
                                        <div style={{ display: "flex", gap: "8px" }}>
                                            <button 
                                                onClick={() => setExpandedTopicMaterials(prev => ({
                                                    ...prev,
                                                    [topic.id]: !prev[topic.id]
                                                }))}
                                                style={{ padding: "6px 12px", fontSize: "0.85em", cursor: "pointer", backgroundColor: "#17a2b8", color: "white", border: "none", borderRadius: "4px" }}
                                            >
                                                ➕ Add Resources
                                            </button>
                                            <button 
                                                onClick={() => handleEditTopic(topic)}
                                                style={{ padding: "6px 12px", fontSize: "0.85em", cursor: "pointer", backgroundColor: "#6f42c1", color: "white", border: "none", borderRadius: "4px" }}
                                            >
                                                ✎ Edit
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteTopic(topic.id)}
                                                style={{ padding: "6px 12px", fontSize: "0.85em", cursor: "pointer", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px" }}
                                            >
                                                ✕ Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Materials Section */}
                                {topic.materials && topic.materials.length > 0 ? (
                                    <div style={{ marginBottom: "15px" }}>
                                        <h5 style={{ color: "#495057", marginTop: "0" }}>📂 Materials:</h5>
                                        {topic.materials.map(material => (
                                            <MaterialViewer 
                                                key={material.id}
                                                material={material}
                                                topicId={topic.id}
                                                onRemove={(role === "INSTRUCTOR" || role === "ADMIN") ? handleRemoveMaterial : null}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ 
                                        padding: "12px", 
                                        backgroundColor: "#e8f4f8", 
                                        borderRadius: "5px", 
                                        color: "#666",
                                        marginBottom: "15px",
                                        fontSize: "0.9em"
                                    }}>
                                        No materials added yet.
                                    </div>
                                )}

                                {/* Add Materials Section */}
                                {(role === "INSTRUCTOR" || role === "ADMIN") && (
                                    <div style={{ marginBottom: "15px" }}>
                                        <button
                                            onClick={() => setExpandedTopicMaterials(prev => ({
                                                ...prev,
                                                [topic.id]: !prev[topic.id]
                                            }))}
                                            style={{
                                                width: "100%",
                                                padding: "10px",
                                                backgroundColor: expandedTopicMaterials[topic.id] ? "#6f42c1" : "#e9ecef",
                                                color: expandedTopicMaterials[topic.id] ? "white" : "#333",
                                                border: "none",
                                                borderRadius: "5px",
                                                cursor: "pointer",
                                                fontSize: "0.9em",
                                                fontWeight: "500"
                                            }}
                                        >
                                            {expandedTopicMaterials[topic.id] ? "✕ Close" : "➕ Add Resources"}
                                        </button>

                                        {expandedTopicMaterials[topic.id] && (
                                            <div style={{
                                                marginTop: "12px",
                                                padding: "15px",
                                                backgroundColor: "#f0f0f0",
                                                borderRadius: "5px",
                                                border: "1px solid #ddd"
                                            }}>
                                                <div style={{ marginBottom: "12px" }}>
                                                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", fontSize: "0.9em" }}>
                                                        🎥 Video (Optional)
                                                    </label>
                                                    <input
                                                        type="file"
                                                        accept="video/*"
                                                        onChange={(e) => setMaterialForm({
                                                            ...materialForm,
                                                            topicId: topic.id,
                                                            videoFile: e.target.files[0]
                                                        })}
                                                        style={{ width: "100%", padding: "6px", fontSize: "0.85em" }}
                                                    />
                                                    {materialForm.videoFile && <p style={{ fontSize: "0.8em", color: "#28a745", margin: "4px 0" }}>✓ {materialForm.videoFile.name}</p>}
                                                </div>

                                                <div style={{ marginBottom: "12px" }}>
                                                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", fontSize: "0.9em" }}>
                                                        📄 PDF (Optional)
                                                    </label>
                                                    <input
                                                        type="file"
                                                        accept=".pdf"
                                                        onChange={(e) => setMaterialForm({
                                                            ...materialForm,
                                                            topicId: topic.id,
                                                            pdfFile: e.target.files[0]
                                                        })}
                                                        style={{ width: "100%", padding: "6px", fontSize: "0.85em" }}
                                                    />
                                                    {materialForm.pdfFile && <p style={{ fontSize: "0.8em", color: "#28a745", margin: "4px 0" }}>✓ {materialForm.pdfFile.name}</p>}
                                                </div>

                                                <div style={{ marginBottom: "12px" }}>
                                                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", fontSize: "0.9em" }}>
                                                        🔗 External Link (Optional)
                                                    </label>
                                                    <input
                                                        type="url"
                                                        placeholder="https://example.com"
                                                        value={materialForm.externalLink || ""}
                                                        onChange={(e) => setMaterialForm({
                                                            ...materialForm,
                                                            topicId: topic.id,
                                                            externalLink: e.target.value
                                                        })}
                                                        style={{ width: "100%", padding: "8px", fontSize: "0.85em", borderRadius: "4px", border: "1px solid #ddd" }}
                                                    />
                                                </div>

                                                <button
                                                    onClick={() => handleAddMaterial(topic.id)}
                                                    style={{
                                                        width: "100%",
                                                        padding: "10px",
                                                        backgroundColor: "#28a745",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontWeight: "500",
                                                        fontSize: "0.9em"
                                                    }}
                                                >
                                                    ✓ Add Materials
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {/* Quizzes Section */}
                                <div style={{ borderTop: "1px solid #ddd", paddingTop: "15px" }}>
                                    {renderQuizActions(topic.id)}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: "#777", fontStyle: "italic" }}>No topics yet.</p>
                )}
            </div>
            {selectedQuizId && (
                <div style={{ marginTop: "24px", padding: "16px", backgroundColor: "#fff", borderRadius: "8px", boxShadow: "0 1px 6px rgba(0,0,0,0.08)" }}>
                    <h3 style={{ marginTop: 0 }}>Quiz</h3>
                    <QuizComponent
                        quizId={selectedQuizId}
                        topicId={selectedTopicId}
                        onClose={() => setSelectedQuizId(null)}
                        onComplete={(res) => {
                            if (res?.isPassed && selectedQuizId) {
                                setCompletedQuizzes(prev => ({ ...prev, [selectedQuizId]: true }));
                                fetchCompletedQuizzes();
                            }
                            try {
                                const payload = {
                                    quizId: selectedQuizId,
                                    topicId: selectedTopicId,
                                    score: res?.score,
                                    isPassed: res?.isPassed,
                                    correctAnswers: res?.correctAnswers,
                                    totalQuestions: res?.totalQuestions,
                                    timeTakenMinutes: res?.timeTakenMinutes,
                                    timestamp: Date.now()
                                };
                                sessionStorage.setItem('lastQuizResult', JSON.stringify(payload));
                            } catch (_) {}
                            navigate('/dashboard?from=quiz');
                        }}
                    />
                </div>
            )}

            {(role === "INSTRUCTOR" || role === "ADMIN") && (
                <div style={{ marginTop: "24px", padding: "16px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                    <h3 style={{ marginTop: 0 }}>Add Question</h3>
                    <form onSubmit={handleAddQuestion}>
                        <div style={{ display: "flex", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
                            <select
                                value={newQuestionForm.quizId || ""}
                                onChange={(e) => setNewQuestionForm({ ...newQuestionForm, quizId: e.target.value ? parseInt(e.target.value) : null })}
                                required
                                style={{ minWidth: "220px", padding: "8px" }}
                            >
                                <option value="">Select quiz</option>
                                {Object.entries(quizzesByTopic).flatMap(([, list]) => list || []).map(q => (
                                    <option key={q.id} value={q.id}>{q.title}</option>
                                ))}
                            </select>
                            <select
                                value={newQuestionForm.questionType}
                                onChange={(e) => handleQuestionTypeChange(e.target.value)}
                                style={{ minWidth: "180px", padding: "8px" }}
                            >
                                <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                                <option value="TRUE_FALSE">True / False</option>
                                <option value="SHORT_ANSWER">Short Answer</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                value={newQuestionForm.points}
                                onChange={(e) => setNewQuestionForm({ ...newQuestionForm, points: e.target.value })}
                                placeholder="Points"
                                style={{ width: "80px", padding: "8px" }}
                            />
                        </div>
                        <textarea
                            value={newQuestionForm.questionText}
                            onChange={(e) => setNewQuestionForm({ ...newQuestionForm, questionText: e.target.value })}
                            placeholder="Question text"
                            rows="3"
                            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
                            required
                        />
                        {newQuestionForm.questionType === "MULTIPLE_CHOICE" && (
                            <div style={{ marginBottom: "10px" }}>
                                {newQuestionForm.options.map((opt, idx) => (
                                    <input
                                        key={idx}
                                        value={opt}
                                        onChange={(e) => {
                                            const updated = [...newQuestionForm.options];
                                            updated[idx] = e.target.value;
                                            const nonEmpty = sanitizeOptions(updated);
                                            const corrected = nonEmpty.includes(newQuestionForm.correctAnswer) ? newQuestionForm.correctAnswer : (nonEmpty[0] || "");
                                            setNewQuestionForm({ ...newQuestionForm, options: updated, correctAnswer: corrected });
                                        }}
                                        placeholder={`Option ${idx + 1}`}
                                        style={{ width: "100%", padding: "8px", marginBottom: "6px" }}
                                    />
                                ))}
                                <button
                                    type="button"
                                    onClick={() => setNewQuestionForm({ ...newQuestionForm, options: [...newQuestionForm.options, ""] })}
                                    style={{ padding: "6px 10px", marginRight: "6px" }}
                                >
                                    + Option
                                </button>
                                {newQuestionForm.options.length > 2 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const updated = newQuestionForm.options.slice(0, -1);
                                            const nonEmpty = sanitizeOptions(updated);
                                            const corrected = nonEmpty.includes(newQuestionForm.correctAnswer) ? newQuestionForm.correctAnswer : (nonEmpty[0] || "");
                                            setNewQuestionForm({ ...newQuestionForm, options: updated, correctAnswer: corrected });
                                        }}
                                        style={{ padding: "6px 10px" }}
                                    >
                                        - Option
                                    </button>
                                )}
                            </div>
                        )}
                        <div style={{ marginBottom: "10px" }}>
                            <div style={{ marginBottom: "6px", fontWeight: 600 }}>Categories</div>
                            {["Easy", "Medium", "Hard"].map(cat => {
                                const upper = cat.toUpperCase();
                                const checked = newQuestionForm.categories?.includes(upper) || false;
                                return (
                                    <label key={cat} style={{ marginRight: "12px", fontSize: "14px" }}>
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={(e) => {
                                                const current = new Set(newQuestionForm.categories || []);
                                                if (e.target.checked) current.add(upper); else current.delete(upper);
                                                setNewQuestionForm({ ...newQuestionForm, categories: Array.from(current) });
                                            }}
                                            style={{ marginRight: "6px" }}
                                        />
                                        {cat}
                                    </label>
                                );
                            })}
                        </div>
                        {newQuestionForm.questionType === "MULTIPLE_CHOICE" && (
                            <select
                                value={newQuestionForm.correctAnswer}
                                onChange={(e) => setNewQuestionForm({ ...newQuestionForm, correctAnswer: e.target.value })}
                                style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                                required
                            >
                                <option value="" disabled>Select correct option</option>
                                {sanitizeOptions(newQuestionForm.options).map((opt, idx) => (
                                    <option key={idx} value={opt}>{opt}</option>
                                ))}
                            </select>
                        )}
                        {newQuestionForm.questionType === "TRUE_FALSE" && (
                            <select
                                value={newQuestionForm.correctAnswer}
                                onChange={(e) => setNewQuestionForm({ ...newQuestionForm, correctAnswer: e.target.value })}
                                style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                                required
                            >
                                <option value="True">True</option>
                                <option value="False">False</option>
                            </select>
                        )}
                        {newQuestionForm.questionType === "SHORT_ANSWER" && (
                            <input
                                value={newQuestionForm.correctAnswer}
                                onChange={(e) => setNewQuestionForm({ ...newQuestionForm, correctAnswer: e.target.value })}
                                placeholder="Correct answer"
                                style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                                required
                            />
                        )}
                        <button type="submit" style={{ padding: "8px 14px", backgroundColor: "#6f42c1", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                            Save Question
                        </button>
                    </form>
                </div>
            )}
            </div>
        </div>
    );
}

export default CourseDetails;
