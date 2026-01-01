import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import TopicManager from "./TopicManager";

function CourseDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [editingTopic, setEditingTopic] = useState(null);
    const role = localStorage.getItem("role");

    useEffect(() => {
        fetchCourse();
    }, [id]);

    async function fetchCourse() {
        try {
            const res = await api.get("/courses");
            const found = res.data.find(c => c.id === parseInt(id));
            setCourse(found);
        } catch (err) {
            console.error(err);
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

    if (!course) return <div>Loading...</div>;

    return (
        <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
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
                <h3 style={{ borderBottom: "2px solid #6f42c1", paddingBottom: "10px", color: "#6f42c1" }}>Course Topics</h3>

                {course.topics && course.topics.length > 0 ? (
                    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
                        <thead>
                            <tr style={{ backgroundColor: "#6f42c1", color: "white", textAlign: "left" }}>
                                <th style={{ padding: "12px", borderRadius: "8px 0 0 0" }}>ID</th>
                                <th style={{ padding: "12px" }}>TITLE</th>
                                <th style={{ padding: "12px" }}>VIDEO</th>
                                <th style={{ padding: "12px" }}>PDF</th>
                                <th style={{ padding: "12px" }}>EXTERNAL LINK</th>
                                <th style={{ padding: "12px", borderRadius: "0 8px 0 0" }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {course.topics.map((topic, index) => {
                                const videoMat = topic.materials?.find(m => m.type === 'VIDEO');
                                const pdfMat = topic.materials?.find(m => m.type === 'PDF');
                                const linkMat = topic.materials?.find(m => m.type === 'LINK');

                                return (
                                    <tr key={topic.id} style={{ borderBottom: "1px solid #eee", backgroundColor: index % 2 === 0 ? "white" : "#f9f9f9" }}>
                                        <td style={{ padding: "12px" }}>{topic.id}</td>
                                        <td style={{ padding: "12px", fontWeight: "bold" }}>{topic.title}</td>
                                        <td style={{ padding: "12px" }}>
                                            {videoMat ? (
                                                <video width="200" controls style={{ borderRadius: "5px", backgroundColor: "#000" }}>
                                                    <source src={`http://localhost:8080/uploads/${videoMat.url}`} />
                                                    Video not supported
                                                </video>
                                            ) : <span style={{ color: "#aaa" }}>No Video</span>}
                                        </td>
                                        <td style={{ padding: "12px" }}>
                                            {pdfMat ? (
                                                <a href={`http://localhost:8080/uploads/${pdfMat.url}`} target="_blank" rel="noopener noreferrer"
                                                    style={{ padding: "8px 12px", backgroundColor: "#28a745", color: "white", textDecoration: "none", borderRadius: "4px", fontSize: "0.9em", textAlign: "center", display: "inline-block" }}>
                                                    View PDF
                                                </a>
                                            ) : <span style={{ color: "#aaa" }}>-</span>}
                                        </td>
                                        <td style={{ padding: "12px" }}>
                                            {linkMat ? (
                                                <a href={linkMat.url} target="_blank" rel="noopener noreferrer"
                                                    style={{ padding: "8px 12px", backgroundColor: "#17a2b8", color: "white", textDecoration: "none", borderRadius: "4px", fontSize: "0.9em", textAlign: "center", display: "inline-block" }}>
                                                    Open Link
                                                </a>
                                            ) : <span style={{ color: "#aaa" }}>-</span>}
                                        </td>
                                        <td style={{ padding: "12px" }}>
                                            {(role === "INSTRUCTOR" || role === "ADMIN") && (
                                                <>
                                                    <button 
                                                        onClick={() => handleEditTopic(topic)}
                                                        style={{ marginRight: "5px", padding: "6px 12px", fontSize: "0.85em", cursor: "pointer", backgroundColor: "#6f42c1", color: "white", border: "none", borderRadius: "4px" }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteTopic(topic.id)}
                                                        style={{ padding: "6px 12px", fontSize: "0.85em", cursor: "pointer", backgroundColor: "#dc3545", color: "white", border: "none", borderRadius: "4px" }}
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <p style={{ color: "#777", fontStyle: "italic" }}>No topics yet.</p>
                )}
            </div>
        </div>
    );
}

export default CourseDetails;
