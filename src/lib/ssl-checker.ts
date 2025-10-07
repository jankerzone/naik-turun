import https from 'https'
import { URL } from 'url'

export interface SSLCertificateInfo {
  valid: boolean | null
  algorithm: string | null
  expiryDate: Date | null
  daysRemaining: number | null
  error?: string
}

export class SSLChecker {
  static async checkSSL(url: string): Promise<SSLCertificateInfo> {
    try {
      // Parse URL to extract hostname
      const parsedUrl = new URL(url)
      const hostname = parsedUrl.hostname
      const port = parsedUrl.port || (parsedUrl.protocol === 'https:' ? '443' : '80')

      // Only check HTTPS URLs
      if (parsedUrl.protocol !== 'https:') {
        return {
          valid: false,
          algorithm: null,
          expiryDate: null,
          daysRemaining: null,
          error: 'Not an HTTPS URL'
        }
      }

      return new Promise((resolve) => {
        const options = {
          hostname,
          port: parseInt(port),
          method: 'GET',
          rejectUnauthorized: false, // Allow self-signed certificates
          timeout: 10000 // 10 seconds timeout
        }

        const req = https.request(options, (res) => {
          const socket = res.socket
          const cert = (socket as any).getPeerCertificate()

          if (!cert || !cert.raw) {
            resolve({
              valid: false,
              algorithm: null,
              expiryDate: null,
              daysRemaining: null,
              error: 'No SSL certificate found'
            })
            return
          }

          try {
            // Check if certificate is valid
            const valid = (res.socket as any)?.authorized || false
            
            // Extract algorithm information
            const algorithm = cert.sigalg ? cert.sigalg.replace('SHA', 'SHA-') : null
            
            // Extract expiry date
            const expiryDate = new Date(cert.valid_to)
            
            // Calculate days remaining
            const now = new Date()
            const diffTime = expiryDate.getTime() - now.getTime()
            const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            
            resolve({
              valid,
              algorithm,
              expiryDate,
              daysRemaining
            })
          } catch (error) {
            resolve({
              valid: false,
              algorithm: null,
              expiryDate: null,
              daysRemaining: null,
              error: error instanceof Error ? error.message : 'Unknown error parsing certificate'
            })
          }
        })

        req.on('error', (error) => {
          resolve({
            valid: false,
            algorithm: null,
            expiryDate: null,
            daysRemaining: null,
            error: error.message
          })
        })

        req.on('timeout', () => {
          req.destroy()
          resolve({
            valid: false,
            algorithm: null,
            expiryDate: null,
            daysRemaining: null,
            error: 'SSL check timeout'
          })
        })

        req.end()
      })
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
}