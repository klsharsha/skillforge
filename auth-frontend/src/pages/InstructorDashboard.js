import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";
import api from "../api";
import AIQuizGenerator from "../components/AIQuizGenerator";
import MaterialViewer from "../components/MaterialViewer";
import StudentList from "../components/StudentList";
import StudentStatistics from "../components/StudentStatistics";
import "./InstructorDashboard.css";

export default function InstructorDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(location.state?.activeMenu || "courses");
  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [pendingEvaluations, setPendingEvaluations] = useState([]);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [manualScores, setManualScores] = useState({});

  const [formData, setFormData] = useState({ name: "", description: "" });
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [studentEmail, setStudentEmail] = useState("");
  const [materialsByTopic, setMaterialsByTopic] = useState({});
  
  // Material form state
  const [materialForm, setMaterialForm] = useState({
    topicId: null,
    videoFile: null,
    pdfFile: null,
    externalLink: ""
  });
  const [expandedTopicMaterials, setExpandedTopicMaterials] = useState({});

  const handleLogout = () => {
    localStorage.clear();
    navigate("/", { replace: true });
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      console.log("Loading courses with token:", token ? "Present" : "Missing");
      
      const res = await api.get("/courses");
      console.log("Courses loaded successfully:", res.data);
      setCourses(res.data);
      // Auto-select first course and load topics for better UX after relogin
      if (res.data && res.data.length > 0) {
        const firstCourse = res.data[0];
        setSelectedCourse(firstCourse);
        await loadTopics(firstCourse.id);
      }
    } catch (err) {
      console.error("Error loading courses:", err.response?.status, err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to load courses");
    }
    setLoading(false);
  };

  const loadTopics = async (courseId) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/topics/course/${courseId}`);
      setTopics(res.data);
      // Fetch materials per topic via topic_id endpoint for accurate list
      const materialPromises = res.data.map(async (topic) => {
        try {
          const mRes = await api.get(`/api/topics/${topic.id}/materials`);
          return { topicId: topic.id, materials: mRes.data };
        } catch (e) {
          console.error("Error loading materials for topic", topic.id, e);
          return { topicId: topic.id, materials: [] };
        }
      });
      const materialResults = await Promise.all(materialPromises);
      const mapped = materialResults.reduce((acc, curr) => {
        acc[curr.topicId] = curr.materials;
        return acc;
      }, {});
      setMaterialsByTopic(mapped);
    } catch (err) {
      console.error("Error loading topics:", err);
      setError("Failed to load topics");
    }
    setLoading(false);
  };

  const loadMaterialsForTopic = async (topicId) => {
    try {
      const res = await api.get(`/api/topics/${topicId}/materials`);
      setMaterialsByTopic((prev) => ({ ...prev, [topicId]: res.data }));
    } catch (err) {
      console.error("Error loading materials for topic", topicId, err);
    }
  };

  const loadQuizzes = async (topicId) => {
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/topic/${topicId}`);
      setQuizzes(res.data);
    } catch (err) {
      console.error("Error loading quizzes:", err);
      setError("Failed to load quizzes");
    }
    setLoading(false);
  };

  const loadPendingEvaluations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/quizzes/pending-evaluations');
      setPendingEvaluations(res.data || []);
      console.log('Loaded pending evaluations:', res.data);
      if (!res.data || res.data.length === 0) {
        console.log('No pending evaluations found');
      }
    } catch (err) {
      console.error('Error loading pending evaluations:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.message || err.response?.data || 'Failed to load pending evaluations. Please ensure the backend is running and the database is up to date.';
      setError(errorMsg);
      toast.error(errorMsg);
      setPendingEvaluations([]);
    }
    setLoading(false);
  };

  const handleEvaluateSubmission = async (attemptId) => {
    try {
      const attempt = pendingEvaluations.find(a => a.id === attemptId);
      if (!attempt) return;
      
      // Fetch quiz details to get questions
      const quizRes = await api.get(`/quizzes/${attempt.quiz.id}`);
      const quiz = quizRes.data;
      
      setSelectedEvaluation({ ...attempt, quiz });
      
      // Initialize manual scores for SHORT_ANSWER questions
      const manualQuestions = quiz.questions.filter(q => q.requiresManualEvaluation);
      const initialScores = {};
      manualQuestions.forEach(q => {
        initialScores[q.id] = 0;
      });
      setManualScores(initialScores);
    } catch (err) {
      console.error('Error loading evaluation details:', err);
      toast.error('Failed to load quiz details');
    }
  };

  const handleSubmitEvaluation = async () => {
    if (!selectedEvaluation) return;
    
    try {
      // Calculate total manual score
      const totalManualScore = Object.values(manualScores).reduce((sum, score) => sum + Number(score), 0);
      const manualQuestions = selectedEvaluation.quiz.questions.filter(q => q.requiresManualEvaluation);
      const maxManualPoints = manualQuestions.reduce((sum, q) => sum + (q.points || 1), 0);
      
      // Calculate percentage for manual portion
      const manualPercentage = maxManualPoints > 0 ? (totalManualScore / maxManualPoints) * 100 : 0;
      
      // Combine with auto-graded score
      const autoGradedScore = selectedEvaluation.autoGradedScore || 0;
      const autoQuestions = selectedEvaluation.quiz.questions.filter(q => !q.requiresManualEvaluation);
      const totalQuestions = selectedEvaluation.quiz.questions.length;
      
      // Calculate weighted final score
      let finalScore;
      if (autoQuestions.length > 0 && manualQuestions.length > 0) {
        const autoWeight = autoQuestions.length / totalQuestions;
        const manualWeight = manualQuestions.length / totalQuestions;
        finalScore = Math.round((autoGradedScore * autoWeight) + (manualPercentage * manualWeight));
      } else if (manualQuestions.length > 0) {
        finalScore = Math.round(manualPercentage);
      } else {
        finalScore = autoGradedScore;
      }
      
      // Update the quiz attempt
      await api.put(`/quizzes/attempts/${selectedEvaluation.id}/evaluate`, {
        manualScore: totalManualScore,
        finalScore: finalScore,
        manualEvaluationStatus: 'COMPLETED',
        isPassed: finalScore >= (selectedEvaluation.quiz.passingScore || 70)
      });
      
      toast.success('Evaluation submitted successfully!');
      setSelectedEvaluation(null);
      setManualScores({});
      loadPendingEvaluations(); // Refresh the list
    } catch (err) {
      console.error('Error submitting evaluation:', err);
      toast.error('Failed to submit evaluation');
    }
  };

  useEffect(() => {
    if (activeMenu === 'evaluations') {
      loadPendingEvaluations();
    }
  }, [activeMenu]);

  const loadStudents = async (courseId) => {
    try {
      const res = await api.get(`/courses/${courseId}/students`);
      setAssignedStudents(res.data || []);
    } catch (err) {
      console.error("Error loading students:", err);
      setAssignedStudents([]);
    }
  };

  const handleAddMaterial = async (topicId) => {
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
      // Reload materials to show new materials
      await loadMaterialsForTopic(topicId);
    } catch (err) {
      console.error(err);
      alert("Failed to add material(s)");
    }
  };

  const handleRemoveMaterial = async (materialId) => {
    if (window.confirm("Are you sure you want to remove this material?")) {
      try {
        await api.delete(`/courses/materials/${materialId}`);
        alert("Material removed successfully!");
        if (selectedTopic) {
          await loadMaterialsForTopic(selectedTopic.id);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to remove material");
      }
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setSelectedTopic(null);
    setQuizzes([]);
    loadTopics(course.id);
    loadStudents(course.id);
    setActiveMenu("topics");
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
    loadQuizzes(topic.id);
    setActiveMenu("quizzes");
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.name,
        description: formData.description
      };
      const res = await api.post("/courses", payload);
      setCourses([...courses, res.data]);
      setFormData({ name: "", description: "" });
      setError("");
    } catch (err) {
      console.error("Error creating course:", err);
      setError("Failed to create course");
    }
  };

  const handleAssignStudent = async (e) => {
    e.preventDefault();
    if (!selectedCourse || !studentEmail) return;
    try {
      const response = await api.post(`/courses/${selectedCourse.id}/assign?email=${encodeURIComponent(studentEmail)}`);
      toast.success(response.data || "Student assigned successfully");
      setStudentEmail("");
      loadStudents(selectedCourse.id);
    } catch (err) {
      console.error("Error assigning student:", err);
      const errorMsg = err.response?.data || "Failed to assign student";
      toast.error(errorMsg);
      setError(errorMsg);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.name,
        course: { id: selectedCourse.id }
      };
      const res = await api.post("/api/topics", payload);
      setTopics([...topics, res.data]);
      setFormData({ name: "", description: "" });
      setError("");
    } catch (err) {
      console.error("Error creating topic:", err);
      setError("Failed to create topic");
    }
  };

  return (
    <div className="instructor-dashboard">
      <Sidebar active={activeMenu} onChange={setActiveMenu} role="instructor" onLogout={handleLogout} />

      <div className="instructor-content">
        <div className="instructor-header">
          <h2>Instructor Dashboard</h2>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button 
              className="analytics-quick-btn"
              onClick={() => navigate('/instructor-analytics')}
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
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              📊 View Analytics
            </button>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
        {error && <div className="error-message">{error}</div>}
        {loading && <div className="loading-message">Loading...</div>}

        {/* STUDENTS SECTION */}
        {activeMenu === "students" && (
          <div className="students-view">
            <div className="students-grid-layout">
              <div className="student-list-panel">
                <StudentList 
                  onSelectStudent={setSelectedStudent}
                  selectedStudent={selectedStudent}
                />
              </div>
              <div className="student-statistics-panel">
                <StudentStatistics student={selectedStudent} />
              </div>
            </div>
          </div>
        )}

        {/* COURSES */}
        {activeMenu === "courses" && (
          <div className="menu-section">
            <h3>Manage Courses</h3>
            <form onSubmit={handleCreateCourse} className="form-section">
              <input
                type="text"
                placeholder="Course Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
              <button type="submit">Create Course</button>
            </form>

            <div className="list-section">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="list-item"
                  onClick={() => handleCourseSelect(course)}
                >
                  <div className="item-header">
                    <h4>{course.title}</h4>
                  </div>
                  <p>{course.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TOPICS */}
        {activeMenu === "topics" && selectedCourse && (
          <div className="menu-section">
            <button
              onClick={() => setActiveMenu("courses")}
              className="back-btn"
              style={{
                background: 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)',
                color: 'white',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '700',
                marginBottom: '20px',
                boxShadow: '0 4px 12px rgba(108, 117, 125, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #5a6268 0%, #4e555b 100%)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(108, 117, 125, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(108, 117, 125, 0.3)';
              }}
            >
              ← Back to Courses
            </button>
            <h3>Topics in {selectedCourse.title}</h3>

            <div className="assign-section">
              <div className="assign-header">
                <h4>Assign Students</h4>
                <span className="assign-count">{assignedStudents.length} assigned</span>
              </div>
              <form className="assign-form" onSubmit={handleAssignStudent}>
                <input
                  type="email"
                  placeholder="Student email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  required
                />
                <button type="submit">Assign</button>
              </form>
              <div className="assign-list">
                {assignedStudents.length === 0 ? (
                  <p className="muted">No students assigned yet.</p>
                ) : (
                  assignedStudents.map((enrollment) => (
                    <div key={enrollment.id} className="assign-item">
                      <span>👤 {enrollment.studentEmail}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={handleCreateTopic} className="form-section">
              <input
                type="text"
                placeholder="Topic Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
              <button type="submit">Create Topic</button>
            </form>

            <div className="list-section">
              {topics.map((topic) => (
                <div key={topic.id} className="list-item">
                  <div className="item-header">
                    <h4>{topic.title}</h4>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button 
                        onClick={() => setExpandedTopicMaterials(prev => ({
                          ...prev,
                          [topic.id]: !prev[topic.id]
                        }))}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = '0.9';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = '1';
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: expandedTopicMaterials[topic.id] ? "#6f42c1" : "#17a2b8",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.85em",
                          fontWeight: "500"
                        }}
                      >
                        {expandedTopicMaterials[topic.id] ? "✕ Close" : "➕ Add Resources"}
                      </button>
                      <button
                        onClick={() => loadMaterialsForTopic(topic.id)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#0b5ed7";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#0d6efd";
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#0d6efd",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.85em"
                        }}
                      >
                        ↻ Refresh Materials
                      </button>
                      <button 
                        onClick={() => handleTopicSelect(topic)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#5a6268";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#6c757d";
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#6c757d",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.85em"
                        }}
                      >
                        View Quizzes
                      </button>
                    </div>
                  </div>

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
                        {materialForm.videoFile && materialForm.topicId === topic.id && <p style={{ fontSize: "0.8em", color: "#28a745", margin: "4px 0" }}>✓ {materialForm.videoFile.name}</p>}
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
                        {materialForm.pdfFile && materialForm.topicId === topic.id && <p style={{ fontSize: "0.8em", color: "#28a745", margin: "4px 0" }}>✓ {materialForm.pdfFile.name}</p>}
                      </div>

                      <div style={{ marginBottom: "12px" }}>
                        <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", fontSize: "0.9em" }}>
                          🔗 External Link (Optional)
                        </label>
                        <input
                          type="url"
                          placeholder="https://example.com"
                          value={materialForm.topicId === topic.id ? (materialForm.externalLink || "") : ""}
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
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#218838";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#28a745";
                        }}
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

                  {/* Materials Display Section */}
                  {materialsByTopic[topic.id] && materialsByTopic[topic.id].length > 0 && (
                    <div style={{ marginTop: "15px" }}>
                      <h5 style={{ color: "#495057", marginTop: "0", marginBottom: "12px" }}>📂 Materials:</h5>
                      {materialsByTopic[topic.id].map(material => (
                        <MaterialViewer 
                          key={material.id}
                          material={material}
                          topicId={topic.id}
                          onRemove={handleRemoveMaterial}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUIZZES */}
        {activeMenu === "quizzes" && selectedTopic && (
          <div className="menu-section">
            <button
              onClick={() => setActiveMenu("topics")}
              className="back-btn"
            >
              ← Back to Topics
            </button>
            <h3>Quizzes for {selectedTopic.title}</h3>

            {!showAIGenerator && (
              <button
                onClick={() => setShowAIGenerator(true)}
                className="generate-btn"
              >
                🤖 Generate AI Quiz
              </button>
            )}

            {showAIGenerator && (
              <AIQuizGenerator
                topicId={selectedTopic.id}
                topicTitle={selectedTopic.title}
                onQuizGenerated={() => {
                  loadQuizzes(selectedTopic.id);
                  setShowAIGenerator(false);
                }}
                onClose={() => setShowAIGenerator(false)}
              />
            )}

            <div className="quizzes-section">
              <h4>Created Quizzes</h4>
              {quizzes.length === 0 && <p>No quizzes created yet</p>}
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="quiz-item">
                  <div className="quiz-header">
                    <div>
                      <h5>{quiz.title}</h5>
                      <p>Difficulty: {quiz.difficultyLevel} · Passing: {quiz.passingScore}% {quiz.timeLimit ? `· ${quiz.timeLimit} mins` : ""}</p>
                      <p>Questions: {quiz.questions?.length || 0}</p>
                    </div>
                    <div className="quiz-actions">
                      <button 
                        onClick={() => navigate(`/quiz/manage/${quiz.id}`, { state: { topic: selectedTopic } })}
                        style={{ padding: "6px 10px", background: "#0b6efd", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={async () => {
                          if (window.confirm("Delete this quiz?")) {
                            try {
                              await api.delete(`/quizzes/${quiz.id}`);
                              loadQuizzes(selectedTopic.id);
                            } catch (err) {
                              console.error("Error deleting quiz:", err);
                              setError("Failed to delete quiz");
                            }
                          }
                        }}
                        style={{ padding: "6px 10px", background: "#e55353", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PENDING EVALUATIONS SECTION */}
        {activeMenu === "evaluations" && (
          <div className="menu-section">
            <h3>✅ Pending Manual Evaluations</h3>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              Review and grade short answer questions from student quiz submissions.
            </p>

            {!selectedEvaluation ? (
              <div className="list-section">
                {pendingEvaluations.length === 0 ? (
                  <div className="list-item" style={{ textAlign: 'center', background: '#f0fdf4', cursor: 'default' }}>
                    <div style={{ fontSize: '48px', marginBottom: '15px' }}>✓</div>
                    <h4 style={{ color: '#15803d', marginBottom: '8px' }}>All Caught Up!</h4>
                    <p style={{ color: '#166534', margin: 0 }}>
                      No pending evaluations at the moment.
                    </p>
                  </div>
                ) : (
                  pendingEvaluations.map(attempt => (
                    <div key={attempt.id} className="list-item" style={{ cursor: 'default' }}>
                      <div className="item-header">
                        <div>
                          <h4>{attempt.quiz?.title || 'Quiz'}</h4>
                          <p style={{ margin: '5px 0', fontSize: '14px', color: '#64748b' }}>
                            Student: <strong>{attempt.studentEmail}</strong>
                          </p>
                          <p style={{ margin: '5px 0', fontSize: '13px', color: '#64748b' }}>
                            Submitted: {new Date(attempt.completedAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleEvaluateSubmission(attempt.id)}
                          style={{
                            padding: '10px 20px',
                            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px'
                          }}
                        >
                          Evaluate
                        </button>
                      </div>
                      <div style={{ marginTop: '10px', display: 'flex', gap: '15px', fontSize: '13px' }}>
                        <span className="badge badge-warning">
                          ⏳ Pending
                        </span>
                        <span style={{ color: '#64748b' }}>
                          Questions: {attempt.totalQuestions}
                        </span>
                        <span style={{ color: '#64748b' }}>
                          Time: {attempt.timeTakenMinutes} min
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '2px solid #e2e8f0' }}>
                <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '2px solid #e2e8f0' }}>
                  <h3 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>
                    {selectedEvaluation.quiz?.title}
                  </h3>
                  <p style={{ margin: '0 0 5px 0', fontSize: '15px', color: '#64748b' }}>
                    Student: <strong>{selectedEvaluation.studentEmail}</strong>
                  </p>
                  <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                    Submitted: {new Date(selectedEvaluation.completedAt).toLocaleString()}
                  </p>
                </div>

                {selectedEvaluation.quiz?.questions
                  .filter(q => q.requiresManualEvaluation)
                  .map((question, index) => {
                    const studentAnswer = selectedEvaluation.studentAnswers?.[question.id] || 'No answer provided';
                    return (
                      <div key={question.id} style={{ 
                        marginBottom: '25px', 
                        padding: '20px', 
                        background: '#f8fafc',
                        borderRadius: '10px',
                        border: '2px solid #e2e8f0'
                      }}>
                        <div style={{ marginBottom: '15px' }}>
                          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                            Question {index + 1} • Max Points: {question.points || 1}
                          </div>
                          <h4 style={{ margin: '0 0 12px 0', color: '#1e293b', fontSize: '16px' }}>
                            {question.questionText}
                          </h4>
                        </div>

                        <div style={{ 
                          background: 'white', 
                          padding: '15px', 
                          borderRadius: '8px',
                          borderLeft: '4px solid #4f46e5',
                          marginBottom: '15px'
                        }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '8px' }}>
                            Student's Answer:
                          </div>
                          <div style={{ color: '#1e293b', lineHeight: '1.6' }}>
                            {studentAnswer}
                          </div>
                        </div>

                        {question.correctAnswer && (
                          <div style={{ 
                            background: '#f0fdf4', 
                            padding: '12px', 
                            borderRadius: '8px',
                            marginBottom: '15px',
                            fontSize: '13px'
                          }}>
                            <strong style={{ color: '#15803d' }}>Reference Answer:</strong>
                            <div style={{ color: '#166534', marginTop: '5px' }}>
                              {question.correctAnswer}
                            </div>
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <label style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b' }}>
                            Award Points:
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={question.points || 1}
                            value={manualScores[question.id] || 0}
                            onChange={(e) => setManualScores({
                              ...manualScores,
                              [question.id]: Math.min(Number(e.target.value), question.points || 1)
                            })}
                            style={{
                              padding: '8px 12px',
                              border: '2px solid #e2e8f0',
                              borderRadius: '8px',
                              width: '100px',
                              fontSize: '15px',
                              fontWeight: '600'
                            }}
                          />
                          <span style={{ color: '#64748b', fontSize: '14px' }}>
                            / {question.points || 1} points
                          </span>
                        </div>
                      </div>
                    );
                  })}

                <div style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  marginTop: '25px',
                  paddingTop: '20px',
                  borderTop: '2px solid #e2e8f0'
                }}>
                  <button
                    onClick={handleSubmitEvaluation}
                    style={{
                      padding: '12px 28px',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '700',
                      fontSize: '15px',
                      flex: 1
                    }}
                  >
                    ✓ Submit Evaluation
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEvaluation(null);
                      setManualScores({});
                    }}
                    style={{
                      padding: '12px 28px',
                      background: '#94a3b8',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '15px'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
