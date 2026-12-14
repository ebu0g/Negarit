import React from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { useAuth } from '../context/AuthContext'

export default function DemoLogin() {
  const [search] = useSearchParams()
  const role = search.get('role') || ''
  const navigate = useNavigate()
  const { setUser } = useAuth()

  const createDemo = (r: 'citizen' | 'technical_admin' | 'main_admin' | 'super-admin') => {
    const demoUser = {
      id: Date.now(),
      name: r === 'citizen' ? 'Demo Citizen' : r === 'technical_admin' ? 'Demo Tech' : 'Demo Admin',
      phone: '+251 900 000 000',
      role: r,
      status: r === 'technical_admin' ? 'active' : 'active',
    }

    setUser(demoUser as any)

    // Navigate to the appropriate dashboard
    if (r === 'citizen') navigate('/user')
    if (r === 'technical_admin') navigate('/tech')
    if (r === 'main_admin') navigate('/admin')
    if (r === 'super-admin') navigate('/super')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Demo Login</CardTitle>
            <CardDescription>Quickly create a demo user and jump to the role dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {role ? (
              <div className="space-y-2">
                <div className="text-sm">Create a demo <strong>{role}</strong> and continue:</div>
                <Button onClick={() => createDemo(role as any)}>Continue as {role}</Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-sm">Choose a demo role:</div>
                <div className="flex gap-2">
                  <Button onClick={() => createDemo('citizen')}>Citizen</Button>
                  <Button onClick={() => createDemo('technical_admin')}>Tech Admin</Button>
                  <Button onClick={() => createDemo('main_admin')}>Admin</Button>
                  <Button onClick={() => createDemo('super-admin')}>Super Admin</Button>
                </div>
                <div className="text-xs text-gray-600 mt-2">You can also open <code>/demo-login?role=tech-admin</code>, <code>?role=admin</code> or <code>?role=super-admin</code>.</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
