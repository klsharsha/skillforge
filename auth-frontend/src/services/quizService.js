import API from '../api';

// Quiz Service
export const quizService = {
    // Get all quizzes for a topic
    getQuizzesForTopic: async (topicId) => {
        const response = await API.get(`/quizzes/topic/${topicId}`);
        return response.data;
    },

    // Get a specific quiz
    getQuiz: async (quizId) => {
        const response = await API.get(`/quizzes/${quizId}`);
        return response.data;
    },

    // Create a new quiz manually
    createQuiz: async (quizData) => {
        const response = await API.post('/quizzes', quizData);
        return response.data;
    },

    // Generate quiz using AI
    generateAIQuiz: async (data) => {
        const response = await API.post('/quizzes/generate-ai-quiz', data);
        return response.data;
    },

    // Add a question to a quiz
    addQuestion: async (quizId, questionData) => {
        const response = await API.post(`/quizzes/${quizId}/questions`, questionData);
        return response.data;
    },

    // Submit quiz attempt
    submitQuiz: async (quizId, email, answers, category = null) => {
        const params = { email };
        if (category) {
            params.category = category;
        }
        const response = await API.post(`/quizzes/${quizId}/submit`, answers, { params });
        return response.data;
    },

    // Get student attempts
    getStudentAttempts: async (email) => {
        const response = await API.get('/quizzes/attempts', { params: { email } });
        return response.data;
    },

    // Get quiz attempts for a specific quiz
    getQuizAttempts: async (quizId, email) => {
        const response = await API.get(`/quizzes/${quizId}/attempts`, { params: { email } });
        return response.data;
    },

    // Get completed quizzes
    getCompletedQuizzes: async (email) => {
        const response = await API.get('/quizzes/completed', { params: { email } });
        return response.data;
    },

    // Update quiz
    updateQuiz: async (quizId, quizData) => {
        const response = await API.put(`/quizzes/${quizId}`, quizData);
        return response.data;
    },

    // Delete quiz
    deleteQuiz: async (quizId) => {
        const response = await API.delete(`/quizzes/${quizId}`);
        return response.data;
    },

    // Delete a question from quiz
    deleteQuestion: async (quizId, questionId) => {
        const response = await API.delete(`/quizzes/${quizId}/questions/${questionId}`);
        return response.data;
    }
};

// Progress Service
export const progressService = {
    // Get student progress for a topic
    getTopicProgress: async (email, topicId) => {
        const response = await API.get('/progress/topic', { params: { email, topicId } });
        return response.data;
    },

    // Get all progress for a student
    getStudentProgress: async (email) => {
        const response = await API.get('/progress/student', { params: { email } });
        return response.data;
    },

    // Mark topic as completed
    markTopicCompleted: async (email, topicId) => {
        const response = await API.post('/progress/complete', null, { 
            params: { email, topicId } 
        });
        return response.data;
    },

    // Update progress
    updateProgress: async (progressData) => {
        const response = await API.put('/progress/update', progressData);
        return response.data;
    }
};

const services = {
    quizService,
    progressService
};

export default services;
