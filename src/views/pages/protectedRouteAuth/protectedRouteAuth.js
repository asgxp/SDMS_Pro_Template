import { Navigate, Outlet } from 'react-router-dom'

const ProtectedRouteAuth = () => {
    const token = localStorage.getItem('token')
    const isLoggedOut = localStorage.getItem('logout')

    if (!token || isLoggedOut) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}

export default ProtectedRouteAuth
