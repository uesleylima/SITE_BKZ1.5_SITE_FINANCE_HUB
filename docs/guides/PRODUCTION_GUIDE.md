# Production Deployment Guide

## 1. Environment Configuration
Ensure the following variables are set in your deployment environment (e.g., Vercel, Netlify):

\`\`\`bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_TIMEOUT=30000
VITE_MAX_RETRIES=3
VITE_LOG_LEVEL=error
\`\`\`

## 2. Database Migration Checklist
- [x] Create Tables (`user_alerts`, `audit_logs`)
- [x] Apply Indexes for performance
- [x] Enable RLS policies on all tables
- [x] Create Audit Triggers

## 3. Security Checklist
- [x] RLS enabled on all 11 tables
- [x] Input validation implemented (frontend + backend logic ready)
- [x] Error handling sanitizes messages to user
- [ ] Enable 2FA on Supabase Project
- [ ] Rotate API keys before final launch

## 4. Backup Strategy
1. **Automated Backups:** Enable PITR (Point in Time Recovery) in Supabase Pro plan.
2. **Manual Snapshots:** Run `supabase db dump` weekly.
3. **Recovery Test:** Perform a restoration drill once a month.

## 5. Monitoring
- Use the **Dashboard > Alerts** panel to monitor user financial health.
- Check `audit_logs` table for suspicious activity.
- Monitor Supabase "Database Health" tab for CPU/RAM usage.

## 6. Deployment Steps
1. Run `npm run build`
2. Verify no linting errors
3. Deploy to static host (Vercel/Netlify)
4. Verify Supabase connection in production
5. Run smoke tests on critical paths (Login, Dashboard, Form Save)