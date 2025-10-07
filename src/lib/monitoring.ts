import { db } from '@/lib/db'
import { SSLChecker, SSLCertificateInfo } from '@/lib/ssl-checker'

interface CheckResult {
  status: 'up' | 'down'
  responseTime: number
  error?: string
}

interface SSLCheckResult {
  valid: boolean | null
  algorithm: string | null
  expiryDate: Date | null
  daysRemaining: number | null
  error?: string
}

export class MonitoringService {
  private static instance: MonitoringService
  private intervalId: NodeJS.Timeout | null = null
  private isRunning = false

  private constructor() {}

  static getInstance(): MonitoringService {
    if (!MonitoringService.instance) {
      MonitoringService.instance = new MonitoringService()
    }
    return MonitoringService.instance
  }

  async checkWebsite(url: string): Promise<CheckResult> {
    const startTime = Date.now()
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(10000), // 10 second timeout
        headers: {
          'User-Agent': 'WebsiteMonitor/1.0'
        }
      })
      
      const responseTime = Date.now() - startTime
      
      return {
        status: response.ok ? 'up' : 'down',
        responseTime
      }
    } catch (error) {
      return {
        status: 'down',
        responseTime: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async checkSSL(url: string): Promise<SSLCheckResult> {
    try {
      const sslInfo = await SSLChecker.checkSSL(url)
      return sslInfo
    } catch (error) {
      return {
        valid: false,
        algorithm: null,
        expiryDate: null,
        daysRemaining: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async performCheck(monitorId: string): Promise<void> {
    try {
      const monitor = await db.monitor.findUnique({
        where: { id: monitorId }
      })

      if (!monitor) {
        console.error(`Monitor ${monitorId} not found`)
        return
      }

      const result = await this.checkWebsite(monitor.url)
      const sslResult = await this.checkSSL(monitor.url)

      // Save the check result
      await db.monitorCheck.create({
        data: {
          monitorId,
          status: result.status,
          responseTime: result.responseTime
        }
      })

      // Get recent checks to calculate uptime
      const recentChecks = await db.monitorCheck.findMany({
        where: { monitorId },
        orderBy: { timestamp: 'desc' },
        take: 100
      })

      const upCount = recentChecks.filter(check => check.status === 'up').length
      const uptime = recentChecks.length > 0 ? (upCount / recentChecks.length) * 100 : 0

      // Update monitor status with SSL information
      await db.monitor.update({
        where: { id: monitorId },
        data: {
          status: result.status,
          uptime,
          lastChecked: new Date(),
          sslValid: sslResult.valid,
          sslAlgorithm: sslResult.algorithm,
          sslExpiryDate: sslResult.expiryDate,
          sslDaysRemaining: sslResult.daysRemaining
        }
      })

      // Check for incidents
      await this.handleIncidents(monitorId, result.status, recentChecks)

      console.log(`Checked ${monitor.url}: ${result.status} (${result.responseTime}ms)`)
      if (sslResult.valid !== null) {
        console.log(`SSL Status: ${sslResult.valid ? 'Valid' : 'Invalid'}, Algorithm: ${sslResult.algorithm || 'Unknown'}, Days remaining: ${sslResult.daysRemaining || 'Unknown'}`)
      }
    } catch (error) {
      console.error(`Error checking monitor ${monitorId}:`, error)
    }
  }

  private async handleIncidents(
    monitorId: string, 
    currentStatus: 'up' | 'down', 
    recentChecks: any[]
  ): Promise<void> {
    const lastCheck = recentChecks[1] // Second most recent check

    if (lastCheck) {
      if (lastCheck.status === 'up' && currentStatus === 'down') {
        // Service went down
        await db.incident.create({
          data: {
            monitorId,
            type: 'downtime',
            message: 'Service became unavailable',
            startTime: new Date()
          }
        })
        console.log(`Incident created: Service went down for monitor ${monitorId}`)
      } else if (lastCheck.status === 'down' && currentStatus === 'up') {
        // Service recovered
        const openIncident = await db.incident.findFirst({
          where: {
            monitorId,
            resolved: false
          },
          orderBy: { startTime: 'desc' }
        })

        if (openIncident) {
          const duration = Math.floor((Date.now() - openIncident.startTime.getTime()) / 1000)
          await db.incident.update({
            where: { id: openIncident.id },
            data: {
              resolved: true,
              endTime: new Date(),
              duration,
              type: 'recovery',
              message: 'Service recovered'
            }
          })
          console.log(`Incident resolved: Service recovered for monitor ${monitorId}`)
        }
      }
    }
  }

  async checkAllMonitors(): Promise<void> {
    try {
      const monitors = await db.monitor.findMany()

      // Filter monitors that are due for checking based on their individual intervals
      const monitorsToCheck = monitors.filter(monitor => {
        const timeSinceLastCheck = monitor.lastChecked 
          ? Date.now() - monitor.lastChecked.getTime()
          : Infinity
        
        return timeSinceLastCheck >= monitor.checkInterval * 1000
      })

      // Run checks in parallel but limit concurrency
      const batchSize = 5
      for (let i = 0; i < monitorsToCheck.length; i += batchSize) {
        const batch = monitorsToCheck.slice(i, i + batchSize)
        await Promise.all(
          batch.map(monitor => this.performCheck(monitor.id))
        )
      }
    } catch (error) {
      console.error('Error in checkAllMonitors:', error)
    }
  }

  start(): void {
    if (this.isRunning) {
      console.log('Monitoring service is already running')
      return
    }

    console.log('Starting monitoring service...')
    this.isRunning = true

    // Perform initial check
    this.checkAllMonitors()

    // Set up periodic checks every minute
    this.intervalId = setInterval(() => {
      this.checkAllMonitors()
    }, 60000) // 1 minute

    console.log('Monitoring service started - checking every minute')
  }

  stop(): void {
    if (!this.isRunning) {
      console.log('Monitoring service is not running')
      return
    }

    console.log('Stopping monitoring service...')
    this.isRunning = false

    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }

    console.log('Monitoring service stopped')
  }

  getStatus(): { isRunning: boolean; intervalId: NodeJS.Timeout | null } {
    return {
      isRunning: this.isRunning,
      intervalId: this.intervalId
    }
  }
}

// Export singleton instance
export const monitoringService = MonitoringService.getInstance()