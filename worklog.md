---
Task ID: 2
Agent: Super Z (Main)
Task: Convert from SQLite/Prisma to Supabase for Vercel deployment

Work Log:
- Installed @supabase/supabase-js
- Created src/lib/supabase.ts - Supabase server client
- Updated .env with Supabase URL and service role key
- Rewrote all API routes to use Supabase instead of Prisma:
  - /api/blogs/route.ts - GET/POST using supabase.from('BloggerSite')
  - /api/blogs/[id]/route.ts - DELETE using supabase
  - /api/blogs/[id]/images/route.ts - Image fetch + update imageCount
  - /api/auth/route.ts - Unchanged (cookie-based auth, no DB)
- Created /api/setup/route.ts - Checks if BloggerSite table exists
- Created SetupCheck component - Shows SQL setup instructions with copy button
- Updated page.tsx to include SetupCheck in Admin tab
- Created .env.example with Vercel env vars
- All lint checks passed, dev server returning 200

Stage Summary:
- Successfully converted from Prisma/SQLite to Supabase
- App is Vercel-ready - no file system dependencies
- Setup check component guides user to create table in Supabase SQL Editor
- Table will persist data permanently in Supabase cloud
- No data loss on Vercel redeployment
