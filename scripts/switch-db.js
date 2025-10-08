const fs = require('fs');
const path = require('path');

// Path to the Prisma schema file
const schemaPath = path.join(__dirname, '../prisma/schema.prisma');

// Read the current schema
let schema = fs.readFileSync(schemaPath, 'utf8');

// Determine the target database provider
const targetProvider = process.argv[2] || 'sqlite';

if (targetProvider === 'postgresql') {
  // Switch to PostgreSQL for Vercel deployment
  schema = schema.replace(
    /provider = "sqlite"/,
    'provider = "postgresql"'
  );
  console.log('Switched to PostgreSQL for Vercel deployment');
} else if (targetProvider === 'sqlite') {
  // Switch to SQLite for local development
  schema = schema.replace(
    /provider = "postgresql"/,
    'provider = "sqlite"'
  );
  // Remove directUrl for SQLite
  schema = schema.replace(
    /  directUrl = env\("DIRECT_URL"\)/,
    ''
  );
  console.log('Switched to SQLite for local development');
} else if (targetProvider === 'supabase') {
  // Switch to Supabase for Vercel deployment
  schema = schema.replace(
    /provider = "sqlite"/,
    'provider = "postgresql"'
  );
  // Make sure directUrl is present for Supabase
  if (!schema.includes('directUrl = env("DIRECT_URL")')) {
    schema = schema.replace(
      /  url      = env\("DATABASE_URL"\)/,
      '  url      = env("DATABASE_URL")\n  directUrl = env("DIRECT_URL")'
    );
  }
  console.log('Switched to Supabase for Vercel deployment');
} else {
  console.error('Invalid database provider. Use "sqlite", "postgresql", or "supabase"');
  process.exit(1);
}

// Write the updated schema back to the file
fs.writeFileSync(schemaPath, schema);

// Regenerate Prisma client
const { execSync } = require('child_process');
try {
  execSync('npx prisma generate', { stdio: 'inherit' });
  console.log('Prisma client regenerated successfully');
} catch (error) {
  console.error('Error regenerating Prisma client:', error);
  process.exit(1);
}