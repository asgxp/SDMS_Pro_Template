import React from 'react'
import { Navigate , Outlet } from 'react-router-dom'

const ProtectedRouteAuth = () => {
    const isAuthenticated = !!localStorage.getItem('token') && !localStorage.getItem('logout');

    return isAuthenticated ? <Outlet /> :  <Navigate to="/login" replace/>
}

export default ProtectedRouteAuth