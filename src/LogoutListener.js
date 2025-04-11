import React, { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const LogoutListener = () => {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'token' && event.newValue === null) {
        // ถ้าผู้ใช้ไม่ได้อยู่ที่ /login ให้ Redirect ไป /login
        if (location.pathname !== '/login') {
          navigate('/login')
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [navigate, location])

  return null
}

export default LogoutListener