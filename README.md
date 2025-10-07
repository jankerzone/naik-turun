# Website Monitor - 24/7 Website Monitoring System

A comprehensive 24/7 website monitoring system built with Next.js 15, providing real-time status monitoring, user authentication, and intelligent alert functionality.

## 🌟 Features

### Core Functionality
- **24/7 Website Monitoring** - Continuous website status monitoring with automatic checks every 30 seconds
- **Real-time Status Updates** - Millisecond-level status synchronization using Socket.IO
- **Intelligent Alert System** - Immediate email notifications when websites experience issues
- **Multi-user Support** - Each user can only see their own monitoring data
- **Historical Data Analysis** - 90-day monitoring history with chart analysis

### Monitoring Metrics
- **Response Time** - Precise response time monitoring in milliseconds
- **Status Codes** - Real-time HTTP status code tracking
- **Availability** - Website availability percentage statistics
- **SSL Certificate** - SSL certificate status and expiration monitoring

### User Experience
- **Responsive Design** - Perfect adaptation for desktop, tablet, and mobile
- **Dark Mode** - Support for light/dark theme switching
- **Real-time Charts** - Monitoring trend visualization using Chart.js
- **Batch Operations** - Support for bulk add, delete, and edit operations

## 🛠️ Tech Stack

### Frontend Technologies
- **Next.js 15** - React full-stack framework with App Router
- **TypeScript 5** - Type-safe JavaScript
- **Tailwind CSS** - Atomic CSS framework
- **shadcn/ui** - High-quality UI component library
- **Lucide React** - Modern icon library
- **Chart.js** - Data visualization chart library
- **Framer Motion** - Smooth animation effects

### Backend Technologies
- **Next.js API Routes** - Server-side API
- **Prisma ORM** - Modern database ORM
- **SQLite** - Lightweight database
- **NextAuth.js** - Complete authentication solution
- **Socket.IO** - Real-time bidirectional communication
- **Node-cron** - Scheduled task management
- **Nodemailer** - Email sending service

### Development Tools
- **ESLint** - Code quality checking
- **TypeScript** - Static type checking
- **Hot Reload** - Hot reload development experience

## 📦 Project Structure

```
website-monitor/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (dashboard)/        # Protected route group
│   │   │   ├── dashboard/      # Dashboard page
│   │   │   ├── monitors/       # Monitor management
│   │   │   └── settings/       # User settings
│   │   ├── api/                # API routes
│   │   │   ├── auth/           # Authentication API
│   │   │   ├── monitors/       # Monitoring API
│   │   │   └── status/         # Status API
│   │   ├── auth/               # Authentication pages
│   │   └── globals.css         # Global styles
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── auth/               # Authentication components
│   │   ├── dashboard/          # Dashboard components
│   │   └── monitors/           # Monitoring components
│   ├── lib/                    # Utility libraries
│   │   ├── auth.ts             # NextAuth configuration
│   │   ├── db.ts               # Database connection
│   │   ├── email.ts            # Email service
│   │   ├── monitor.ts          # Monitoring logic
│   │   ├── socket.ts           # Socket.IO configuration
│   │   └── utils.ts            # Utility functions
│   └── types/                  # TypeScript type definitions
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── migrations/             # Database migrations
├── public/                     # Static assets
├── .env.local                  # Environment variables
└── README.md                   # Project documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation Steps

1. **Clone the project**
```bash
git clone <repository-url>
cd website-monitor
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create `.env.local` file:
```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth.js
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Email configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

4. **Initialize database**
```bash
npx prisma generate
npm run db:push
```

5. **Start development server**
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the application.

## 📊 Database Schema

### User Table
```sql
- id: Primary key
- email: Email address (unique)
- name: Username
- createdAt: Creation time
- updatedAt: Update time
```

### Website Monitor Table
```sql
- id: Primary key
- url: Website URL
- name: Website name
- userId: User ID (foreign key)
- isActive: Whether monitoring is enabled
- checkInterval: Check interval (seconds)
- timeout: Timeout (seconds)
- createdAt: Creation time
- updatedAt: Update time
```

### Monitor Log Table
```sql
- id: Primary key
- websiteId: Website ID (foreign key)
- status: HTTP status code
- responseTime: Response time (milliseconds)
- checkedAt: Check time
- errorMessage: Error message
```

### Alert Table
```sql
- id: Primary key
- websiteId: Website ID (foreign key)
- type: Alert type
- message: Alert message
- isResolved: Whether resolved
- createdAt: Creation time
```

## 🔧 API Endpoints

### Authentication Endpoints
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout
- `GET /api/auth/session` - Get session information

### Monitor Endpoints
- `GET /api/monitors` - Get user monitor list
- `POST /api/monitors` - Add new monitor
- `PUT /api/monitors/[id]` - Update monitor settings
- `DELETE /api/monitors/[id]` - Delete monitor

### Status Endpoints
- `GET /api/status/[id]` - Get website status
- `GET /api/status/[id]/history` - Get historical data

## 🎨 UI Components

### Authentication Components
- `SignInForm` - Login form
- `SignUpForm` - Registration form
- `AuthLayout` - Authentication page layout

### Dashboard Components
- `DashboardLayout` - Dashboard layout
- `StatsCard` - Statistics card
- `StatusChart` - Status chart
- `RecentActivity` - Recent activity

### Monitor Components
- `MonitorCard` - Monitor card
- `MonitorForm` - Monitor form
- `StatusIndicator` - Status indicator
- `ResponseTimeChart` - Response time chart

## 🔄 Real-time Features

### Socket.IO Events
- `monitorUpdate` - Monitor status update
- `alertTriggered` - Alert triggered
- `userConnected` - User connected
- `userDisconnected` - User disconnected

### Automatic Monitoring
- Website status check every 30 seconds
- Automatic response time and status code logging
- Immediate email notifications for abnormal status
- Automatic recovery detection and notification

## 🎯 Core Features Deep Dive

### 1. Smart Monitoring Algorithm
```typescript
// Monitoring logic example
const checkWebsite = async (website: Website) => {
  const startTime = Date.now();
  
  try {
    const response = await fetch(website.url, {
      method: 'GET',
      timeout: website.timeout * 1000
    });
    
    const responseTime = Date.now() - startTime;
    
    // Log monitoring result
    await logMonitorResult(website.id, response.status, responseTime);
    
    // Check if alert needs to be sent
    if (response.status >= 400 || responseTime > 5000) {
      await triggerAlert(website, response.status, responseTime);
    }
    
  } catch (error) {
    await logMonitorResult(website.id, 0, 0, error.message);
    await triggerAlert(website, 0, 0, error.message);
  }
};
```

### 2. Real-time Status Synchronization
```typescript
// Socket.IO real-time updates
io.to(`user_${userId}`).emit('monitorUpdate', {
  websiteId: website.id,
  status: status,
  responseTime: responseTime,
  timestamp: new Date()
});
```

### 3. User Data Isolation
```typescript
// Ensure users can only access their own data
export const getUserMonitors = async (userId: string) => {
  return await db.website.findMany({
    where: { userId },
    include: {
      _count: {
        select: { logs: true }
      }
    }
  });
};
```

## 🧪 Testing

### Run Tests
```bash
npm run test
```

### Code Quality Check
```bash
npm run lint
npm run type-check
```

## 📈 Performance Optimization

### Frontend Optimization
- Use React.memo to optimize component rendering
- Implement virtual scrolling for large datasets
- Image lazy loading and compression
- Code splitting and dynamic imports

### Backend Optimization
- Database query optimization and indexing
- API response caching
- Connection pool management
- Scheduled task optimization

### Database Optimization
- Add indexes for frequently queried fields
- Regular cleanup of expired data
- Query result caching
- Connection reuse

## 🔒 Security Features

### Authentication Security
- Secure JWT token storage
- Automatic logout on session timeout
- CSRF protection
- Encrypted password storage

### Data Security
- Complete user data isolation
- SQL injection protection
- XSS attack protection
- API rate limiting

### Network Security
- HTTPS enforcement
- Security headers configuration
- CORS configuration
- Input validation and sanitization

## 🚀 Deployment Guide

### Production Deployment

1. **Build the project**
```bash
npm run build
```

2. **Configure production environment variables**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/monitor"
NEXTAUTH_SECRET="production-secret-key"
NEXTAUTH_URL="https://your-domain.com"
SMTP_HOST="smtp.your-provider.com"
```

3. **Start production server**
```bash
npm start
```

### Docker Deployment
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

### Vercel Deployment
1. Connect GitHub repository to Vercel
2. Configure environment variables
3. Automatic deployment and updates

## 🤝 Contributing Guidelines

### Development Workflow
1. Fork the project
2. Create feature branch
3. Submit code changes
4. Create Pull Request

### Code Standards
- Use TypeScript strict mode
- Follow ESLint rules
- Write clear comments
- Keep components concise

### Commit Convention
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Code formatting adjustments
refactor: Code refactoring
test: Add tests
```

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details

## 🆘 Troubleshooting

### Common Issues

**Q: Authentication page cannot be accessed?**
A: Check if environment variables are correctly set, ensure NEXTAUTH_SECRET and NEXTAUTH_URL are configured.

**Q: Monitoring not working?**
A: Check if scheduled tasks are running normally, view server logs to confirm monitoring logic execution.

**Q: Email notifications not sending?**
A: Verify SMTP configuration is correct, check email app password settings.

**Q: Database connection failed?**
A: Confirm database file permissions are correct, check DATABASE_URL configuration.

### Debugging Tips
- Check browser console errors
- Review server logs
- Use database client to view data
- Test API endpoint responses

## 📞 Support

For questions or suggestions, please:
- Create GitHub Issue
- Send email to support@example.com
- View documentation and FAQ

---

**Website Monitor** - Making website monitoring simple and powerful 🚀