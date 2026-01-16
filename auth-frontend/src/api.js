import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:8080"
});

// Add a request interceptor
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        // For FormData (used in material uploads), don't set Content-Type
        // Let axios handle it with proper multipart boundary
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
        }
        
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor for error handling
API.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 400) {
            console.error("❌ 400 Bad Request:", error.response.data);
        }
        return Promise.reject(error);
    }
);

export default API;
