'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'

export function MonitoringInitializer() {
  const { data: session, status } = useSession()

  useEffect(() => {
    // Only start monitoring if user is authenticated
    if (status === 'authenticated') {
      // Start the monitoring service when the component mounts
      const startMonitoring = async () => {
        try {
          const response = await fetch('/api/monitoring/start', {
            method: 'POST'
          })
          if (response.ok) {
            console.log('Monitoring service started')
          }
        } catch (error) {
          console.error('Failed to start monitoring service:', error)
        }
      }

      startMonitoring()
    }
  }, [status])

  return null
}