# Supabase & Database Setup Documentation

## Overview

This document outlines the complete Supabase and database setup for the CV AI ATS Generator project. The implementation includes authentication, database schema, Row Level Security (RLS) policies, and API routes.

---

## 1. Installation & Dependencies

### Installed Packages

```bash
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs @supabase/ssr
```

**Packages:**

- `@supabase/supabase-js` - Supabase JavaScript client library
- `@supabase/auth-helpers-nextjs` - Next.js auth helpers (note: deprecated but functional)
- `@supabase/ssr` - Server-side rendering utilities for Supabase

### Project Configuration

- **Framework:** Next.js 16.1.1 with TypeScript
- **Database:** PostgreSQL (hosted on Supabase)
- **Authentication:** Supabase Auth (email/password)
- **Path Aliases:** Configured in `tsconfig.json` - `@/*` points to project root

---

## 2. Environment Configuration

### .env.local

```env
NEXT_PUBLIC_SUPABASE_URL=https://tcxdubsbrmkcbxxtamfx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjeGR1YnNicm1rY2J4eHRhbWZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxMzA0NzcsImV4cCI6MjA4MjcwNjQ3N30.Wp8x8pcAktFSyocEuiOOupMz3oE7y9abcbvILCUcmMk
```

**Keys:**

- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Anon public key for client-side operations

---

## 3. Database Schema

### Tables Created

#### 1. **profiles** Table

Extends Supabase's built-in `auth.users` table with additional user information.

```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### 2. **subscription_plans** Table

Stores available subscription tiers and their features.

```sql
CREATE TABLE public.subscription_plans (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  features JSONB DEFAULT '{}'
);
```

**Default Plans:**

- Free: $0 - 1 CV, no adaptations
- Basic: $1 - 3 CVs, 5 adaptations, AI suggestions
- Premium: $10 - 10 CVs, 100 adaptations, translations

#### 3. **user_subscriptions** Table

Tracks which subscription plan each user has.

```sql
CREATE TABLE public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  plan_id INTEGER REFERENCES subscription_plans,
  paddle_customer_id TEXT,
  status TEXT (active, canceled, expired),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  UNIQUE(user_id)
);
```

#### 4. **cvs** Table

Base CV documents created by users.

```sql
CREATE TABLE public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  title TEXT NOT NULL,
  content JSONB DEFAULT '{}',
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### 5. **cv_versions** Table

Version history for each CV document.

```sql
CREATE TABLE public.cv_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID REFERENCES cvs,
  user_id UUID REFERENCES auth.users,
  version_number INTEGER NOT NULL,
  content JSONB NOT NULL,
  created_at TIMESTAMP,
  UNIQUE(cv_id, version_number)
);
```

#### 6. **job_postings** Table

Job descriptions saved by users for adaptation.

```sql
CREATE TABLE public.job_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users,
  title TEXT NOT NULL,
  company TEXT,
  description TEXT NOT NULL,
  url TEXT,
  keywords JSONB DEFAULT '[]',
  created_at TIMESTAMP
);
```

#### 7. **cv_adaptations** Table

CVs adapted/tailored for specific job postings.

```sql
CREATE TABLE public.cv_adaptations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID REFERENCES cvs,
  user_id UUID REFERENCES auth.users,
  job_posting_id UUID REFERENCES job_postings,
  adapted_content JSONB NOT NULL,
  match_score FLOAT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Indexes Created

Indexes created on all foreign key columns for performance optimization:

- `profiles.id`
- `user_subscriptions.user_id`
- `cvs.user_id`
- `cv_versions.cv_id`, `cv_versions.user_id`
- `job_postings.user_id`
- `cv_adaptations.cv_id`, `cv_adaptations.user_id`, `cv_adaptations.job_posting_id`

---

## 4. Row Level Security (RLS) Policies

All tables have RLS enabled to ensure users can only access their own data.

### Policy Structure

Each table has policies for:

- **SELECT** - Users can view only their own records
- **INSERT** - Users can create records only for themselves
- **UPDATE** - Users can modify only their own records
- **DELETE** - Users can delete only their own records

### Example RLS Policy (profiles table)

```sql
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);
```

**Key Concept:** `auth.uid()` returns the current authenticated user's ID, ensuring data isolation.

---

## 5. Supabase Client Utilities

### lib/supabase/client.ts

Browser-side client for client components.

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

**Usage:** For client-side operations in React components.

### lib/supabase/server.ts

Server-side client for Server Components and API routes.

```typescript
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        /* cookie handling */
      },
    }
  );
}
```

**Usage:** For server-side authentication and API operations.

---

## 6. Authentication System

### API Routes Created

#### 1. POST /api/auth/signup

Registers a new user with email and password.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**

```json
{
  "message": "Check your email to confirm your account"
}
```

**Flow:**

1. User provides email and password
2. Supabase creates auth user and sends confirmation email
3. User clicks link in email to confirm
4. Redirects to `/auth/callback` which exchanges code for session
5. User directed to dashboard

#### 2. POST /api/auth/signin

Authenticates an existing user.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**

```json
{
  "message": "Signed in successfully"
}
```

#### 3. POST /api/auth/signout

Logs out the current user and clears session.

**Response:**

```json
{
  "message": "Signed out successfully"
}
```

#### 4. GET /api/auth/callback

Handles email confirmation callback from Supabase.

**Query Params:**

- `code` - Authorization code from email confirmation link

**Flow:**

1. Receives code from Supabase email link
2. Exchanges code for valid session
3. Redirects user to `/dashboard`

### useAuth Hook

**File:** `lib/hooks/useAuth.ts`

Custom React hook for authentication operations.

**Methods:**

```typescript
const {
  signUp, // (email, password) => Promise
  signIn, // (email, password) => Promise
  signOut, // () => Promise
  getCurrentUser, // () => Promise<User>
  loading, // boolean
  error, // string | null
} = useAuth();
```

**Features:**

- Automatic error handling
- Loading state management
- Navigation redirects after auth actions
- User session retrieval

---

## 7. Authentication Pages

### /auth/signin (app/auth/signin/page.tsx)

Sign in page with email and password form.

**Features:**

- Email and password inputs
- Error message display
- Loading state feedback
- Link to sign up page
- Form validation

### /auth/signup (app/auth/signup/page.tsx)

Sign up page with email, password, and confirmation fields.

**Features:**

- Email input
- Password input
- Password confirmation with matching validation
- Minimum 6-character password requirement
- Error message display
- Link to sign in page
- Loading state feedback

---

## 8. Route Protection (Middleware)

**File:** `middleware.ts`

Middleware that protects routes based on authentication status.

### Protected Routes

Routes requiring authentication:

- `/dashboard`
- `/cv` (and all subpaths)
- `/settings`

### Auth Routes (redirect if authenticated)

Routes that redirect authenticated users to dashboard:

- `/auth/signin`
- `/auth/signup`

### Flow

1. Middleware runs on every request
2. Gets current user from Supabase
3. If user tries to access protected route without auth → redirects to `/auth/signin`
4. If authenticated user tries to access auth pages → redirects to `/dashboard`

---

## 9. Dashboard Page

**File:** `app/dashboard/page.tsx`

Main user dashboard with navigation and quick access cards.

### Features

- User email display in header
- Navigation with sign out button
- Quick access cards:
  - Create New CV
  - My CVs
  - Job Adaptations
  - Settings
  - Subscription Management
- Loading state handling
- User session management

---

## 10. Migration Files

Two SQL migration files created in `supabase/migrations/`:

### 001_init_schema.sql

- Creates all tables (profiles, cvs, cv_versions, job_postings, cv_adaptations, user_subscriptions, subscription_plans)
- Creates indexes for performance
- Enables RLS on all tables
- Inserts default subscription plans

### 002_rls_policies.sql

- Creates all RLS policies for data isolation
- Ensures users can only access their own data
- Provides policies for SELECT, INSERT, UPDATE, DELETE operations

---

## 11. Data Flow

### User Registration & Sign In

```
User fills form → POST /api/auth/signup → Supabase Auth
                                         → Email sent
User clicks email link → GET /api/auth/callback → Session created
                                                → Redirect to /dashboard
```

### Creating a CV

```
User on /dashboard → Click "Create New CV" → /cv/create form
Form submission → API endpoint (to be created) → Insert into cvs table
                                               → User's RLS policy allows
                                               → Success response
```

### Adapting CV for Job

```
User submits job posting → API endpoint → Insert into job_postings
User selects CV to adapt → API endpoint → AI processing (n8n)
                                        → Insert into cv_adaptations
                                        → Return adapted CV
```

---

## 12. Security Features

### Row Level Security (RLS)

- Every table has RLS enabled
- `auth.uid()` used in policies to ensure user isolation
- Users cannot access other users' data through any query

### Session Management

- Cookies stored securely by Supabase
- Server-side session validation via middleware
- Automatic session refresh

### Password Security

- Handled entirely by Supabase Auth
- Uses bcrypt hashing
- Never stored in plain text

### CORS & API Security

- API routes use server-side clients
- Sensitive operations use service key (not exposed to client)
- Anon key used for limited client operations

---

## 13. Next Steps

### To Complete Setup:

1. Run migration files in Supabase SQL Editor:

   - `supabase/migrations/001_init_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`

2. Test authentication flow:
   - Sign up at `/auth/signup`
   - Confirm email
   - Sign in at `/auth/signin`
   - Access dashboard

### Future Development:

1. Create profile creation form after sign up
2. Build CV creation/editing wizard
3. Implement job posting analysis with AI
4. Create CV adaptation endpoints
5. Add payment integration with Paddle
6. Implement n8n automation workflows
7. Add translation support
8. Create CV export functionality (PDF)

---

## 14. File Structure

```
app/
├── api/auth/
│   ├── signup/route.ts
│   ├── signin/route.ts
│   ├── signout/route.ts
│   └── callback/route.ts
├── auth/
│   ├── signin/page.tsx
│   └── signup/page.tsx
└── dashboard/page.tsx

lib/
├── supabase/
│   ├── client.ts
│   └── server.ts
└── hooks/
    └── useAuth.ts

supabase/migrations/
├── 001_init_schema.sql
└── 002_rls_policies.sql

.env.local
middleware.ts
```

---

## 15. Environment Variables

Ensure `.env.local` has these variables (already set up):

```env
NEXT_PUBLIC_SUPABASE_URL=https://tcxdubsbrmkcbxxtamfx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Note:** These are safe to commit to version control (public key only). Service key should never be exposed in client code.

---

## Summary

This setup provides:
✅ Complete authentication system (sign up, sign in, sign out)
✅ Database schema for CV management and job tracking
✅ Row Level Security for data isolation
✅ Route protection via middleware
✅ User dashboard with navigation
✅ Ready for CV generation and AI features
✅ Scalable architecture for future features

The foundation is now ready for implementing CV creation, AI suggestions, and job posting analysis features.
