import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function RequireRole({ allowed }: { allowed: string[] }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/auth" replace />

  // If checking for tech-admin access, ensure the account is approved (status === 'active')
  if (allowed.includes('tech-admin')) {
    if (user.role !== 'tech-admin') return <Navigate to="/" replace />
    if ((user as any).status !== 'active') return <Navigate to="/auth" replace />
    return <Outlet />
  }

  return allowed.includes(user.role) ? <Outlet /> : <Navigate to="/" replace />
}

export default RequireRole
