/*
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL; //  Vite ใช้ import.meta.env

const axiosInstance = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default axiosInstance;
*/
import axios from 'axios'

const baseURL = window._env_?.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;

const axiosInstance = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
})

axiosInstance.interceptors.response.use(
    response => response,
    error => {
        const status = error.response?.status
        const message = error.response?.data?.Error.message

        if (status === 401 || message === 'Unauthorized' || message === 'Invalid Authorization format') {
            localStorage.removeItem('token')
            localStorage.setItem('logout', 'true')
            window.location.href = '#/login' // ใช้ HashRouter เลยใช้ #
        }

        return Promise.reject(error)
    }
)

export default axiosInstance
