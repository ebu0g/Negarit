import React, { useMemo, useState } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Badge } from './ui/badge'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Shield, Users, Settings, ListChecks, LogOut } from 'lucide-react'
import { MapComponent } from './MapComponent'

interface Props {
  user: import('../App').User
  onLogout: () => void
}

export function SuperAdminInterface({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<'home'|'regional-admins'|'settings'|'audit-logs'>('home')

  const homeStats = useMemo(() => ({
    totalUsers: 12547,
    activeRegionalAdmins: 18,
    systemUptime: '12 days 3h',
    serverStatus: 'healthy' as const,
  }), [])

  const [regionalAdmins, setRegionalAdmins] = useState<Array<{id:number;name:string;email:string;region:string;status:'active'|'suspended';lastActiveIso:string}>>([
    { id: 1, name: 'Addis Admin', email: 'addis@example.com', region: 'Addis Ababa', status: 'active', lastActiveIso: new Date().toISOString() },
    { id: 2, name: 'Afar Admin', email: 'afar@example.com', region: 'Afar', status: 'suspended', lastActiveIso: new Date().toISOString() },
  ])

  const [invite, setInvite] = useState({ name: '', email: '', phone: '', region: '' })
  const [security, setSecurity] = useState({
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSymbol: true,
    otpEnabled: true,
    twoFactorRequired: true,
    sessionTimeoutMinutes: 30,
  })
  const [backup, setBackup] = useState({ autoBackup: true, cadence: 'daily', retentionDays: 14 })
  const [auditLogs, setAuditLogs] = useState<Array<{id:string;actor:string;action:string;target?:string;createdAtIso:string}>>([
    { id: '1', actor: 'superadmin', action: 'invite', target: 'Afar Admin', createdAtIso: new Date().toISOString() },
  ])

  const addAudit = (entry: Omit<(typeof auditLogs)[number], 'id'|'createdAtIso'>) =>
    setAuditLogs(prev => [{ id: String(Date.now()), createdAtIso: new Date().toISOString(), ...entry }, ...prev])

  const inviteAdmin = () => {
    if (!invite.name || !invite.email || !invite.region) { alert('Fill name, email, region'); return }
    setRegionalAdmins(prev => [{ id: Date.now(), name: invite.name, email: invite.email, region: invite.region, status: 'active', lastActiveIso: new Date().toISOString() }, ...prev])
    addAudit({ actor: user.name, action: 'invite', target: invite.email })
    setInvite({ name: '', email: '', phone: '', region: '' })
    alert('Invite sent (demo). In production, send secure token + OTP.')
  }

  const suspend = (id: number) => {
    setRegionalAdmins(prev => prev.map(a => a.id === id ? { ...a, status: 'suspended' } : a))
    addAudit({ actor: user.name, action: 'suspend', target: String(id) })
  }
  const reactivate = (id: number) => {
    setRegionalAdmins(prev => prev.map(a => a.id === id ? { ...a, status: 'active' } : a))
    addAudit({ actor: user.name, action: 'reactivate', target: String(id) })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Super Admin</h1>
                <span className="text-xs text-gray-500">{user.name}</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-600 hover:text-gray-900">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={(v:any)=>setActiveTab(v)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="home" className="flex items-center gap-2"><Shield className="w-4 h-4"/>Home</TabsTrigger>
            <TabsTrigger value="regional-admins" className="flex items-center gap-2"><Users className="w-4 h-4"/>Regional Admins</TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2"><Settings className="w-4 h-4"/>Settings</TabsTrigger>
            <TabsTrigger value="audit-logs" className="flex items-center gap-2"><ListChecks className="w-4 h-4"/>Audit Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="home">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-blue-600">{homeStats.totalUsers.toLocaleString()}</div><p className="text-sm text-gray-600">Total Users</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-green-600">{homeStats.activeRegionalAdmins}</div><p className="text-sm text-gray-600">Active Regional Admins</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-purple-600">{homeStats.systemUptime}</div><p className="text-sm text-gray-600">System Uptime</p></CardContent></Card>
              <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-indigo-600 capitalize">{homeStats.serverStatus}</div><p className="text-sm text-gray-600">Server Status</p></CardContent></Card>
            </div>

            <div className="mt-6">
              <MapComponent />
            </div>
          </TabsContent>

          <TabsContent value="regional-admins">
            <Card>
              <CardHeader>
                <CardTitle>Invite Regional Admin</CardTitle>
                <CardDescription>Invite with secure token and OTP (demo flow).</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-4 gap-3">
                <Input placeholder="Full name" value={invite.name} onChange={(e)=>setInvite({...invite, name:e.target.value})} />
                <Input placeholder="Email" value={invite.email} onChange={(e)=>setInvite({...invite, email:e.target.value})} />
                <Input placeholder="Phone (optional)" value={invite.phone} onChange={(e)=>setInvite({...invite, phone:e.target.value})} />
                <Input placeholder="Region" value={invite.region} onChange={(e)=>setInvite({...invite, region:e.target.value})} />
                <div className="md:col-span-4"><Button onClick={inviteAdmin}>Send Invite</Button></div>
              </CardContent>
            </Card>

            <div className="mt-6 space-y-3">
              {regionalAdmins.map(a => (
                <Card key={a.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{a.name} <span className="text-gray-500">· {a.email}</span></div>
                      <div className="text-sm text-gray-600">Region: {a.region}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={a.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>{a.status}</Badge>
                      {a.status === 'active' ? (
                        <Button size="sm" variant="outline" onClick={()=>suspend(a.id)}>Suspend</Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={()=>reactivate(a.id)}>Reactivate</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Global password and authentication policies.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-3">
                <Input type="number" min={8} placeholder="Min length" value={security.minLength} onChange={(e)=>setSecurity({...security, minLength:Number(e.target.value)})} />
                <Input type="number" placeholder="Session timeout (min)" value={security.sessionTimeoutMinutes} onChange={(e)=>setSecurity({...security, sessionTimeoutMinutes:Number(e.target.value)})} />
                <div className="md:col-span-3"><Button onClick={()=>alert('Settings saved (demo)')}>Save Security Rules</Button></div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>System Backup</CardTitle>
                <CardDescription>Configure cadence and retention.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-3">
                <Input placeholder="Cadence (daily/weekly/monthly)" value={String(backup.cadence)} onChange={(e)=>setBackup({...backup, cadence:e.target.value as any})} />
                <Input type="number" placeholder="Retention days" value={backup.retentionDays} onChange={(e)=>setBackup({...backup, retentionDays:Number(e.target.value)})} />
                <div className="md:col-span-3"><Button onClick={()=>alert('Backup triggered (demo)')}>Trigger Backup Now</Button></div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit-logs">
            <Card>
              <CardHeader>
                <CardTitle>Audit Logs</CardTitle>
                <CardDescription>High-level actions by super admin.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {auditLogs.map(l => (
                    <div key={l.id} className="text-sm flex justify-between border rounded p-2">
                      <div>
                        <span className="font-medium">{l.actor}</span> performed <span className="font-medium">{l.action}</span>{l.target ? <> on <span className="font-mono">{l.target}</span></> : null}
                      </div>
                      <div className="text-gray-500">{new Date(l.createdAtIso).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default SuperAdminInterface


