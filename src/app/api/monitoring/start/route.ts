import { NextResponse } from 'next/server'
import { monitoringService } from '@/lib/monitoring'

export async function POST() {
  try {
    monitoringService.start()
    return NextResponse.json({ 
      success: true, 
      message: 'Monitoring service started' 
    })
  } catch (error) {
    console.error('Error starting monitoring service:', error)
    return NextResponse.json(
      { error: 'Failed to start monitoring service' },
      { status: 500 }
    )
  }
}