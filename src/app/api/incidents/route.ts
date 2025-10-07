import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const monitorId = searchParams.get('monitorId')
    
    // If monitorId is provided, check if it belongs to the user
    if (monitorId) {
      const monitor = await db.monitor.findUnique({
        where: { id: monitorId }
      })

      if (!monitor || monitor.userId !== session.user.id) {
        return NextResponse.json(
          { error: 'Monitor not found' },
          { status: 404 }
        )
      }
    }
    
    const incidents = await db.incident.findMany({
      where: monitorId ? { monitorId } : {
        monitor: {
          userId: session.user.id
        }
      },
      include: {
        monitor: {
          select: {
            name: true,
            url: true
          }
        }
      },
      orderBy: { startTime: 'desc' },
      take: 100
    })

    return NextResponse.json(incidents)
  } catch (error) {
    console.error('Error fetching incidents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch incidents' },
      { status: 500 }
    )
  }
}