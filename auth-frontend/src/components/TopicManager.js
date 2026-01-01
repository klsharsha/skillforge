import React, { useState, useEffect } from "react";
import api from "../api";

function TopicManager({ courseId, onTopicAdded, editingTopic, onCancelEdit }) {
    const [title, setTitle] = useState("");
    const [link, setLink] = useState("");
    const [video, setVideo] = useState(null);
    const [pdf, setPdf] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (editingTopic) {
            setTitle(editingTopic.title || "");
            const linkMat = editingTopic.materials?.find(m => m.type === 'LINK');
            setLink(linkMat?.url || "");
        } else {
            setTitle("");
            setLink("");
            setVideo(null);
            setPdf(null);
        }
    }, [editingTopic]);

    async function handleCreateTopic(e) {
        e.preventDefault();
        if (!title) return alert("Topic Title is required");

        setLoading(true);
        try {
            let topicId;
            
            if (editingTopic) {
                // Update existing topic
                await api.put(`/courses/topics/${editingTopic.id}`, { title });
                topicId = editingTopic.id;
                alert("Topic updated successfully!");
            } else {
                // Create new topic
                const topicRes = await api.post(`/courses/${courseId}/topics`, { title });
                topicId = topicRes.data.id;
                alert("Topic created successfully!");
            }

            // Add/Update Link (if present)
            if (link) {
                await api.post(`/courses/topics/${topicId}/materials`, null, {
                    params: { url: link, type: "LINK" }
                });
            }

            // Upload Video (if present)
            if (video) {
                const formData = new FormData();
                formData.append("file", video);
                await api.post(`/courses/topics/${topicId}/materials`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
            }

            // Upload PDF (if present)
            if (pdf) {
                const formData = new FormData();
                formData.append("file", pdf);
                await api.post(`/courses/topics/${topicId}/materials`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
            }

            setTitle("");
            setLink("");
            setVideo(null);
            setPdf(null);
            if (onTopicAdded) onTopicAdded();
            if (editingTopic && onCancelEdit) onCancelEdit();

        } catch (err) {
            console.error(err);
            alert(`Failed to ${editingTopic ? 'update' : 'create'} topic or upload materials. Check logs.`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ padding: "20px", border: "1px solid #ddd", borderRadius: "8px", backgroundColor: "#fff", marginBottom: "20px" }}>
            <h3 style={{ color: "#333", marginBottom: "15px" }}>{editingTopic ? 'Edit Topic' : 'Create Topic'}</h3>
            <form onSubmit={handleCreateTopic}>
                <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Title:</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Topic Title"
                        style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
                        required
                    />
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>External Link:</label>
                    <input
                        type="url"
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        placeholder="External URL"
                        style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
                    />
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Choose Video:</label>
                    <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => setVideo(e.target.files[0])}
                        style={{ width: "100%", padding: "10px", border: "1px dashed #ccc", borderRadius: "5px" }}
                    />
                    {video && <span style={{ marginLeft: "10px", color: "green" }}>{video.name}</span>}
                </div>

                <div style={{ marginBottom: "15px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Choose PDF:</label>
                    <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setPdf(e.target.files[0])}
                        style={{ width: "100%", padding: "10px", border: "1px dashed #ccc", borderRadius: "5px" }}
                    />
                    {pdf && <span style={{ marginLeft: "10px", color: "green" }}>{pdf.name}</span>}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: "12px 24px",
                        backgroundColor: "#6f42c1",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: loading ? "not-allowed" : "pointer",
                        fontWeight: "bold"
                    }}
                >
                    {loading ? (editingTopic ? "Updating..." : "Creating...") : (editingTopic ? "Update Topic" : "Create Topic")}
                </button>
                {editingTopic && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        style={{
                            padding: "12px 24px",
                            backgroundColor: "#6c757d",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            marginLeft: "10px"
                        }}
                    >
                        Cancel
                    </button>
                )}
            </form>
        </div>
    );
}

export default TopicManager;
