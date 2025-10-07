import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { SSLChecker } from '@/lib/ssl-checker'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if monitor belongs to user
    const monitor = await db.monitor.findUnique({
      where: { id: params.id }
    })

    if (!monitor || monitor.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Monitor not found' },
        { status: 404 }
      )
    }

    await db.monitor.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting monitor:', error)
    return NextResponse.json(
      { error: 'Failed to delete monitor' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if monitor belongs to user
    const monitor = await db.monitor.findUnique({
      where: { id: params.id }
    })

    if (!monitor || monitor.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Monitor not found' },
        { status: 404 }
      )
    }

    // Trigger an immediate check for this monitor
    const startTime = Date.now()
    let status: 'up' | 'down' = 'down'
    let responseTime = 0

    try {
      const response = await fetch(monitor.url, {
        method: 'GET',
        signal: AbortSignal.timeout(10000) // 10 second timeout
      })
      
      responseTime = Date.now() - startTime
      status = response.ok ? 'up' : 'down'
    } catch (error) {
      status = 'down'
      responseTime = 0
    }

    // Check SSL certificate
    const sslResult = await SSLChecker.checkSSL(monitor.url)

    // Save the check result
    await db.monitorCheck.create({
      data: {
        monitorId: params.id,
        status,
        responseTime
      }
    })

    // Update monitor status and calculate uptime
    const recentChecks = await db.monitorCheck.findMany({
      where: { monitorId: params.id },
      orderBy: { timestamp: 'desc' },
      take: 100
    })

    const upCount = recentChecks.filter(check => check.status === 'up').length
    const uptime = recentChecks.length > 0 ? (upCount / recentChecks.length) * 100 : 0

    await db.monitor.update({
      where: { id: params.id },
      data: {
        status,
        uptime,
        lastChecked: new Date(),
        sslValid: sslResult.valid,
        sslAlgorithm: sslResult.algorithm,
        sslExpiryDate: sslResult.expiryDate,
        sslDaysRemaining: sslResult.daysRemaining
      }
    })

    // Check for incidents
    const lastCheck = recentChecks[1] // Second most recent check
    if (lastCheck && lastCheck.status === 'up' && status === 'down') {
      // Service went down
      await db.incident.create({
        data: {
          monitorId: params.id,
          type: 'downtime',
          message: 'Service became unavailable',
          startTime: new Date()
        }
      })
    } else if (lastCheck && lastCheck.status === 'down' && status === 'up') {
      // Service recovered
      const openIncident = await db.incident.findFirst({
        where: {
          monitorId: params.id,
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
      }
    }

    return NextResponse.json({
      status,
      responseTime,
      uptime,
      timestamp: new Date(),
      sslInfo: {
        valid: sslResult.valid,
        algorithm: sslResult.algorithm,
        expiryDate: sslResult.expiryDate,
        daysRemaining: sslResult.daysRemaining,
        error: sslResult.error
      }
    })
  } catch (error) {
    console.error('Error checking monitor:', error)
    return NextResponse.json(
      { error: 'Failed to check monitor' },
      { status: 500 }
    )
  }
}