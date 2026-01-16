import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import MaterialViewer from "../components/MaterialViewer";
import "./CourseDetail.css";

export default function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [topics, setTopics] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [completedQuizzes, setCompletedQuizzes] = useState(new Set());
  const [materialsByTopic, setMaterialsByTopic] = useState({});
  const email = localStorage.getItem('email');

  useEffect(() => {
    loadCourseDetails();
    loadCompletedQuizzes();
  }, [courseId]);

  const loadCourseDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const courseRes = await api.get(`/courses/${courseId}`);
      setCourse(courseRes.data);

      // Load topics directly for this course
      await loadTopics();
    } catch (err) {
      console.error("Error loading course:", err);
      setError(err.response?.data?.message || "Failed to load course details");
    }
    setLoading(false);
  };

  const loadCompletedQuizzes = async () => {
    try {
      const res = await api.get(`/quizzes/completed?email=${email}`);
      // Create a Set of quiz IDs that have been passed
      const completedIds = new Set(res.data.map(attempt => attempt.quiz?.id).filter(Boolean));
      setCompletedQuizzes(completedIds);
    } catch (err) {
      console.error("Error loading completed quizzes:", err);
    }
  };

  const loadTopics = async () => {
    try {
      const res = await api.get(`/api/topics/course/${courseId}`);
      setTopics(res.data);
      setSelectedTopicId(null);
      setQuizzes([]);

      // fetch materials per topic via topic_id endpoint
      const materialPromises = res.data.map(async (topic) => {
        try {
          const mRes = await api.get(`/api/topics/${topic.id}/materials`);
          return { topicId: topic.id, materials: mRes.data };
        } catch (err) {
          console.error("Error loading materials for topic", topic.id, err);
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
  };

  const refreshMaterials = async (topicId) => {
    try {
      const res = await api.get(`/api/topics/${topicId}/materials`);
      setMaterialsByTopic((prev) => ({ ...prev, [topicId]: res.data }));
    } catch (err) {
      console.error("Error refreshing materials", err);
    }
  };

  const loadQuizzes = async (topicId) => {
    try {
      const res = await api.get(`/quizzes/topic/${topicId}`);
      setSelectedTopicId(topicId);
      setQuizzes(res.data || []);
    } catch (err) {
      console.error("Error loading quizzes:", err);
    }
  };

  if (loading) {
    return <div className="course-detail-container"><p>Loading course...</p></div>;
  }

  if (error || !course) {
    return (
      <div className="course-detail-container">
        <button onClick={() => navigate(-1)} className="btn-back">← Back</button>
        <p className="error">{error || "Course not found"}</p>
      </div>
    );
  }

  return (
    <div className="course-detail-container">
      <button onClick={() => navigate(-1)} className="btn-back">← Back</button>

      <div className="course-header">
        <h1>{course.name}</h1>
        <p className="course-description">{course.description}</p>
      </div>

      <div className="course-content">
        {topics.length > 0 && (
          <div className="topics-section">
            <h2>Topics</h2>
            <div className="topics-list">
              {topics.map((topic) => (
                <div key={topic.id} className="topic-card">
                  <h4>{topic.title}</h4>
                  {topic.description && <p>{topic.description}</p>}
                  {topic.videoUrl && (
                    <div className="embed-block">
                      <div className="embed-header">📹 Video</div>
                      {topic.videoUrl.includes("youtube.com") || topic.videoUrl.includes("youtu.be") ? (
                        <iframe
                          title={`video-${topic.id}`}
                          src={topic.videoUrl.replace("watch?v=", "embed/")}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video src={topic.videoUrl} controls />
                      )}
                    </div>
                  )}
                  {topic.pdfUrl && (
                    <div className="embed-block">
                      <div className="embed-header">📄 PDF</div>
                      <iframe title={`pdf-${topic.id}`} src={topic.pdfUrl} />
                      <a href={topic.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-link">
                        Open in new tab
                      </a>
                    </div>
                  )}
                  {topic.externalLink && (
                    <a href={topic.externalLink} target="_blank" rel="noopener noreferrer" className="btn-link">
                      🔗 External Link
                    </a>
                  )}

                  <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
                    <button
                      className="btn-link"
                      style={{ backgroundColor: '#0d6efd' }}
                      onClick={() => refreshMaterials(topic.id)}
                    >
                      ↻ Refresh Materials
                    </button>
                  </div>

                  {materialsByTopic[topic.id] && materialsByTopic[topic.id].length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <h4 style={{ marginBottom: 8 }}>📂 Materials</h4>
                      {materialsByTopic[topic.id].map((m) => (
                        <MaterialViewer key={m.id} material={m} topicId={topic.id} />
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: 10 }}>
                    <button
                      className="btn-link"
                      onClick={() => loadQuizzes(topic.id)}
                      style={{ backgroundColor: '#10b981' }}
                    >
                      📘 View Quizzes
                    </button>
                  </div>
                  {selectedTopicId === topic.id && quizzes.length > 0 && (
                    <div className="quiz-list">
                      {quizzes.map((q) => (
                        <div key={q.id} className="quiz-item">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="quiz-title">{q.title}</div>
                            {completedQuizzes.has(q.id) && (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                backgroundColor: '#10b981',
                                color: 'white',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}>
                                ✓ Completed
                              </span>
                            )}
                          </div>
                          <div className="quiz-meta">Difficulty: {q.difficultyLevel} • Passing: {q.passingScore}% • Questions: {q.questions?.length || 0}</div>
                          <button
                            className="btn-link"
                            onClick={() => navigate(`/quiz/${q.id}?topicId=${topic.id}&returnTo=/course/${courseId}`)}
                          >
                            {completedQuizzes.has(q.id) ? '↻ Retake Quiz' : '▶ Take Quiz'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
