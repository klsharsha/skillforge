import React from "react";
import api from "../api";

function CourseList({ courses, onCourseDeleted, onEditCourse }) {

    async function handleDelete(id) {
        if (window.confirm("Are you sure you want to delete this course?")) {
            try {
                await api.delete(`/courses/${id}`);
                onCourseDeleted();
            } catch (err) {
                alert("Failed to delete course");
            }
        }
    }

    return (
        <div>
            <h3>Your Courses</h3>
            {courses.length === 0 ? <p>No courses found.</p> : (
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
                    <thead>
                        <tr style={{ backgroundColor: "#f2f2f2", textAlign: "left" }}>
                            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Title</th>
                            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Description</th>
                            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Level</th>
                            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Material</th>
                            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => (
                            <tr key={course.id}>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{course.title}</td>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>{course.description}</td>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                    <span style={{
                                        padding: "4px 8px",
                                        borderRadius: "4px",
                                        fontSize: "12px",
                                        backgroundColor: course.difficultyLevel === 'Advanced' ? '#ffcccc' :
                                            course.difficultyLevel === 'Intermediate' ? '#fff4cc' : '#ccffcc'
                                    }}>
                                        {course.difficultyLevel}
                                    </span>
                                </td>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                    <a href={`/course/${course.id}`} style={{ color: "blue", textDecoration: "underline" }}>View Content</a>
                                </td>
                                <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                                    <button
                                        onClick={() => onEditCourse && onEditCourse(course)}
                                        disabled={!onEditCourse}
                                        style={{ 
                                            padding: "5px 10px", 
                                            backgroundColor: onEditCourse ? "#28a745" : "#ccc", 
                                            color: "white", 
                                            border: "none", 
                                            cursor: onEditCourse ? "pointer" : "not-allowed", 
                                            borderRadius: "3px" 
                                        }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(course.id)}
                                        style={{ padding: "5px 10px", backgroundColor: "#dc3545", color: "white", border: "none", cursor: "pointer", marginLeft: "5px", borderRadius: "3px" }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default CourseList;
