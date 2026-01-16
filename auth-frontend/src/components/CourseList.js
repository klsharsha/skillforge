import React from "react";
import api from "../api";

function CourseList({ courses, onCourseDeleted, onEditCourse }) {
    async function handleDelete(id) {
        if (window.confirm("Are you sure you want to delete this course?")) {
            try {
                await api.delete(`/courses/${id}`);
                if (onCourseDeleted) onCourseDeleted();
            } catch (err) {
                alert("Failed to delete course");
            }
        }
    }

    return (
        <div className="stack">
            <div className="section-heading">
                <div>
                    <p className="hint">Published and draft courses</p>
                    <h3>Your Courses</h3>
                </div>
                <span className="pill">{courses.length} total</span>
            </div>

            {courses.length === 0 ? (
                <p className="hint">No courses found.</p>
            ) : (
                <div className="list">
                    {courses.map((course) => (
                        <div key={course.id} className="list-item">
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start" }}>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ marginBottom: "6px" }}>{course.title}</h4>
                                    <p style={{ marginBottom: "10px" }}>{course.description}</p>
                                    <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                                        <span className="pill" style={{
                                            background: course.difficultyLevel === 'Advanced' ? '#fef2f2' : course.difficultyLevel === 'Intermediate' ? '#fff7ed' : '#ecfdf3',
                                            color: '#0f172a',
                                            borderColor: '#e2e8f0'
                                        }}>
                                            {course.difficultyLevel}
                                        </span>
                                        <a href={`/course/${course.id}`} className="btn btn-secondary" style={{ padding: "8px 12px" }}>
                                            View Content
                                        </a>
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                    <button
                                        onClick={() => onEditCourse && onEditCourse(course)}
                                        disabled={!onEditCourse}
                                        className="btn btn-primary"
                                        style={{ opacity: onEditCourse ? 1 : 0.6 }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(course.id)}
                                        className="btn btn-ghost"
                                        style={{ color: "#dc2626" }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CourseList;
