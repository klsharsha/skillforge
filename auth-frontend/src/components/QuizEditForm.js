import React, { useState } from 'react';
import './QuizEditForm.css';

function QuizEditForm({ quiz, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        title: quiz.title || '',
        description: quiz.description || '',
        difficultyLevel: quiz.difficultyLevel || 'Beginner',
        passingScore: quiz.passingScore || 70,
        timeLimit: quiz.timeLimit || ''
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validate = () => {
        const newErrors = {};
        
        if (!formData.title.trim()) {
            newErrors.title = 'Quiz title is required';
        }
        
        if (formData.passingScore < 0 || formData.passingScore > 100) {
            newErrors.passingScore = 'Passing score must be between 0 and 100';
        }
        
        if (formData.timeLimit && formData.timeLimit < 0) {
            newErrors.timeLimit = 'Time limit must be positive';
        }
        
        return newErrors;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            difficultyLevel: formData.difficultyLevel,
            passingScore: Number(formData.passingScore) || 70,
            timeLimit: formData.timeLimit ? Number(formData.timeLimit) : null
        };

        onSave(quiz.id, payload);
    };

    return (
        <div className="quiz-edit-form-overlay" onClick={onCancel}>
            <div className="quiz-edit-form-modal" onClick={(e) => e.stopPropagation()}>
                <div className="edit-form-header">
                    <h3>Edit Quiz</h3>
                    <button className="close-btn" onClick={onCancel}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="edit-form-content">
                    <div className="form-group">
                        <label htmlFor="title">
                            Quiz Title <span className="required">*</span>
                        </label>
                        <input
                            id="title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter quiz title..."
                            required
                        />
                        {errors.title && <span className="error-message">{errors.title}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Enter quiz description..."
                            rows={4}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="difficultyLevel">Difficulty Level</label>
                            <select
                                id="difficultyLevel"
                                name="difficultyLevel"
                                value={formData.difficultyLevel}
                                onChange={handleChange}
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="passingScore">
                                Passing Score (%) <span className="required">*</span>
                            </label>
                            <input
                                id="passingScore"
                                type="number"
                                name="passingScore"
                                value={formData.passingScore}
                                onChange={handleChange}
                                min="0"
                                max="100"
                                required
                            />
                            {errors.passingScore && <span className="error-message">{errors.passingScore}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="timeLimit">Time Limit (minutes)</label>
                            <input
                                id="timeLimit"
                                type="number"
                                name="timeLimit"
                                value={formData.timeLimit}
                                onChange={handleChange}
                                min="0"
                                placeholder="Leave empty for unlimited"
                            />
                            {errors.timeLimit && <span className="error-message">{errors.timeLimit}</span>}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-save">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default QuizEditForm;
