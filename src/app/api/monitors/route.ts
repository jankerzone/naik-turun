import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const monitors = await db.monitor.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        checks: {
          orderBy: { timestamp: 'desc' },
          take: 50
        },
        incidents: {
          orderBy: { startTime: 'desc' },
          take: 10
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(monitors)
  } catch (error) {
    console.error('Error fetching monitors:', error)
    return NextResponse.json(
      { error: 'Failed to fetch monitors' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { name, url, checkInterval = 60 } = await request.json()

    if (!name || !url) {
      return NextResponse.json(
        { error: 'Name and URL are required' },
        { status: 400 }
      )
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      )
    }

    // Validate check interval
    const validIntervals = [30, 60, 120, 300, 600, 1800, 3600] // 30s to 1h
    if (!validIntervals.includes(checkInterval)) {
      return NextResponse.json(
        { error: 'Invalid check interval. Valid options: 30, 60, 120, 300, 600, 1800, 3600 seconds' },
        { status: 400 }
      )
    }

    const monitor = await db.monitor.create({
      data: {
        name,
        url,
        status: 'unknown',
        checkInterval,
        userId: session.user.id
      }
    })

    return NextResponse.json(monitor, { status: 201 })
  } catch (error) {
    console.error('Error creating monitor:', error)
    return NextResponse.json(
      { error: 'Failed to create monitor' },
      { status: 500 }
    )
  }
}