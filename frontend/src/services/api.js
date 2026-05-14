import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 10000
});

// Attach JWT token to every request
API.interceptors.request.use(
    (req) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user?.token) {
            req.headers.Authorization = `Bearer ${user.token}`;
        }
        return req;
    },
    (error) => Promise.reject(error)
);

// Handle global response errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        // If token expired or unauthorized, clear local storage and redirect to login
        if (status === 401) {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default API;
