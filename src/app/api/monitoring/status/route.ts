import { NextResponse } from 'next/server'
import { monitoringService } from '@/lib/monitoring'

export async function GET() {
  try {
    const status = monitoringService.getStatus()
    return NextResponse.json(status)
  } catch (error) {
    console.error('Error getting monitoring status:', error)
    return NextResponse.json(
      { error: 'Failed to get monitoring status' },
      { status: 500 }
    )
  }
}