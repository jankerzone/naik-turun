'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Plus, 
  Globe, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Activity,
  TrendingUp,
  RefreshCw,
  Trash2,
  AlertTriangle,
  History,
  Settings,
  Timer,
  ExternalLink,
  LogOut,
  User
} from 'lucide-react'

interface MonitorCheck {
  id: string
  status: 'up' | 'down'
  responseTime: number
  timestamp: Date
}

interface Incident {
  id: string
  type: string
  message: string
  startTime: Date
  endTime?: Date
  resolved: boolean
  duration?: number
  monitor: {
    name: string
    url: string
  }
}

interface Monitor {
  id: string
  name: string
  url: string
  status: 'up' | 'down' | 'unknown'
  uptime: number
  checkInterval: number
  lastChecked: Date
  checks: MonitorCheck[]
}

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [monitors, setMonitors] = useState<Monitor[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [newMonitorUrl, setNewMonitorUrl] = useState('')
  const [newMonitorName, setNewMonitorName] = useState('')
  const [newMonitorInterval, setNewMonitorInterval] = useState(60)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Handle authentication loading
  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
  }, [session, status, router])

  const intervalOptions = [
    { value: 30, label: '30 seconds' },
    { value: 60, label: '1 minute' },
    { value: 120, label: '2 minutes' },
    { value: 300, label: '5 minutes' },
    { value: 600, label: '10 minutes' },
    { value: 1800, label: '30 minutes' },
    { value: 3600, label: '1 hour' }
  ]

  const fetchMonitors = async () => {
    try {
      const response = await fetch('/api/monitors')
      if (response.ok) {
        const data = await response.json()
        setMonitors(data.map((monitor: any) => ({
          ...monitor,
          lastChecked: new Date(monitor.lastChecked),
          checks: monitor.checks.map((check: any) => ({
            ...check,
            timestamp: new Date(check.timestamp)
          }))
        })))
      } else {
        console.warn('Failed to fetch monitors:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error fetching monitors:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    }
  }

  const fetchIncidents = async () => {
    try {
      const response = await fetch('/api/incidents')
      if (response.ok) {
        const data = await response.json()
        setIncidents(data.map((incident: any) => ({
          ...incident,
          startTime: new Date(incident.startTime),
          endTime: incident.endTime ? new Date(incident.endTime) : undefined
        })))
      } else {
        console.warn('Failed to fetch incidents:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error fetching incidents:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    }
  }

  useEffect(() => {
    if (status === 'loading' || !session) return
    
    const loadData = async () => {
      await Promise.all([fetchMonitors(), fetchIncidents()])
      setLoading(false)
    }
    
    loadData()
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      Promise.all([fetchMonitors(), fetchIncidents()])
    }, 30000)
    
    return () => clearInterval(interval)
  }, [session, status])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'up':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'down':
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'up':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Online</Badge>
      case 'down':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Offline</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Unknown</Badge>
    }
  }

  const getUptimeColor = (uptime: number) => {
    if (uptime >= 99) return 'text-green-600'
    if (uptime >= 95) return 'text-yellow-600'
    return 'text-red-600'
  }

  const addMonitor = async () => {
    if (newMonitorUrl && newMonitorName) {
      try {
        const response = await fetch('/api/monitors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newMonitorName,
            url: newMonitorUrl,
            checkInterval: newMonitorInterval
          })
        })

        if (response.ok) {
          setNewMonitorUrl('')
          setNewMonitorName('')
          setNewMonitorInterval(60)
          setIsAddDialogOpen(false)
          Promise.all([fetchMonitors(), fetchIncidents()])
        } else {
          console.warn('Failed to add monitor:', response.status, response.statusText)
        }
      } catch (error) {
        // Only log network errors that aren't connection refused
        if (error instanceof Error && error.name !== 'TypeError') {
          console.warn('Error adding monitor:', error.message)
        }
        // Silently ignore connection refused errors to avoid console noise
      }
    }
  }

  const removeMonitor = async (id: string) => {
    try {
      const response = await fetch(`/api/monitors/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        Promise.all([fetchMonitors(), fetchIncidents()])
      } else {
        console.warn('Failed to remove monitor:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error removing monitor:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    }
  }

  const refreshMonitor = async (id: string) => {
    try {
      const response = await fetch(`/api/monitors/${id}`, {
        method: 'POST'
      })
      if (response.ok) {
        Promise.all([fetchMonitors(), fetchIncidents()])
      } else {
        console.warn('Failed to refresh monitor:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error refreshing monitor:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    }
  }

  const updateMonitorInterval = async (id: string, interval: number) => {
    try {
      const response = await fetch(`/api/monitors/${id}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkInterval: interval })
      })
      if (response.ok) {
        fetchMonitors()
      } else {
        console.warn('Failed to update monitor interval:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error updating monitor interval:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    }
  }

  const viewMonitorDetails = (id: string) => {
    router.push(`/monitor/${id}`)
  }

  const overallUptime = monitors.length > 0 
    ? monitors.reduce((sum, m) => sum + m.uptime, 0) / monitors.length 
    : 0

  const onlineCount = monitors.filter(m => m.status === 'up').length
  const offlineCount = monitors.filter(m => m.status === 'down').length
  const recentIncidents = incidents.slice(0, 5)

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }

  if (loading || status === 'loading' || !session) {
    return (
      <div className="min-h-screen bg-body flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-body-foreground/50" />
          <p className="text-body-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-body">
      <div className="bg-header-bg text-header-foreground py-4 px-6 shadow-md">
        <div className="container mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Naik-Turun</h1>
              <p className="text-header-foreground/80 mt-1">Ga perlu deg2an terus karena Website anda termonitor 24/7</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" />
                {session.user?.name || session.user?.email}
              </div>
              <Button variant="header" onClick={() => signOut({ callbackUrl: '/auth/signin' })}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
              <Button variant="header" onClick={() => Promise.all([fetchMonitors(), fetchIncidents()])}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="header">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Monitor
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Monitor</DialogTitle>
                    <DialogDescription>
                      Add a new website or service to monitor
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        placeholder="My Website"
                        value={newMonitorName}
                        onChange={(e) => setNewMonitorName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="url">URL</Label>
                      <Input
                        id="url"
                        placeholder="https://example.com"
                        value={newMonitorUrl}
                        onChange={(e) => setNewMonitorUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="interval">Check Interval</Label>
                      <Select value={newMonitorInterval.toString()} onValueChange={(value) => setNewMonitorInterval(parseInt(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select check interval" />
                        </SelectTrigger>
                        <SelectContent>
                          {intervalOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value.toString()}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={addMonitor} className="w-full">
                      Add Monitor
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto p-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Monitors</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{monitors.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Online</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{onlineCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Offline</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{offlineCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Uptime</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getUptimeColor(overallUptime)}`}>
                {overallUptime.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Monitors List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {monitors.map((monitor) => (
            <Card key={monitor.id} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(monitor.status)}
                    <div>
                      <CardTitle className="text-lg">{monitor.name}</CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        {monitor.url}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(monitor.status)}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => refreshMonitor(monitor.id)}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => viewMonitorDetails(monitor.id)}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMonitor(monitor.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Uptime</div>
                      <div className={`text-lg font-semibold ${getUptimeColor(monitor.uptime)}`}>
                        {monitor.uptime.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Response Time</div>
                      <div className="text-lg font-semibold">
                        {monitor.checks[0]?.responseTime > 0
                          ? `${monitor.checks[0].responseTime}ms`
                          : 'N/A'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600 flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        Check Interval
                      </div>
                      <Select
                        value={monitor.checkInterval.toString()}
                        onValueChange={(value) => updateMonitorInterval(monitor.id, parseInt(value))}
                      >
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {intervalOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value.toString()}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Next Check</div>
                      <div className="text-sm font-medium">
                        {Math.max(0, Math.ceil((monitor.checkInterval * 1000 - (Date.now() - monitor.lastChecked.getTime())) / 1000))}s
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Recent Checks</div>
                    <div className="flex gap-1 flex-wrap">
                      {monitor.checks.slice(0, 20).map((check, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full ${
                            check.status === 'up' ? 'bg-green-500' : 'bg-red-500'
                          }`}
                          title={`${check.status} - ${check.timestamp.toLocaleTimeString()}`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Last checked: {monitor.lastChecked.toLocaleString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Incidents */}
        {recentIncidents.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">Recent Incidents</h2>
            </div>
            <div className="space-y-4">
              {recentIncidents.map((incident) => (
                <Card key={incident.id} className="border-l-4 border-l-orange-500">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                          incident.resolved ? 'text-orange-500' : 'text-red-500'
                        }`} />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{incident.monitor.name}</span>
                            <Badge variant={incident.resolved ? "secondary" : "destructive"}>
                              {incident.resolved ? 'Resolved' : 'Active'}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{incident.message}</p>
                          <div className="text-xs text-gray-500">
                            Started: {incident.startTime.toLocaleString()}
                            {incident.endTime && (
                              <> • Resolved: {incident.endTime.toLocaleString()}</>
                            )}
                            {incident.duration && (
                              <> • Duration: {formatDuration(incident.duration)}</>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {monitors.length === 0 && (
          <Card className="text-center py-12 bg-body-card border-body-border">
            <CardContent>
              <Globe className="h-12 w-12 text-body-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-body-foreground mb-2">No monitors yet</h3>
              <p className="text-body-foreground/80 mb-4">Add your first website to start monitoring</p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Monitor
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}