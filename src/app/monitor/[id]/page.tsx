'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  Shield,
  ShieldAlert,
  Calendar
} from 'lucide-react'

interface MonitorDetail {
  id: string
  name: string
  url: string
  status: 'up' | 'down' | 'unknown'
  uptime: number
  checkInterval: number
  createdAt: string
  lastChecked: string
  checks: MonitorCheck[]
  incidents: Incident[]
  sslValid?: boolean | null
  sslAlgorithm?: string | null
  sslExpiryDate?: string | null
  sslDaysRemaining?: number | null
}

interface MonitorCheck {
  id: string
  status: 'up' | 'down'
  responseTime: number
  timestamp: string
}

interface Incident {
  id: string
  type: string
  message: string
  startTime: string
  endTime?: string
  resolved: boolean
  duration?: number
}

interface DayData {
  date: Date
  uptime: number
  totalChecks: number
  upChecks: number
  downChecks: number
  avgResponseTime: number
  incidents: number
}

export default function MonitorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [monitor, setMonitor] = useState<MonitorDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [calendarData, setCalendarData] = useState<Map<string, DayData>>(new Map())

  const fetchMonitorDetail = async () => {
    try {
      const response = await fetch(`/api/monitors/${params.id}/detail`)
      if (response.ok) {
        const data = await response.json()
        setMonitor(data)
      } else {
        console.warn('Failed to fetch monitor detail:', response.status, response.statusText)
      }
    } catch (error) {
      // Only log network errors that aren't connection refused
      if (error instanceof Error && error.name !== 'TypeError') {
        console.warn('Error fetching monitor detail:', error.message)
      }
      // Silently ignore connection refused errors to avoid console noise
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (params.id) {
      fetchMonitorDetail()
    }
  }, [params.id])

  useEffect(() => {
    if (monitor) {
      generateCalendarData()
    }
  }, [monitor, currentDate])

  const generateCalendarData = () => {
    if (!monitor) return

    const data = new Map<string, DayData>()
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    // Get all days in the current month
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    
    // Initialize all days in the month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day)
      const dateKey = date.toISOString().split('T')[0]
      data.set(dateKey, {
        date,
        uptime: 0,
        totalChecks: 0,
        upChecks: 0,
        downChecks: 0,
        avgResponseTime: 0,
        incidents: 0
      })
    }

    // Process checks and populate data
    monitor.checks.forEach(check => {
      const checkDate = new Date(check.timestamp)
      if (checkDate.getFullYear() === year && checkDate.getMonth() === month) {
        const dateKey = checkDate.toISOString().split('T')[0]
        const dayData = data.get(dateKey)
        if (dayData) {
          dayData.totalChecks++
          if (check.status === 'up') {
            dayData.upChecks++
          } else {
            dayData.downChecks++
          }
          dayData.avgResponseTime += check.responseTime
        }
      }
    });

    // Process incidents
    monitor.incidents.forEach(incident => {
      const incidentDate = new Date(incident.startTime)
      if (incidentDate.getFullYear() === year && incidentDate.getMonth() === month) {
        const dateKey = incidentDate.toISOString().split('T')[0]
        const dayData = data.get(dateKey)
        if (dayData) {
          dayData.incidents++
        }
      }
    });

    // Calculate final metrics
    data.forEach(dayData => {
      if (dayData.totalChecks > 0) {
        dayData.uptime = (dayData.upChecks / dayData.totalChecks) * 100
        dayData.avgResponseTime = Math.round(dayData.avgResponseTime / dayData.totalChecks)
      }
    });

    setCalendarData(data)
  }

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (number | null)[] = []
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }
    
    return days
  }

  const getDayStatus = (day: number | null) => {
    if (!day || !monitor) return null

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const date = new Date(year, month, day)
    const dateKey = date.toISOString().split('T')[0]
    const dayData = calendarData.get(dateKey)

    if (!dayData || dayData.totalChecks === 0) {
      return 'no-data'
    }

    if (dayData.uptime >= 99) {
      return 'excellent'
    } else if (dayData.uptime >= 95) {
      return 'good'
    } else if (dayData.uptime >= 90) {
      return 'fair'
    } else {
      return 'poor'
    }
  }

  const getDayColor = (status: string | null) => {
    switch (status) {
      case 'excellent':
        return 'bg-green-500 hover:bg-green-600'
      case 'good':
        return 'bg-green-400 hover:bg-green-500'
      case 'fair':
        return 'bg-yellow-400 hover:bg-yellow-500'
      case 'poor':
        return 'bg-red-400 hover:bg-red-500'
      case 'no-data':
        return 'bg-gray-200 hover:bg-gray-300'
      default:
        return 'bg-gray-100'
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  if (loading) {
    return (
      <div className="min-h-screen bg-detail-bg flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-detail-foreground/50" />
          <p className="text-detail-foreground">Loading monitor details...</p>
        </div>
      </div>
    )
  }

  if (!monitor) {
    return (
      <div className="min-h-screen bg-detail-bg flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-detail-foreground/50 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-detail-foreground mb-2">Monitor Not Found</h2>
          <p className="text-detail-foreground/80 mb-4">The monitor you are looking for does not exist.</p>
          <Button variant="header" onClick={() => router.push('/')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const currentMonthUptime = Array.from(calendarData.values())
    .filter(day => day.totalChecks > 0)
    .reduce((sum, day) => sum + day.uptime, 0) / 
    Math.max(1, Array.from(calendarData.values()).filter(day => day.totalChecks > 0).length)

  return (
    <div className="min-h-screen bg-detail-bg text-detail-foreground">
      <div className="bg-header-bg text-header-foreground py-4 px-6 shadow-md">
        <div className="container mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="header" onClick={() => router.push('/')}>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-3xl font-bold">{monitor.name}</h1>
                <p className="text-header-foreground/80">{monitor.url}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {monitor.status === 'up' ? (
                <CheckCircle className="h-5 w-5 text-green-400" />
              ) : monitor.status === 'down' ? (
                <XCircle className="h-5 w-5 text-red-400" />
              ) : (
                <Clock className="h-5 w-5 text-gray-300" />
              )}
              <Badge className={
                monitor.status === 'up' ? 'bg-green-500/20 text-green-300 hover:bg-green-500/30' :
                monitor.status === 'down' ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' :
                'bg-gray-500/20 text-gray-300 hover:bg-gray-500/30'
              }>
                {monitor.status === 'up' ? 'Online' :
                 monitor.status === 'down' ? 'Offline' : 'Unknown'}
              </Badge>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto p-6">

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Uptime</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {monitor.uptime.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Uptime</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {currentMonthUptime.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">SSL Certificate</CardTitle>
              {monitor.sslValid === true ? (
                <Shield className="h-4 w-4 text-green-500" />
              ) : monitor.sslValid === false ? (
                <ShieldAlert className="h-4 w-4 text-red-500" />
              ) : (
                <Shield className="h-4 w-4 text-gray-400" />
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {monitor.sslValid === true ? (
                  <div className="text-lg font-bold text-green-600">Valid</div>
                ) : monitor.sslValid === false ? (
                  <div className="text-lg font-bold text-red-600">Invalid</div>
                ) : (
                  <div className="text-lg font-bold text-gray-500">Unknown</div>
                )}
                {monitor.sslDaysRemaining !== null && monitor.sslDaysRemaining !== undefined && (
                  <div className="text-sm text-gray-600">
                    {monitor.sslDaysRemaining > 0
                      ? `${monitor.sslDaysRemaining} days remaining`
                      : 'Expired'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Incidents</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {monitor.incidents.filter(i => !i.resolved).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendar View */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Uptime Calendar - {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Legend */}
            <div className="flex items-center gap-4 mb-4 text-sm">
              <span className="text-gray-600">Legend:</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span>Excellent (≥99%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-green-400 rounded"></div>
                <span>Good (≥95%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                <span>Fair (≥90%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-red-400 rounded"></div>
                <span>Poor (&lt;90%)</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <span>No Data</span>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {dayNames.map(day => (
                <div key={day} className="text-center text-sm font-medium text-gray-600 p-2">
                  {day}
                </div>
              ))}
              
              {/* Calendar days */}
              {getDaysInMonth().map((day, index) => {
                const status = getDayStatus(day)
                const dateKey = day ? new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0] : ''
                const dayData = day ? calendarData.get(dateKey) : null
                
                return (
                  <div
                    key={index}
                    className={`aspect-square flex flex-col items-center justify-center rounded-lg cursor-pointer transition-colors ${day ? getDayColor(status) : ''}`}
                    title={day && dayData ? `
                      ${monthNames[currentDate.getMonth()]} ${day}, ${currentDate.getFullYear()}
                      Uptime: ${dayData.uptime.toFixed(1)}%
                      Checks: ${dayData.totalChecks}
                      Incidents: ${dayData.incidents}
                      Avg Response: ${dayData.avgResponseTime}ms
                    ` : ''}
                  >
                    {day && (
                      <>
                        <div className="text-sm font-medium">{day}</div>
                        {dayData && dayData.totalChecks > 0 && (
                          <div className="text-xs">
                            {dayData.uptime.toFixed(0)}%
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* SSL Certificate Details */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              SSL Certificate Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                <div className="flex items-center gap-2">
                  {monitor.sslValid === true ? (
                    <>
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="text-green-600 font-medium">Valid</span>
                    </>
                  ) : monitor.sslValid === false ? (
                    <>
                      <ShieldAlert className="h-4 w-4 text-red-500" />
                      <span className="text-red-600 font-medium">Invalid</span>
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500 font-medium">Not Checked</span>
                    </>
                  )}
                </div>
              </div>
              
              {monitor.sslAlgorithm && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Algorithm</h3>
                  <p className="font-medium">{monitor.sslAlgorithm}</p>
                </div>
              )}
              
              {monitor.sslExpiryDate && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Expiry Date</h3>
                  <p className="font-medium">{new Date(monitor.sslExpiryDate).toLocaleDateString()}</p>
                </div>
              )}
              
              {monitor.sslDaysRemaining !== null && monitor.sslDaysRemaining !== undefined && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Days Remaining</h3>
                  <p className={`font-medium ${
                    monitor.sslDaysRemaining > 30
                      ? 'text-green-600'
                      : monitor.sslDaysRemaining > 7
                        ? 'text-yellow-600'
                        : 'text-red-600'
                  }`}>
                    {monitor.sslDaysRemaining > 0
                      ? `${monitor.sslDaysRemaining} days`
                      : 'Expired'}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        {monitor.incidents.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Recent Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monitor.incidents.slice(0, 10).map((incident) => (
                  <div key={incident.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${incident.resolved ? 'text-orange-500' : 'text-red-500'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={incident.resolved ? "secondary" : "destructive"}>
                          {incident.resolved ? 'Resolved' : 'Active'}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(incident.startTime).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{incident.message}</p>
                      {incident.duration && (
                        <p className="text-xs text-gray-500 mt-1">
                          Duration: {formatDuration(incident.duration)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
