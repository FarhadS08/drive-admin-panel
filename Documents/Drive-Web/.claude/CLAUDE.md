# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Drive Net (Drive-Web) is a driving school marketplace platform built with Next.js that connects students with driving instructors. The platform supports two user roles (students and teachers) with distinct workflows for lesson booking, scheduling, and payments.

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Database & Auth**: Firebase (Firestore, Authentication, Storage, Cloud Messaging)
- **UI**: React 18, custom CSS (globals.css)
- **Testing**: Vitest with Firebase mocks
- **Email**: Resend API
- **Charts**: Recharts

## Development Commands

```bash
# Development
npm run dev              # Start development server (uses .next-dev directory)

# Build & Production
npm run build            # Create production build
npm start                # Start production server
npm run clean            # Remove .next and .next-dev directories

# Code Quality
npm run lint             # Run Next.js linter

# Testing
npm test                 # Run all tests once
npm run test:watch       # Run tests in watch mode
```

## Environment Variables

Required environment variables (create `.env.local`):

```bash
# Firebase Client (public)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin (server-side only)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=              # Use \n for newlines in private key
```

## Architecture

### User Roles & Flows

**Students:**
1. Register → Select city/training type → Browse teachers → Book lessons → Make payment
2. Access: `/student/*` routes (home, classes, plans, history, profile, notifications, settings)

**Teachers:**
1. Register → Pending approval → Admin approves → Profile visible to students
2. Set availability, pricing, lesson duration
3. Manage bookings, view payment history
4. Access: `/teacher/*` routes (home, plans, history, availability, profile, payments, pending)

### Firebase Architecture

**Client-Side** (`src/lib/firebase.js`):
- Firebase SDK for browser/client components
- Exports: `auth`, `db`, `storage`, `messaging`

**Server-Side** (`src/lib/firebaseAdmin.js`):
- Firebase Admin SDK for API routes
- Exports: `adminAuth`
- Uses service account credentials or GCP default credentials

### Firestore Collections

- **users**: Both students and teachers (differentiated by `type` field: "student" or "teacher")
- **bookings**: Lesson bookings with status tracking
- **slots**: Individual time slot documents (format: `{teacherId}_{date}_{time}`)
- **teacherAvailability**: Custom teacher schedules per day
- **notifications**: In-app notifications for users

### API Routes Structure

15 API routes in `src/app/api/*/route.js`:

- `/api/bookings` - Create and fetch bookings
- `/api/slots` - Manage teacher availability slots (GET/POST/DELETE)
- `/api/teachers` - List and filter teachers
- `/api/teachers/[id]` - Individual teacher details
- `/api/search` - Search functionality
- `/api/user/profile` - User profile management
- `/api/notifications` - Notification system
- `/api/reset-password` - Password reset flow
- `/api/verify-code` - Email verification
- `/api/send-verification` - Send verification emails
- And others for admin, collections, schemas, etc.

**Important**: All API routes use `export const dynamic = 'force-dynamic'` to prevent static optimization.

### Services Layer

**Client Services** (`src/services/`):
- `authService.js` - Authentication helpers
- `bookingService.js` - Booking operations
- `teacherService.js` - Teacher data operations
- `notificationService.js` - Notification management
- `realtimeService.js` - Real-time updates

**Server Services** (`src/lib/services/`):
- `users.js` - User CRUD operations
- `bookings.js` - Server-side booking logic
- `teachers.js` - Teacher data management
- `slots.js` - Slot availability logic
- `notifications.js` - Notification creation
- `payments.js` - Payment tracking
- `reviews.js` - Review system

### Authentication & Authorization

**AuthContext** (`src/lib/AuthContext.jsx`):
- Global auth state provider
- Hook: `useAuth()` returns `{ user, userData, loading, signOut, refreshProfile, isTeacher, isStudent }`
- Normalizes user documents handling field variations (firstName/firstname, etc.)
- Resolves `approvalStatus` from legacy fields (`isApproved`, `status`)

**Auth Verification** (`src/lib/authVerify.js`):
- `verifyAuthToken(request)` - Validates Firebase ID tokens from Authorization header
- Returns decoded token or null

**Teacher Approval States**:
- `pending` - Default for new teachers
- `approved` - Can appear in student searches
- `rejected` - Not visible to students

### Booking System

**Double-Booking Prevention**:
- Uses Firestore transactions (`runTransaction`) to atomically check and reserve slots
- Slot document format: `{teacherId}_{date}_{time}` with `status: 'booked'`
- Booking API validates date is not in the past and slots are available

**Time Slots**:
- Default times: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
- Teachers can customize availability per day via `/api/slots` POST
- Teachers can mark entire days unavailable
- Booked slots are excluded from available times

### Pricing Model

**Commission Structure**:
- Platform commission: 5 GEL per booking slot (hardcoded in `PaymentClient.jsx`)
- Teachers set base price using multiple fields:
  - `cityPrice` - Default for city driving
  - `fieldPrice` - For field/highway driving
  - `morningPrice` - Morning lesson pricing
  - `price` - Fallback price (defaults to 40 if not set)
- Student-facing price = Teacher base price + Platform commission
- Display inclusive pricing on teacher listings and detail pages

**Teacher Price Fields** (stored in Firestore user documents):
```javascript
{
  price: 40,           // Fallback
  cityPrice: 45,       // City driving
  fieldPrice: 50,      // Field driving
  morningPrice: 40     // Morning lessons
}
```

### Lesson Duration

- Teachers set `lessonDuration` field (in minutes, e.g., 40, 50, 60)
- Used to calculate lesson end time on calendars
- Must be fetched from teacher document and stored in booking for consistency
- Calendar displays actual duration (e.g., "09:00-09:40" for 40-minute lesson)

## Key Conventions & Patterns

### Teacher ID Usage
⚠️ **Known Issue**: There's an inconsistency in teacher ID handling:
- Teachers API (`/api/teachers`) returns `data.uid` as the teacher ID
- Search API (`/api/search`) returns `doc.id` (Firestore document ID)
- **Always use `data.uid` field** when identifying teachers, not the Firestore document ID

### Teacher Visibility Filters
Teachers are only visible to students when **all** conditions are met:
- `approvalStatus === 'approved'`
- `isAvailable !== false` (undefined counts as true)
- `isWorking !== false` (undefined counts as true)

These filters are applied in both `/api/teachers` and `/api/search` endpoints.

### User Data Normalization
When working with user documents, use the normalization pattern from `AuthContext`:
- Handle field variations: `firstName` vs `firstname`, `Name` vs `name`
- Resolve approval status from multiple sources
- Default user type to role-based logic

### API Route Patterns
```javascript
// Standard API route structure
export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const param = searchParams.get('param');

    // Validation
    if (!param) {
      return NextResponse.json(
        { success: false, error: 'Param required' },
        { status: 400 }
      );
    }

    // Business logic
    const result = await doSomething(param);

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

### Client-Side Imports
```javascript
// Client components
import { db, auth, storage } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';

// API routes (server)
import { db } from '@/lib/firebase';      // Firestore only
import { adminAuth } from '@/lib/firebaseAdmin';
import { verifyAuthToken } from '@/lib/authVerify';
```

## Testing

**Test Framework**: Vitest with Firebase mocks

**Run Tests**:
```bash
npm test              # Run once
npm run test:watch    # Watch mode
```

**Test Structure**:
- Test files: `src/__tests__/*.test.js`
- Firebase mocking: `src/__tests__/firebase-mock.js`
- Main test suite: `teacher-availability.test.js` covers slots, bookings, availability

**Testing Patterns**:
```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Firebase
vi.mock('firebase/firestore', async () => {
  const mock = await import('./firebase-mock.js');
  return { ...mock };
});

vi.mock('@/lib/firebase', async () => {
  const mock = await import('./firebase-mock.js');
  return { db: mock.db };
});
```

## Known Issues & Bugs

Documented in test suite (`teacher-availability.test.js`):

1. **POST /api/slots has no authentication** - Any user can modify any teacher's availability
2. **POST /api/slots doesn't validate existing bookings** - Can mark day unavailable even with confirmed bookings
3. **POST /api/slots doesn't validate future dates** - Can set availability for past dates
4. **Teacher ID inconsistency** - Search API uses doc.id while Teachers API uses data.uid

## Common Tasks

### Adding a New API Route
1. Create `src/app/api/your-route/route.js`
2. Add `export const dynamic = 'force-dynamic'`
3. Implement GET/POST/PUT/DELETE handlers
4. Use `NextResponse.json()` for responses
5. Add error handling with try/catch

### Modifying Pricing Logic
The 5 GEL commission constant appears in:
- `src/app/student/classes/payment/PaymentClient.jsx`
- `src/app/student/classes/teacher/page.jsx`
- `src/app/student/classes/teachers/page.jsx`

Update all locations consistently when changing commission.

### Working with Teacher Availability
1. Fetch slots: `GET /api/slots?teacherId={id}&date={YYYY-MM-DD}`
2. Set custom times: `POST /api/slots` with `{ teacherId, date, times: [...], isUnavailable: false }`
3. Mark day unavailable: `POST /api/slots` with `{ teacherId, date, isUnavailable: true }`
4. Reset to defaults: `DELETE /api/slots?teacherId={id}&date={YYYY-MM-DD}`

### User Type Checking
```javascript
// In components with useAuth
const { userData, isTeacher, isStudent } = useAuth();

// Manual checking
const isTeacher = userData?.type === 'teacher';
const isApproved = userData?.approvalStatus === 'approved';
```

## Project-Specific Notes

- **Language**: UI is in Georgian (ka locale)
- **Build Directory**: Development uses `.next-dev`, production uses `.next`
- **Path Aliases**: `@/` maps to `src/`
- **CSS**: Single global stylesheet at `src/app/globals.css`
- **Role Selection**: Homepage (`src/app/page.jsx`) lets users choose student or teacher role before login
- **Login Flow**: `/` → select role → `/login?role={student|teacher}` → role-specific dashboard


<claude-mem-context>
# Recent Activity

<!-- This section is auto-generated by claude-mem. Edit content outside the tags. -->

### Jan 22, 2026

| ID | Time | T | Title | Read |
|----|------|---|-------|------|
| #481 | 8:54 AM | 🔵 | Profile Page Requirements and Design Philosophy | ~551 |

### Feb 18, 2026

| ID | Time | T | Title | Read |
|----|------|---|-------|------|
| #1453 | 8:36 PM | ✅ | Unified CLAUDE.md Created for Plaindr Project | ~515 |
| #1420 | 4:05 PM | 🔵 | Plaindr CLAUDE.md: RAG System for AI Policy Management with FTI Architecture | ~513 |

### Feb 22, 2026

| ID | Time | T | Title | Read |
|----|------|---|-------|------|
| #1727 | 3:00 PM | 🔵 | Drive-Web Architecture and Backend Planning Review | ~482 |
</claude-mem-context>