import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Interceptor for Request (Add Token)
axiosInstance.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('kmp_auth');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed.token) {
                    config.headers.Authorization = `Bearer ${parsed.token}`;
                }
            } catch (e) {}
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Interceptor for Response (Handle 401)
axiosInstance.interceptors.response.use((response) => {
    return response;
}, (error) => {
    if (error.response && error.response.status === 401) {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('kmp_auth');
            // Avoid redirect loops by checking current pathname if possible,
            // but window.location is simplest for a hard reset.
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
    }
    return Promise.reject(error);
});

export default axiosInstance;
