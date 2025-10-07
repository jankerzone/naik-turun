import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PUT(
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
    const existingMonitor = await db.monitor.findUnique({
      where: { id: params.id }
    })

    if (!existingMonitor || existingMonitor.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Monitor not found' },
        { status: 404 }
      )
    }

    const { name, url, checkInterval } = await request.json()
    
    const updateData: any = {}
    
    if (name) updateData.name = name
    if (url) {
      // Validate URL format
      try {
        new URL(url)
        updateData.url = url
      } catch {
        return NextResponse.json(
          { error: 'Invalid URL format' },
          { status: 400 }
        )
      }
    }
    
    if (checkInterval !== undefined) {
      // Validate check interval
      const validIntervals = [30, 60, 120, 300, 600, 1800, 3600] // 30s to 1h
      if (!validIntervals.includes(checkInterval)) {
        return NextResponse.json(
          { error: 'Invalid check interval. Valid options: 30, 60, 120, 300, 600, 1800, 3600 seconds' },
          { status: 400 }
        )
      }
      updateData.checkInterval = checkInterval
    }

    const monitor = await db.monitor.update({
      where: { id: params.id },
      data: updateData
    })

    return NextResponse.json(monitor)
  } catch (error) {
    console.error('Error updating monitor settings:', error)
    return NextResponse.json(
      { error: 'Failed to update monitor settings' },
      { status: 500 }
    )
  }
}