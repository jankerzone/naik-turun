# Vercel Deployment Guide with Supabase

This guide will help you deploy your Next.js application to Vercel using Supabase for authentication and database.

## Prerequisites

1. A Vercel account
2. A Supabase account (free tier available)
3. Your project code pushed to a Git repository (GitHub, GitLab, or Bitbucket)

## Setting Up Supabase

1. **Create a Supabase project**:
   - Go to [supabase.com](https://supabase.com) and sign up
   - Click "New Project" and fill in the details
   - Wait for the project to be created (this may take a few minutes)

2. **Get your Supabase credentials**:
   - Go to your project's Settings > Database
   - Find the "Connection string" section
   - Copy the URI and keep it for the environment variables

   - Also go to Settings > API
   - Copy the Project URL and the service_role key

## Environment Variables

Before deploying, you need to set up the following environment variables in your Vercel project:

1. **DATABASE_URL**: Your Supabase PostgreSQL connection string
   - Format: `postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres`

2. **DIRECT_URL**: Your Supabase PostgreSQL connection string (for migrations)
   - Same as DATABASE_URL

3. **NEXTAUTH_SECRET**: A random secret string for NextAuth.js
   - You can generate one with: `openssl rand -base64 32`

4. **NEXTAUTH_URL**: Your deployed application URL
   - Format: `https://your-app-name.vercel.app`

5. **NEXT_PUBLIC_SUPABASE_URL**: Your Supabase project URL
   - Format: `https://[YOUR-PROJECT-REF].supabase.co`

6. **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Your Supabase anonymous key
   - From your Supabase project Settings > API

7. **SUPABASE_SERVICE_ROLE_KEY**: Your Supabase service role key
   - From your Supabase project Settings > API

8. **SMTP_HOST**, **SMTP_PORT**, **SMTP_USER**, **SMTP_PASS** (Optional)
   - For email functionality if needed

## Deployment Steps

1. **Connect your Git repository to Vercel**
   - Log in to your Vercel account
   - Click "New Project"
   - Select your Git repository
   - Click "Import"

2. **Configure Environment Variables**
   - In your Vercel project dashboard, go to "Settings" > "Environment Variables"
   - Add all the required environment variables listed above
   - Click "Save"

3. **Configure Build Settings**
   - Vercel will automatically detect that this is a Next.js project
   - The build command should be set to: `npm run vercel-build`
   - The output directory should be: `.next`

4. **Deploy**
   - Click "Deploy" to start the deployment process
   - Vercel will build and deploy your application

## Database Migration

Before deploying, you need to switch to Supabase and run the database migrations:

1. **Switch to Supabase for Vercel deployment**:
   ```bash
   npm run db:switch:supabase
   ```

2. **Install Prisma CLI locally** (if not already installed):
   ```bash
   npm install -g prisma
   ```

3. **Push the schema to your Supabase database**:
   ```bash
   prisma db push --skip-generate
   ```

   Or if you prefer using migrations:
   ```bash
   prisma migrate dev --skip-generate
   ```

4. **After deployment, switch back to SQLite for local development**:
   ```bash
   npm run db:switch:sqlite
   ```

## Deployment Steps

1. **Connect your Git repository to Vercel**
   - Log in to your Vercel account
   - Click "New Project"
   - Select your Git repository
   - Click "Import"

2. **Configure Environment Variables**
   - In your Vercel project dashboard, go to "Settings" > "Environment Variables"
   - Add all the required environment variables listed above
   - Click "Save"

3. **Configure Build Settings**
   - Vercel will automatically detect that this is a Next.js project
   - The build command should be set to: `npm run vercel-build`
   - The output directory should be: `.next`

4. **Deploy**
   - Click "Deploy" to start the deployment process
   - Vercel will build and deploy your application

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Make sure your `DATABASE_URL` is correct
   - Ensure your PostgreSQL database allows connections from Vercel's IP addresses
   - Check if your database is running and accessible

2. **Build Errors**
   - Make sure all dependencies are properly installed
   - Check the build logs in Vercel for specific error messages

3. **NextAuth.js Issues**
   - Verify that `NEXTAUTH_SECRET` and `NEXTAUTH_URL` are correctly set
   - Make sure the URLs match your deployed application URL

### Checking Logs

1. **Vercel Logs**: Check the "Functions" tab in your Vercel project dashboard
2. **Database Logs**: Check your PostgreSQL database provider's logs

## Post-Deployment

1. **Test Your Application**
   - Visit your deployed URL
   - Test all features, especially authentication and database operations

2. **Set Up Monitoring** (Optional)
   - Configure Vercel Analytics
   - Set up error monitoring with services like Sentry

3. **Custom Domain** (Optional)
   - In Vercel project settings, go to "Domains"
   - Add your custom domain and follow the DNS configuration steps

## Local Development

To continue local development:

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up local environment variables** in `.env.local`

3. **Run the development server**:
   ```bash
   npm run dev
   ```

## Support

If you encounter any issues during deployment:
1. Check the [Vercel documentation](https://vercel.com/docs)
2. Review the [Next.js deployment guide](https://nextjs.org/docs/deployment)
3. Check the [Prisma deployment guide](https://www.prisma.io/docs/guides/deployment/deployment-guides)