// components/ProtectedRoute.js
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const ProtectedRoute = ({ element: Element, permissionCode }) => {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const permission = user?.LEVEL?.[permissionCode] || '----'
  console.log('🔐 Checking permission:', permissionCode, permission)

  // ❌ ถ้าไม่มี R → ไม่อนุญาตเข้าถึงหน้า
  if (!permission.includes('R')) {
    return <Navigate to="/dashboard" replace />
  }

  // ✅ ถ้ามี R → ให้เข้าได้
  return <Element />
}

export default ProtectedRoute