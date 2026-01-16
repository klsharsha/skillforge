import api from '../api';

export const courseService = {
    // Get all courses
    getAllCourses: async () => {
        const response = await api.get('/courses');
        return response.data;
    },

    // Get course by ID with topics
    getCourseById: async (courseId) => {
        const response = await api.get(`/courses/${courseId}`);
        return response.data;
    },

    // Get topics for a course
    getTopicsForCourse: async (courseId) => {
        const response = await api.get(`/courses/${courseId}/topics`);
        return response.data;
    }
};
