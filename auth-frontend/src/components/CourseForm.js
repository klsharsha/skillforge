import React, { useState, useEffect } from "react";
import api from "../api";

function CourseForm({ onCourseAdded, editingCourse, onCancelEdit }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [difficulty, setDifficulty] = useState("Beginner");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (editingCourse) {
            setTitle(editingCourse.title || "");
            setDescription(editingCourse.description || "");
            setDifficulty(editingCourse.difficultyLevel || "Beginner");
        } else {
            setTitle("");
            setDescription("");
            setDifficulty("Beginner");
            setFile(null);
        }
    }, [editingCourse]);

    async function handleSubmit(e) {
        e.preventDefault();

        if (!title || !description) return;

        setUploading(true);

        try {
            const formData = new FormData();
            const courseData = JSON.stringify({
                title,
                description,
                difficultyLevel: difficulty,
                instructorEmail: localStorage.getItem("email")
            });

            formData.append("course", courseData);
            if (file) {
                formData.append("file", file);
            }

            if (editingCourse) {
                // Update existing course
                await api.put(`/courses/${editingCourse.id}`, formData, {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                });
                alert("Course updated successfully!");
                if (onCancelEdit) onCancelEdit();
            } else {
                // Create new course
                await api.post("/courses", formData, {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                });
                alert("Course added successfully!");
            }

            setTitle("");
            setDescription("");
            setDifficulty("Beginner");
            setFile(null);
            if (onCourseAdded) onCourseAdded();

        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.message || err.response?.statusText || err.message;
            alert(`Failed to ${editingCourse ? 'update' : 'add'} course: ${errorMessage}`);
        } finally {
            setUploading(false);
        }
    }

    return (
        <div style={{ border: "1px solid #ccc", padding: "20px", borderRadius: "5px", marginBottom: "20px" }}>
            <h3>{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "10px" }}>
                    <input
                        type="text"
                        placeholder="Course Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        style={{ width: "100%", padding: "8px" }}
                        required
                    />
                </div>
                <div style={{ marginBottom: "10px" }}>
                    <textarea
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        style={{ width: "100%", padding: "8px" }}
                        required
                    />
                </div>
                <div style={{ marginBottom: "10px" }}>
                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        style={{ width: "100%", padding: "8px" }}
                    >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>
                </div>
                <div style={{ marginBottom: "10px" }}>
                    <label>Upload Material (PDF/Video): </label>
                    <input
                        type="file"
                        onChange={(e) => setFile(e.target.files[0])}
                    />
                </div>
                <button
                    type="submit"
                    disabled={uploading}
                    style={{ padding: "10px 20px", backgroundColor: "#007bff", color: "white", border: "none", cursor: "pointer" }}
                >
                    {uploading ? "Uploading..." : (editingCourse ? "Update Course" : "Create Course")}
                </button>
                {editingCourse && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        style={{ padding: "10px 20px", backgroundColor: "#6c757d", color: "white", border: "none", cursor: "pointer", marginLeft: "10px" }}
                    >
                        Cancel
                    </button>
                )}
            </form>
        </div>
    );
}

export default CourseForm;
