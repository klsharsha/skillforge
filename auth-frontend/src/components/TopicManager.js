import React, { useState, useEffect } from "react";
import api from "../api";

function TopicManager({ courseId, onTopicAdded, editingTopic, onCancelEdit }) {
    const [title, setTitle] = useState("");
    const [materials, setMaterials] = useState([]);
    const [newLink, setNewLink] = useState("");
    const [newVideo, setNewVideo] = useState(null);
    const [newPdf, setNewPdf] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showMaterialForm, setShowMaterialForm] = useState(false);

    useEffect(() => {
        if (editingTopic) {
            setTitle(editingTopic.title || "");
            setMaterials(editingTopic.materials || []);
            setNewLink("");
            setNewVideo(null);
            setNewPdf(null);
        } else {
            setTitle("");
            setMaterials([]);
            setNewLink("");
            setNewVideo(null);
            setNewPdf(null);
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
            } else {
                // Create new topic
                const topicRes = await api.post(`/courses/${courseId}/topics`, { title });
                topicId = topicRes.data.id;
            }

            // Add new materials if provided
            if (newLink) {
                await api.post(`/courses/topics/${topicId}/materials`, null, {
                    params: { url: newLink, type: "LINK" }
                });
                setNewLink("");
            }

            if (newVideo) {
                const formData = new FormData();
                formData.append("file", newVideo);
                await api.post(`/courses/topics/${topicId}/materials`, formData);
                setNewVideo(null);
            }

            if (newPdf) {
                const formData = new FormData();
                formData.append("file", newPdf);
                await api.post(`/courses/topics/${topicId}/materials`, formData);
                setNewPdf(null);
            }

            setTitle("");
            setMaterials([]);
            setNewLink("");
            setNewVideo(null);
            setNewPdf(null);
            setShowMaterialForm(false);
            alert(`Topic ${editingTopic ? 'updated' : 'created'} successfully!`);
            if (onTopicAdded) onTopicAdded();
            if (editingTopic && onCancelEdit) onCancelEdit();

        } catch (err) {
            console.error(err);
            alert(`Failed to ${editingTopic ? 'update' : 'create'} topic or upload materials. Check logs.`);
        } finally {
            setLoading(false);
        }
    }

    async function handleRemoveMaterial(materialId) {
        if (!window.confirm("Remove this material from the topic?")) return;
        try {
            await api.delete(`/courses/materials/${materialId}`);
            setMaterials(materials.filter(m => m.id !== materialId));
            alert("Material removed successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to remove material");
        }
    }

    const getFileIcon = (type) => {
        switch (type) {
            case 'PDF':
                return '📄';
            case 'VIDEO':
                return '🎥';
            case 'LINK':
                return '🔗';
            default:
                return '📎';
        }
    };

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

                {/* Current Materials Display */}
                {editingTopic && materials.length > 0 && (
                    <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f8f9fa", borderRadius: "5px", border: "1px solid #e9ecef" }}>
                        <h5 style={{ marginTop: "0", marginBottom: "10px", color: "#495057" }}>📚 Current Materials:</h5>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "10px" }}>
                            {materials.map((material) => (
                                <div key={material.id} style={{ 
                                    padding: "10px", 
                                    backgroundColor: "#fff", 
                                    borderRadius: "5px", 
                                    border: "1px solid #dee2e6",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "space-between"
                                }}>
                                    <div>
                                        <div style={{ fontSize: "20px", marginBottom: "5px" }}>{getFileIcon(material.type)}</div>
                                        <p style={{ margin: "0 0 5px 0", fontSize: "0.9em", fontWeight: "bold", wordBreak: "break-word" }}>
                                            {material.title || material.url}
                                        </p>
                                        <p style={{ margin: "0", fontSize: "0.8em", color: "#6c757d" }}>{material.type}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveMaterial(material.id)}
                                        style={{
                                            marginTop: "8px",
                                            padding: "6px 12px",
                                            backgroundColor: "#dc3545",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "4px",
                                            cursor: "pointer",
                                            fontSize: "0.85em"
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Add Materials Section */}
                <div style={{ marginBottom: "15px" }}>
                    <button
                        type="button"
                        onClick={() => setShowMaterialForm(!showMaterialForm)}
                        style={{
                            padding: "10px 16px",
                            backgroundColor: "#17a2b8",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer",
                            fontWeight: "bold"
                        }}
                    >
                        {showMaterialForm ? '✕ Hide Materials' : '➕ Add Materials'}
                    </button>
                </div>

                {/* Material Form */}
                {showMaterialForm && (
                    <div style={{ 
                        marginBottom: "20px", 
                        padding: "15px", 
                        backgroundColor: "#e7f3ff", 
                        borderRadius: "5px",
                        border: "2px solid #17a2b8"
                    }}>
                        <h5 style={{ marginTop: "0", marginBottom: "15px", color: "#004085" }}>Add New Materials (Optional)</h5>
                        
                        <div style={{ marginBottom: "15px" }}>
                            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>🔗 External Link:</label>
                            <input
                                type="url"
                                value={newLink}
                                onChange={(e) => setNewLink(e.target.value)}
                                placeholder="https://example.com"
                                style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #80bdff" }}
                            />
                            <small style={{ color: "#004085" }}>Add a link to external resources</small>
                        </div>

                        <div style={{ marginBottom: "15px" }}>
                            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>🎥 Video File:</label>
                            <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => setNewVideo(e.target.files[0])}
                                style={{ width: "100%", padding: "10px", border: "1px dashed #80bdff", borderRadius: "5px" }}
                            />
                            {newVideo && <span style={{ marginLeft: "10px", color: "green", fontSize: "0.9em" }}>✓ {newVideo.name}</span>}
                            <small style={{ display: "block", color: "#004085", marginTop: "5px" }}>Supports MP4, WebM, OGG formats</small>
                        </div>

                        <div style={{ marginBottom: "15px" }}>
                            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>📄 PDF Document:</label>
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => setNewPdf(e.target.files[0])}
                                style={{ width: "100%", padding: "10px", border: "1px dashed #80bdff", borderRadius: "5px" }}
                            />
                            {newPdf && <span style={{ marginLeft: "10px", color: "green", fontSize: "0.9em" }}>✓ {newPdf.name}</span>}
                            <small style={{ display: "block", color: "#004085", marginTop: "5px" }}>Only PDF files supported</small>
                        </div>
                    </div>
                )}

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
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
                            fontWeight: "bold",
                            opacity: loading ? 0.6 : 1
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
                                fontWeight: "bold"
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default TopicManager;
