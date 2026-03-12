import axios from 'axios'
import { API_URL } from 'src/config/runtime-env'

const axiosInstance = axios.create({
    baseURL: API_URL,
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
