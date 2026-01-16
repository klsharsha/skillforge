import React, { useState } from "react";
import API from "../api";
import './MaterialViewer.css';

function MaterialViewer({ material, topicId, onRemove }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const baseUrl = `${API.defaults.baseURL}/uploads/`;

    const getIcon = (type) => {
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

    const getColor = (type) => {
        switch (type) {
            case 'PDF':
                return '#28a745';
            case 'VIDEO':
                return '#007bff';
            case 'LINK':
                return '#17a2b8';
            default:
                return '#6c757d';
        }
    };

    const renderContent = () => {
        switch (material.type) {
            case 'VIDEO':
                return (
                    <div style={{ marginTop: "10px" }}>
                        <video 
                            width="100%" 
                            height="400" 
                            controls 
                            style={{ 
                                borderRadius: "5px", 
                                backgroundColor: "#000",
                                maxWidth: "600px"
                            }}
                        >
                            <source src={`${baseUrl}${material.url}`} />
                            Your browser doesn't support video playback
                        </video>
                    </div>
                );
            case 'PDF':
                return (
                    <div style={{ marginTop: "10px" }}>
                        <iframe
                            src={`${baseUrl}${material.url}`}
                            width="100%"
                            height="500"
                            style={{ 
                                border: "1px solid #ddd",
                                borderRadius: "5px",
                                maxWidth: "100%"
                            }}
                            title={material.title}
                        />
                        <div style={{ marginTop: "10px" }}>
                            <a 
                                href={`${baseUrl}${material.url}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                    padding: "8px 16px",
                                    backgroundColor: getColor(material.type),
                                    color: "white",
                                    textDecoration: "none",
                                    borderRadius: "4px",
                                    fontSize: "0.9em",
                                    display: "inline-block"
                                }}
                            >
                                Open in New Tab
                            </a>
                        </div>
                    </div>
                );
            case 'LINK':
                return (
                    <div style={{ marginTop: "10px" }}>
                        <p style={{ marginBottom: "10px", color: "#666" }}>
                            <strong>URL:</strong> <code style={{ backgroundColor: "#f5f5f5", padding: "2px 6px", borderRadius: "3px" }}>{material.url}</code>
                        </p>
                        <a 
                            href={material.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{
                                padding: "10px 20px",
                                backgroundColor: getColor(material.type),
                                color: "white",
                                textDecoration: "none",
                                borderRadius: "4px",
                                fontSize: "0.9em",
                                display: "inline-block"
                            }}
                        >
                            Visit Link →
                        </a>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div style={{
            border: `2px solid ${getColor(material.type)}`,
            borderRadius: "8px",
            padding: "15px",
            marginBottom: "15px",
            backgroundColor: "#f9f9f9"
        }}>
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                cursor: "pointer",
                userSelect: "none"
            }}>
                <div 
                    onClick={() => setIsExpanded(!isExpanded)}
                    style={{ 
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                    }}
                >
                    <span style={{ fontSize: "24px" }}>{getIcon(material.type)}</span>
                    <div>
                        <h5 style={{ margin: "0", fontWeight: "bold", color: "#333" }}>
                            {material.title}
                        </h5>
                        <p style={{ margin: "3px 0", fontSize: "0.85em", color: "#666" }}>
                            {material.type}
                        </p>
                    </div>
                    <span style={{ 
                        marginLeft: "auto", 
                        fontSize: "18px",
                        transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s"
                    }}>
                        ▼
                    </span>
                </div>
                {onRemove && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove(material.id);
                        }}
                        style={{
                            marginLeft: "10px",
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
                )}
            </div>

            {isExpanded && (
                <div style={{ marginTop: "15px", borderTop: "1px solid #ddd", paddingTop: "15px" }}>
                    {renderContent()}
                </div>
            )}
        </div>
    );
}

export default MaterialViewer;
