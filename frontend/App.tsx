import React from "react";
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { UserInterface } from "./components/UserInterface";
import { TechAdminInterface } from "./components/TechAdminInterface";
import { AdminInterface } from "./components/AdminInterface";
import { HomePage } from "./components/HomePage";
import { SuperAdminInterface } from "./components/SuperAdminInterface";
import { AuthPage } from "./components/AuthPage";
import { useAuth } from './context/AuthContext'
import RequireRole from './components/RequireRole'
import DemoLogin from './components/DemoLogin'

export type UserRole = "citizen" | "technical_admin" | "main_admin"| "super_admin";

export interface User {
  id: number;
  name: string;
  phone: string;
  role: UserRole;
  status: "active" | "pending" | "suspended";
}

export default function App() {
  const { user, setUser, logout } = useAuth()
  const navigate = useNavigate()

  // Helper used by AuthPage demo flows
  const handleAuthSuccess = (u: User) => {
    // Set authenticated user in context and navigate to the proper dashboard.
    setUser(u)

    // Auto-redirect based on role and approval status
    if (u.role === 'citizen') {
      navigate('/user')
      return
    }

    if (u.role === 'main_admin') {
      navigate('/admin')
      return
    }

    if (u.role === 'technical_admin') {
      // Only navigate to tech dashboard if approved/active
      if ((u as any).status === 'active') navigate('/tech')
      else navigate('/auth')
      return
    }
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage onGetStarted={() => navigate('/auth')} />} />
      <Route path="/auth" element={<AuthPage onAuthSuccess={handleAuthSuccess} onBackToHome={() => navigate('/')} />} />
  <Route path="/demo-login" element={<DemoLogin />} />

      <Route element={<RequireRole allowed={["citizen"]} />}>
        <Route path="/user/*" element={<UserInterface user={user as User} onLogout={() => { logout(); navigate('/'); }} />} />
      </Route>

      <Route element={<RequireRole allowed={["technical_admin"]} />}>
        <Route path="/tech/*" element={<TechAdminInterface user={user as User} onLogout={() => { logout(); navigate('/'); }} />} />
      </Route>

      <Route element={<RequireRole allowed={["main_admin"]} />}>
        <Route path="/admin/*" element={<AdminInterface user={user as User} onLogout={() => { logout(); navigate('/'); }} />} />
      </Route>

      <Route element={<RequireRole allowed={["super_admin"]} />}>
        <Route path="/super/*" element={<SuperAdminInterface user={user as User} onLogout={() => { logout(); navigate('/'); }} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}