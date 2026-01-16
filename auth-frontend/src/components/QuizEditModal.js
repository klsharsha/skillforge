import React, { useState } from 'react';
import './QuizEditModal.css';

function QuizEditModal({ question, quizId, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        questionText: question.questionText || '',
        questionType: question.questionType || 'MULTIPLE_CHOICE',
        options: question.options || ['', '', '', ''],
        correctAnswer: question.correctAnswer || '',
        explanation: question.explanation || '',
        points: question.points || 1,
        categories: question.categories || []
    });

    const availableCategories = ['EASY', 'MEDIUM', 'HARD', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...formData.options];
        newOptions[index] = value;
        setFormData(prev => ({
            ...prev,
            options: newOptions
        }));
    };

    const addOption = () => {
        setFormData(prev => ({
            ...prev,
            options: [...prev.options, '']
        }));
    };

    const removeOption = (index) => {
        if (formData.options.length <= 2) {
            alert('A question must have at least 2 options');
            return;
        }
        const newOptions = formData.options.filter((_, i) => i !== index);
        setFormData(prev => ({
            ...prev,
            options: newOptions
        }));
    };

    const handleCategoryToggle = (category) => {
        const categories = formData.categories || [];
        if (categories.includes(category)) {
            setFormData(prev => ({
                ...prev,
                categories: categories.filter(c => c !== category)
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                categories: [...categories, category]
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validation for non-short-answer questions
        if (formData.questionType !== 'SHORT_ANSWER') {
            const trimmedOptions = formData.options.map(o => o.trim()).filter(o => o);
            if (trimmedOptions.length < 2) {
                alert('Please provide at least 2 options');
                return;
            }

            if (!trimmedOptions.includes(formData.correctAnswer.trim())) {
                alert('Correct answer must match one of the options exactly');
                return;
            }
        }

        if (!formData.categories || formData.categories.length === 0) {
            alert('Please select at least one category');
            return;
        }

        const payload = {
            questionText: formData.questionText.trim(),
            questionType: formData.questionType,
            explanation: formData.explanation.trim(),
            points: parseInt(formData.points) || 1,
            categories: formData.categories,
            requiresManualEvaluation: formData.questionType === 'SHORT_ANSWER'
        };

        // Only include options and correctAnswer for non-short-answer questions
        if (formData.questionType !== 'SHORT_ANSWER') {
            const trimmedOptions = formData.options.map(o => o.trim()).filter(o => o);
            payload.options = trimmedOptions;
            payload.correctAnswer = formData.correctAnswer.trim();
        } else {
            payload.options = [];
            payload.correctAnswer = '';
        }

        onSave(question.id, payload);
    };

    return (
        <div className="quiz-edit-modal-overlay" onClick={onCancel}>
            <div className="quiz-edit-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Edit Question</h3>
                    <button className="close-btn" onClick={onCancel}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="edit-form">
                    <div className="form-group">
                        <label htmlFor="questionText">
                            Question Text <span className="required">*</span>
                        </label>
                        <textarea
                            id="questionText"
                            name="questionText"
                            value={formData.questionText}
                            onChange={handleChange}
                            placeholder="Enter the question..."
                            required
                            rows={4}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="questionType">Question Type</label>
                        <select
                            id="questionType"
                            name="questionType"
                            value={formData.questionType}
                            onChange={handleChange}
                        >
                            <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                            <option value="TRUE_FALSE">True/False</option>
                            <option value="SHORT_ANSWER">Short Answer (Manual Evaluation)</option>
                        </select>
                    </div>

                    {formData.questionType === 'SHORT_ANSWER' && (
                        <div className="info-box" style={{
                            padding: '12px',
                            backgroundColor: '#fff3cd',
                            border: '1px solid #ffc107',
                            borderRadius: '6px',
                            marginBottom: '16px',
                            fontSize: '14px'
                        }}>
                            <strong>📝 Short Answer Question:</strong> Students will type their answer. 
                            This question requires manual evaluation by the instructor.
                        </div>
                    )}

                    {formData.questionType !== 'SHORT_ANSWER' && (
                        <>
                            <div className="form-group">
                                <label>
                                    Options <span className="required">*</span>
                                    <small>(At least 2 required)</small>
                                </label>
                                {formData.options.map((option, index) => (
                                    <div key={index} className="option-row">
                                        <input
                                            type="text"
                                            value={option}
                                            onChange={(e) => handleOptionChange(index, e.target.value)}
                                            placeholder={`Option ${index + 1}`}
                                            required
                                        />
                                        {formData.options.length > 2 && (
                                            <button
                                                type="button"
                                                className="remove-option-btn"
                                                onClick={() => removeOption(index)}
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button type="button" className="add-option-btn" onClick={addOption}>
                                    + Add Option
                                </button>
                            </div>

                            <div className="form-group">
                                <label htmlFor="correctAnswer">
                                    Correct Answer <span className="required">*</span>
                                </label>
                                <select
                                    id="correctAnswer"
                                    name="correctAnswer"
                                    value={formData.correctAnswer}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">-- Select Correct Answer --</option>
                                    {formData.options.filter(o => o.trim()).map((option, index) => (
                                        <option key={index} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    <div className="form-group">
                        <label htmlFor="explanation">Explanation</label>
                        <textarea
                            id="explanation"
                            name="explanation"
                            value={formData.explanation}
                            onChange={handleChange}
                            placeholder="Explain why this is the correct answer..."
                            rows={3}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="points">Points</label>
                            <input
                                type="number"
                                id="points"
                                name="points"
                                value={formData.points}
                                onChange={handleChange}
                                min="1"
                                max="100"
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Categories <span className="required">*</span>
                            </label>
                            <div className="category-tags">
                                {availableCategories.map(category => (
                                    <label key={category} className="category-tag">
                                        <input
                                            type="checkbox"
                                            checked={formData.categories.includes(category)}
                                            onChange={() => handleCategoryToggle(category)}
                                        />
                                        <span>{category}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="modal-actions">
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

export default QuizEditModal;
