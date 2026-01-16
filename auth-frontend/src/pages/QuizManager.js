import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import QuizEditModal from "../components/QuizEditModal";
import QuizEditForm from "../components/QuizEditForm";

function QuizManager() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const [quiz, setQuiz] = useState(null);
  const [quizzesByTopic, setQuizzesByTopic] = useState({});
  const [quizDetails, setQuizDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddQuestion, setShowAddQuestion] = useState({});
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [editingQuizForModal, setEditingQuizForModal] = useState(null);
  const [newQuestionForm, setNewQuestionForm] = useState({
    quizId: null,
    questionText: "",
    questionType: "MULTIPLE_CHOICE",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    points: 1,
    categories: []
  });

  useEffect(() => {
    loadQuizData();
  }, [quizId]);

  async function loadQuizData() {
    setLoading(true);
    setError("");
    try {
      // Load the quiz data
      const quizRes = await api.get(`/quizzes/${quizId}`);
      setQuiz(quizRes.data);
      
      // Load questions for this quiz
      toggleQuestions(quizRes.data.id);
    } catch (err) {
      console.error("Failed to load quiz", err);
      setError("Could not load quiz data");
    } finally {
      setLoading(false);
    }
  }

  async function loadQuizzesForTopic(topicId) {
    try {
      const res = await api.get(`/quizzes/topic/${topicId}`);
      setQuizzesByTopic((prev) => ({ ...prev, [topicId]: res.data }));
    } catch (err) {
      console.error("Failed to load quizzes", err);
      setError("Could not load quizzes");
    }
  }

  function startEdit(quiz, topicId) {
    setEditingQuizForModal(quiz);
  }

  function cancelEdit() {
    setEditingQuizForModal(null);
  }

  async function updateQuiz(quizId, payload) {
    try {
      await api.put(`/quizzes/${quizId}`, payload);
      
      // Find the topic for this quiz
      const topicId = Object.keys(quizzesByTopic).find(tid => 
        quizzesByTopic[tid].some(q => q.id === quizId)
      );
      
      if (topicId) {
        await loadQuizzesForTopic(topicId);
      }
      
      setEditingQuizForModal(null);
      alert("Quiz updated successfully!");
    } catch (err) {
      console.error("Failed to update quiz", err);
      alert(err.response?.data?.message || "Could not update quiz");
    }
  }

  async function deleteQuiz(quizId, topicId) {
    if (!window.confirm("Delete this quiz?")) return;
    try {
      await api.delete(`/quizzes/${quizId}`);
      await loadQuizzesForTopic(topicId);
    } catch (err) {
      console.error("Failed to delete quiz", err);
      alert("Could not delete quiz");
    }
  }
  // Keeping deleteQuiz function for potential future use
  // eslint-disable-next-line no-unused-vars

  async function toggleQuestions(quizId) {
    if (quizDetails[quizId]) {
      const updated = { ...quizDetails };
      delete updated[quizId];
      setQuizDetails(updated);
      return;
    }
    await loadQuizDetails(quizId);
  }

  async function loadQuizDetails(quizId) {
    try {
      const res = await api.get(`/quizzes/${quizId}`);
      setQuizDetails((prev) => ({ ...prev, [quizId]: res.data }));
    } catch (err) {
      console.error("Failed to load quiz details", err);
      alert("Could not load questions");
    }
  }

  async function deleteQuestion(quizId, questionId, topicId) {
    if (!window.confirm("Delete this question?")) return;
    try {
      await api.delete(`/quizzes/${quizId}/questions/${questionId}`);
      await loadQuizDetails(quizId);
      alert("Question deleted successfully");
    } catch (err) {
      console.error("Failed to delete question", err);
      alert("Could not delete question");
    }
  }

  function openEditQuestion(question, quizId) {
    setEditingQuestion(question);
    setEditingQuizId(quizId);
  }

  function closeEditQuestion() {
    setEditingQuestion(null);
    setEditingQuizId(null);
  }

  async function handleSaveQuestion(questionId, updatedData) {
    try {
      await api.put(`/quizzes/${editingQuizId}/questions/${questionId}`, updatedData);
      await loadQuizDetails(editingQuizId);
      
      // Find the topic ID for this quiz to refresh it
      const topicId = Object.keys(quizzesByTopic).find(tid => 
        quizzesByTopic[tid].some(q => q.id === editingQuizId)
      );
      if (topicId) {
        await loadQuizzesForTopic(topicId);
      }
      
      closeEditQuestion();
      alert("Question updated successfully");
    } catch (err) {
      console.error("Failed to update question", err);
      alert(err.response?.data || "Could not update question");
    }
  }

  function toggleAddQuestion(quizId) {
    setShowAddQuestion(prev => ({
      ...prev,
      [quizId]: !prev[quizId]
    }));
    if (!showAddQuestion[quizId]) {
      setNewQuestionForm({
        quizId,
        questionText: "",
        questionType: "MULTIPLE_CHOICE",
        options: ["", "", "", ""],
        correctAnswer: "",
        explanation: "",
        points: 1,
        categories: ["MEDIUM"]
      });
    }
  }

  function handleQuestionFormChange(e) {
    const { name, value } = e.target;
    setNewQuestionForm(prev => ({
      ...prev,
      [name]: value
    }));
  }

  function handleOptionChange(index, value) {
    const newOptions = [...newQuestionForm.options];
    newOptions[index] = value;
    setNewQuestionForm(prev => ({
      ...prev,
      options: newOptions
    }));
  }

  function handleCategoryToggle(category) {
    const categories = newQuestionForm.categories || [];
    if (categories.includes(category)) {
      setNewQuestionForm(prev => ({
        ...prev,
        categories: categories.filter(c => c !== category)
      }));
    } else {
      setNewQuestionForm(prev => ({
        ...prev,
        categories: [...categories, category]
      }));
    }
  }

  async function handleAddQuestion(e, topicId) {
    e.preventDefault();
    const { quizId, questionText, questionType, options, correctAnswer, explanation, points, categories } = newQuestionForm;

    // Validation for non-short-answer questions
    if (questionType !== 'SHORT_ANSWER') {
      const trimmedOptions = options.map(o => o.trim()).filter(o => o);
      if (trimmedOptions.length < 2) {
        alert("Please provide at least 2 options");
        return;
      }

      if (!trimmedOptions.includes(correctAnswer.trim())) {
        alert("Correct answer must match one of the options");
        return;
      }
    }

    if (!categories || categories.length === 0) {
      alert("Please select at least one category");
      return;
    }

    try {
      const payload = {
        questionText: questionText.trim(),
        questionType: questionType,
        explanation: explanation.trim(),
        points: parseInt(points) || 1,
        categories,
        requiresManualEvaluation: questionType === 'SHORT_ANSWER'
      };

      // Only include options and correctAnswer for non-short-answer questions
      if (questionType !== 'SHORT_ANSWER') {
        const trimmedOptions = options.map(o => o.trim()).filter(o => o);
        payload.options = trimmedOptions;
        payload.correctAnswer = correctAnswer.trim();
      } else {
        payload.options = [];
        payload.correctAnswer = '';
      }

      await api.post(`/quizzes/${quizId}/questions`, payload);
      setShowAddQuestion(prev => ({ ...prev, [quizId]: false }));
      setNewQuestionForm({
        quizId: null,
        questionText: "",
        questionType: "MULTIPLE_CHOICE",
        options: ["", "", "", ""],
        correctAnswer: "",
        explanation: "",
        points: 1,
        categories: []
      });
      await loadQuizDetails(quizId);
      alert("Question added successfully");
    } catch (err) {
      console.error("Failed to add question", err);
      alert(err.response?.data || "Could not add question");
    }
  }

  if (role !== "INSTRUCTOR" && role !== "ADMIN") {
    return (
      <div style={{ padding: "16px" }}>
        <p>You do not have access to manage quizzes.</p>
        <button onClick={() => navigate(-1)} style={{ padding: "8px 12px", cursor: "pointer" }}>Back</button>
      </div>
    );
  }

  if (loading) return <p style={{ padding: "16px" }}>Loading quiz...</p>;
  if (error) return <p style={{ padding: "16px", color: "red" }}>{error}</p>;
  if (!quiz) return <p style={{ padding: "16px", color: "red" }}>Quiz not found</p>;

  return (
    <div style={{ maxWidth: "980px", margin: "0 auto", padding: "16px" }}>
      <button
        onClick={() => navigate(-1)}
        style={{ marginBottom: "12px", padding: "8px 12px", cursor: "pointer" }}
      >
        Back
      </button>

      <h2 style={{ marginBottom: "4px" }}>{quiz.title}</h2>
      <p style={{ color: "#555" }}>Edit quiz questions and settings</p>

      {editingQuizForModal && (
        <QuizEditForm
          quiz={editingQuizForModal}
          onSave={updateQuiz}
          onCancel={cancelEdit}
        />
      )}

      {/* Single Quiz Editor */}
      <div style={{ border: "1px solid #e5e5e5", borderRadius: "8px", padding: "16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div>
            <h3 style={{ margin: 0 }}>{quiz.title}</h3>
            <p style={{ margin: "4px 0", fontSize: "14px", color: "#666" }}>
              Difficulty: {quiz.difficultyLevel} · Passing: {quiz.passingScore}% {quiz.timeLimit ? `· ${quiz.timeLimit} mins` : ""}
            </p>
          </div>
          <button
            onClick={() => startEdit(quiz, null)}
            style={{ padding: "8px 16px", background: "#0b6efd", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}
          >
            ✏️ Edit Settings
          </button>
        </div>

        {/* Questions Section */}
        <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #e5e5e5" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h4 style={{ margin: 0 }}>Questions ({quizDetails[quiz.id]?.questions?.length || 0})</h4>
            <button
              onClick={() => toggleAddQuestion(quiz.id)}
              style={{
                padding: "6px 12px",
                background: showAddQuestion[quiz.id] ? "#ccc" : "#28a745",
                color: showAddQuestion[quiz.id] ? "#333" : "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px"
              }}
            >
              {showAddQuestion[quiz.id] ? "✕ Cancel" : "+ Add Question"}
            </button>
          </div>

          {showAddQuestion[quiz.id] && (
            <form onSubmit={(e) => handleAddQuestion(e, null)} style={{ background: "#f9f9f9", padding: "12px", borderRadius: "6px", marginBottom: "12px" }}>
              <h6 style={{ marginTop: 0, marginBottom: "12px" }}>New Question</h6>
              
              <div style={{ marginBottom: "10px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                  Question Type <span style={{ color: "red" }}>*</span>
                </label>
                <select
                  name="questionType"
                  value={newQuestionForm.questionType}
                  onChange={handleQuestionFormChange}
                  style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                >
                  <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                  <option value="TRUE_FALSE">True/False</option>
                  <option value="SHORT_ANSWER">Short Answer (Manual Evaluation)</option>
                </select>
              </div>

              {newQuestionForm.questionType === 'SHORT_ANSWER' && (
                <div style={{ padding: '10px', backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '6px', marginBottom: '12px', fontSize: '13px' }}>
                  <strong>📝 Short Answer Question:</strong> Students will type their answer. 
                  This question requires manual evaluation by the instructor.
                </div>
              )}

              <div style={{ marginBottom: "10px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                  Question Text <span style={{ color: "red" }}>*</span>
                </label>
                <textarea
                  name="questionText"
                  value={newQuestionForm.questionText}
                  onChange={handleQuestionFormChange}
                  placeholder="Enter your question..."
                  required
                  style={{ width: "100%", padding: "8px", minHeight: "60px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                />
              </div>

              {newQuestionForm.questionType !== 'SHORT_ANSWER' && (
                <>
                  <div style={{ marginBottom: "10px" }}>
                    <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                      Options <span style={{ color: "red" }}>*</span> (minimum 2)
                    </label>
                    {newQuestionForm.options.map((opt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        style={{ width: "100%", padding: "6px", marginBottom: "6px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                      />
                    ))}
                  </div>

                  <div style={{ marginBottom: "10px" }}>
                    <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                      Correct Answer <span style={{ color: "red" }}>*</span>
                    </label>
                    <select
                      name="correctAnswer"
                      value={newQuestionForm.correctAnswer}
                      onChange={handleQuestionFormChange}
                      required={newQuestionForm.questionType !== 'SHORT_ANSWER'}
                      style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                    >
                      <option value="">-- Select Correct Answer --</option>
                      {newQuestionForm.options.filter(o => o.trim()).map((opt, idx) => (
                        <option key={idx} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div style={{ marginBottom: "10px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                  Explanation
                </label>
                <textarea
                  name="explanation"
                  value={newQuestionForm.explanation}
                  onChange={handleQuestionFormChange}
                  placeholder="Explain why this is the correct answer..."
                  style={{ width: "100%", padding: "8px", minHeight: "50px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", marginBottom: "10px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>Points</label>
                  <input
                    type="number"
                    name="points"
                    value={newQuestionForm.points}
                    onChange={handleQuestionFormChange}
                    min="1"
                    style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", fontSize: "13px" }}
                  />
                </div>
                <div style={{ flex: 2 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: 500 }}>
                    Difficulty <span style={{ color: "red" }}>*</span>
                  </label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {["EASY", "MEDIUM", "HARD"].map(cat => (
                      <label key={cat} style={{ display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={(newQuestionForm.categories || []).includes(cat)}
                          onChange={() => handleCategoryToggle(cat)}
                        />
                        <span style={{ fontSize: "13px" }}>{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={() => toggleAddQuestion(quiz.id)}
                  style={{ padding: "8px 12px", background: "#ccc", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: "8px 12px", background: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "13px" }}
                >
                  Add Question
                </button>
              </div>
            </form>
          )}

          {quizDetails[quiz.id]?.questions?.length ? (
            quizDetails[quiz.id].questions.map((q) => (
              <div key={q.id} style={{ padding: "8px", marginBottom: "8px", background: "white", border: "1px solid #eee", borderRadius: "4px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, marginBottom: "4px" }}>{q.questionText}</div>
                    <div style={{ fontSize: "12px", color: "#666", marginBottom: "6px" }}>
                      Type: {q.questionType} · Points: {q.points} · Categories: {(q.categories || []).join(", ")}
                    </div>
                    {q.options && q.options.length > 0 && (
                      <div style={{ fontSize: "12px", color: "#555" }}>
                        <strong>Options:</strong> {q.options.join(" | ")}
                        <br />
                        <strong>Correct:</strong> <span style={{ color: "#28a745" }}>{q.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      onClick={() => openEditQuestion(q, quiz.id)}
                      style={{ padding: "6px 10px", background: "#6366f1", color: "white", border: "none", borderRadius: "4px", height: "32px", alignSelf: "flex-start", cursor: "pointer", fontSize: "12px" }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteQuestion(quiz.id, q.id, null)}
                      style={{ padding: "6px 10px", background: "#e55353", color: "white", border: "none", borderRadius: "4px", height: "32px", alignSelf: "flex-start", cursor: "pointer", fontSize: "12px" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p style={{ color: "#777", margin: "8px 0", fontSize: "13px" }}>No questions yet. Click "Add Question" to create one.</p>
          )}
        </div>
      </div>

      {/* Quiz Edit Modal for Question Editing */}
      {editingQuestion && (
        <QuizEditModal
          question={editingQuestion}
          quizId={editingQuizId}
          onSave={handleSaveQuestion}
          onCancel={closeEditQuestion}
        />
      )}
    </div>
  );
}

export default QuizManager;
