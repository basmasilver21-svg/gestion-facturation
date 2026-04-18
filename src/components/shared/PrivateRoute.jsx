import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function PrivateRoute({ children, role }) {
  const { currentUser, userProfile } = useAuth()

  if (!currentUser) return <Navigate to="/login" />
  if (role && userProfile?.role !== role) {
    return <Navigate to={userProfile?.role === 'admin' ? '/admin' : '/user'} />
  }
  return children
}
