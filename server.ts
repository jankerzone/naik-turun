// server.ts - Modified for Vercel deployment
import { config } from 'dotenv';
import next from 'next';

// Load environment variables from .env.local
config({ path: '.env.local' });

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

// Create Next.js app
const app = next({
  dev,
  hostname,
  port,
  dir: process.cwd(),
  // In production, use the current directory where .next is located
  conf: dev ? undefined : { distDir: './.next' }
});

const handler = app.getRequestHandler();

// Start the server
app.prepare().then(() => {
  // For Vercel deployment, we don't need to create a custom server
  // Vercel will handle the serverless functions automatically
  if (dev) {
    // Only start the server in development mode
    const { createServer } = require('http');
    const server = createServer(async (req, res) => {
      try {
        await handler(req, res);
      } catch (err) {
        console.error('Error occurred handling', req.url, err);
        res.statusCode = 500;
        res.end('internal server error');
      }
    });
    
    server.listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
  } else {
    console.log('Server is ready for Vercel deployment');
  }
});
