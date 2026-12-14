import React, { createContext, useContext, useEffect, useState } from 'react'

export type User = {
  id: number
  name: string
  phone?: string
  role: 'admin' | 'tech-admin' | 'citizen' | string
  status?: string
}

type AuthContextValue = {
  user: User | null
  setUser: (u: User | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  setUser: () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('auth.user')
      if (raw) setUser(JSON.parse(raw))
    } catch (e) {
      // ignore
    }
  }, [])

  useEffect(() => {
    if (user) localStorage.setItem('auth.user', JSON.stringify(user))
    else localStorage.removeItem('auth.user')
  }, [user])

  const logout = () => setUser(null)

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export default AuthContext
