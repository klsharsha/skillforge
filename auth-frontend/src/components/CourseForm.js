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
            const courseData = {
                title,
                description,
                difficultyLevel: difficulty,
                instructorEmail: localStorage.getItem("email")
            };

            if (editingCourse) {
                // Update existing course
                await api.put(`/courses/${editingCourse.id}`, courseData);
                alert("Course updated successfully!");
                if (onCancelEdit) onCancelEdit();
            } else {
                // Create new course
                await api.post("/courses", courseData);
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
        <div className="card">
            <div className="section-heading" style={{ marginBottom: "12px" }}>
                <div>
                    <p className="hint">Upload resources and metadata</p>
                    <h3>{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
                </div>
                {editingCourse && <span className="pill">Editing</span>}
            </div>

            <form className="form" onSubmit={handleSubmit}>
                <div className="field">
                    <label>Course Title</label>
                    <input
                        type="text"
                        placeholder="e.g. React Fundamentals"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                <div className="field">
                    <label>Description</label>
                    <textarea
                        placeholder="What will learners get from this course?"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        required
                    />
                </div>

                <div className="field">
                    <label>Difficulty</label>
                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                    >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>
                </div>

                <div className="field">
                    <label>Upload Material (PDF/Video)</label>
                    <input
                        type="file"
                        onChange={(e) => setFile(e.target.files[0])}
                    />
                    <p className="hint">Optional • Attach supporting files for learners</p>
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                        type="submit"
                        disabled={uploading}
                        className="btn btn-primary"
                        style={{ minWidth: "180px" }}
                    >
                        {uploading ? "Uploading..." : (editingCourse ? "Update Course" : "Create Course")}
                    </button>
                    {editingCourse && (
                        <button
                            type="button"
                            onClick={onCancelEdit}
                            className="btn btn-ghost"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default CourseForm;
