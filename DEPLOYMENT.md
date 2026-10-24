# MaatruCare — Production Deployment & Operator Runbook

> **PROTOTYPE CLINICAL DISCLAIMER**:  
> MaatruCare is a hackathon innovation prototype developed to demonstrate sovereign maternal care coordination, AI-assisted extraction with verifiable citations, and closed-loop emergency referral workflows using synthetic benchmark data.  
> **IT IS NOT A CERTIFIED MEDICAL DEVICE AND MUST NOT BE USED FOR REAL CLINICAL DIAGNOSIS, REAL-WORLD TRIAGE, OR DIRECT EMERGENCY CARE DECISION-MAKING WITHOUT REGULATORY CLEARANCE.**

---

## 1. Architecture & Stack Overview

- **Frontend**: React 18.3, TypeScript 5.5, Vite 5.4, Tailwind CSS, Lucide Icons, QR Code generation.
- **Backend / Database**: Supabase (PostgreSQL 15+, Row Level Security, Supabase Storage, Auth).
- **AI Processing (Optional Live Gateway)**: Google Gemini API / Backend Extraction Endpoint.
- **Resilience Strategy**: Zero-crash dual-engine architecture. Full functionality operates in **Honest Local Storage Mode** when remote Supabase credentials or AI providers are unconfigured.

---

## 2. Environment Variables & Secret Isolation

Create a `.env` file in the root directory (based on `.env.example`):

```bash
# ==============================================================================
# CLIENT-FACING PUBLIC CONFIGURATION (Safe to expose to browser)
# ==============================================================================
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional AI Extraction Provider Endpoint (e.g. Gemini Function Calling / Serverless proxy)
VITE_AI_EXTRACTION_ENDPOINT=https://<your-backend-api>.example.com/extract

# Optional Gemini API Key for client-side demonstration
VITE_GEMINI_API_KEY=AIzaSy...
```

### ⚠️ Critical Security Rules:
1. **NEVER provide `SUPABASE_SERVICE_ROLE_KEY` in client environments (`VITE_*`)**:
   - The service role key bypasses Row Level Security (RLS) entirely.
   - Vite injects all `VITE_*` variables into the public JavaScript bundle.
   - Any service role key placed in client `.env` allows public users to read and overwrite all patients' medical records.
   - `npm test` automatically verifies **0 privileged service role keys** are in the client environment.
2. **Always use `VITE_SUPABASE_ANON_KEY`**:
   - The anonymous key is subject to Postgres Row Level Security (RLS) policies on every query.

---

## 3. Database Migration Sequence

Execute the SQL migration files in `supabase/migrations/` in exact sequential order in the Supabase SQL Editor or via Supabase CLI (`supabase db push`):

| Order | Migration File | Description | Tables Covered |
| :---: | :--- | :--- | :--- |
| **1** | `20261024_initial_schema.sql` | Core user profiles and basic patient entities | `profiles` |
| **2** | `20261024_phase3_care_packet.sql` | Care packet, timeline, daily check-ins, emergency contacts | `pregnancy_records`, `medical_timeline`, `daily_checkins`, `emergency_contacts` |
| **3** | `20261024_phase4_reports_extractions.sql` | Medical report storage metadata and AI extraction audit | `patient_reports`, `report_extractions` |
| **4** | `20261024_phase5_emergency_handover_audit.sql` | Immutable emergency handovers and audit log ledger | `emergency_handover_packets`, `audit_logs` |
| **5** | `20261024_phase6_referral_engine.sql` | 6-stage closed-loop referrals, facilities, stages, follow-ups | `authorized_facilities`, `referrals`, `referral_stage_history`, `follow_up_tasks` |
| **6** | `20261024_phase7_sla_escalations.sql` | Configurable SLA thresholds and supervisor escalations | `referral_sla_configs`, `referral_escalations` |
| **7** | `20261024_phase8_community_trusted_audit.sql` | ASHA sector assignments and zero-medical trusted contacts | `asha_patient_assignments`, `trusted_contacts` |

> Total Tables: **17 tables with Row Level Security (RLS) enabled and verified**.

---

## 4. Private Storage Bucket Setup

Medical scans and discharge summaries must be stored in a private Supabase Storage bucket with strict access controls:

1. Create a bucket named **`patient-medical-reports`**:
   - **Public bucket**: `DISABLED` (Private only).
   - **File size limit**: `10485760` bytes (10 MB).
   - **Allowed MIME types**:
     - `application/pdf`
     - `image/jpeg`
     - `image/png`
     - `image/webp`
2. **Storage RLS Policies**:
   ```sql
   -- Allow authenticated patients to upload only into their own folder:
   CREATE POLICY "Patient can upload own reports"
   ON storage.objects FOR INSERT
   WITH CHECK (
     bucket_id = 'patient-medical-reports' 
     AND (storage.foldername(name))[1] = auth.uid()::text
   );

   -- Allow authenticated patients to select their own reports:
   CREATE POLICY "Patient can view own reports"
   ON storage.objects FOR SELECT
   USING (
     bucket_id = 'patient-medical-reports' 
     AND (storage.foldername(name))[1] = auth.uid()::text
   );
   ```
3. **Signed URLs**:
   - The application generates **time-limited 5-minute signed URLs** (`createSignedUrl(path, 300)`). No permanent public URLs are ever created.

---

## 5. Background Scheduled Jobs (SLA Sweeper)

To enforce clinical SLAs on stalled referrals, deploy a scheduled edge function or cron job:

1. **Sweep Interval**: Run every **2 to 5 minutes**.
2. **Logic**:
   - Query active referrals where `is_closed = false`.
   - Calculate elapsed minutes against `referral_sla_configs` for current stage and triage priority.
   - If `elapsedMinutes > threshold_minutes`, trigger an escalation record in `referral_escalations` and update `referrals.sla_status = 'breached'`.
   - Prevent duplicate alerts using the built-in deduplication guardrail (`referral_id + stage + !is_resolved`).

---

## 6. Hosting Deployment Targets

### Option A: Vercel (Recommended)
1. Push repository to GitHub/GitLab.
2. Import project into Vercel.
3. Configure build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Configure Environment Variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy.

### Option B: Netlify
1. Connect repository in Netlify.
2. Set build command to `npm run build`, publish directory to `dist`.
3. Add a `_redirects` file in `public/` containing:
   ```
   /*    /index.html   200
   ```
4. Set environment variables and trigger deploy.

### Option C: Cloudflare Pages
1. Select framework preset `Vite`.
2. Set root directory to `/`, build command to `npm run build`, output directory to `dist`.
3. Add environment variables and deploy.

---

## 7. Verification & Run Commands

Execute from project root directory:

```bash
# 1. Install dependencies
npm install

# 2. Run automated test harness (8 suites, 47 automated tests)
npm test

# 3. Compile TypeScript & build production bundle
npm run build

# 4. Preview production build locally
npm run preview

# 5. Run development server with Hot Module Replacement
npm run dev
```

---

## 8. Summary of Automated Verification Gates (47/47 Passing)

| Test Suite | Purpose | Tests | Status |
| :--- | :--- | :---: | :---: |
| **Suite 1: Phase 3 Core Isolation** | Tenant boundaries, cross-patient reads, provenance | 5 | ✅ PASS |
| **Suite 2: Phase 4 AI Extraction** | MIME/size limits, citations, patient rejection sovereignty | 5 | ✅ PASS |
| **Suite 3: Phase 5 Emergency Handover** | Field-level consent, immutable packets, audit ledger | 5 | ✅ PASS |
| **Suite 4: Phase 6 Closed-Loop Referral** | 6 sequential stages, transition guards, follow-up ownership | 5 | ✅ PASS |
| **Suite 5: Phase 7 SLA Escalation** | SLA calculation, anti-flooding debounce, documented resolution | 5 | ✅ PASS |
| **Suite 6: Phase 8 ASHA & Contacts** | Sector isolation, PIN verification, 0 medical access barrier | 5 | ✅ PASS |
| **Suite 7: Phase 9 End-to-End Journey** | 16-step complete synthetic maternal care journey | 6 | ✅ PASS |
| **Suite 8: Phase 9 Security & Integrity** | 11 attack vectors, RLS coverage, secret isolation | 11 | ✅ PASS |
| **TOTAL** | **Comprehensive Full-System Integration** | **47** | **100% PASS** |
