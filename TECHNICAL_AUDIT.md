# Technical Audit Report - DriveNet MVP Core Features

**Date:** 2026-02-18
**Scope:** Authentication, User Data Fetching, Bidirectional Booking System
**Stack:** Next.js 14 + Firebase (Auth, Firestore, Storage, Messaging) + Resend (Email)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Part 1: Authentication System](#part-1-authentication-system)
3. [Part 2: User Data Fetching](#part-2-user-data-fetching)
4. [Part 3: Bidirectional Booking System](#part-3-bidirectional-booking-system)
5. [Master Issue Tracker](#master-issue-tracker)
6. [MVP Launch Readiness Verdict](#mvp-launch-readiness-verdict)

---

## Executive Summary

The DriveNet platform is a driving lesson marketplace connecting students with instructors. After auditing all three core systems across ~89 source files, I identified **38 issues total**: **8 critical**, **12 high**, **11 medium**, and **7 low** severity.

**The platform is NOT ready for production launch** in its current state. The critical issues — particularly unprotected API endpoints, the password reset vulnerability, and booking race conditions — must be resolved before any real user data or payments are processed.

Below is the full breakdown.

---

## Part 1: Authentication System

### 1.1 Architecture Overview

| Component | Implementation |
|-----------|---------------|
| Auth Provider | Firebase Authentication (email/password) |
| Session Management | Firebase client-side SDK (`onAuthStateChanged`) |
| Server-side Auth | Firebase Admin SDK (used only in password reset) |
| User Profiles | Firestore `users` collection |
| Context | Custom `AuthContext` at `src/lib/AuthContext.jsx` |
| Route Protection | Client-side only (layout-level redirects) |

**Two login methods:**
- **Students:** email + password (standard Firebase)
- **Teachers:** phone + password (synthetic email: `{phone}@drivenet.ge`)

### 1.2 Registration Flows

**Student** (`src/app/register/student/page.jsx`):
1. Client-side validation (phone, email, password)
2. `createUserWithEmailAndPassword()` via AuthContext
3. Firestore user doc created with `type: 'student'`
4. Verification email sent via `/api/send-verification`
5. Redirect to `/verification`

**Teacher** (`src/app/register/teacher/page.jsx` + `src/services/authService.js`):
1. Multi-step form: personal info -> city -> contract -> documents
2. Firebase Auth user created with synthetic email
3. Profile photo + documents uploaded to Firebase Storage
4. Docs created in THREE collections: `users`, `teachers`, `instructors`
5. `approvalStatus: 'pending'` — requires admin approval

### 1.3 Critical Issues

#### CRITICAL-AUTH-1: All API Endpoints Are Completely Unprotected

**Files:** Every file in `src/app/api/`
**Severity:** CRITICAL

No API endpoint verifies the caller's identity. All endpoints trust client-provided `userId` and `role` parameters. There is no Next.js middleware, no token verification, and no authorization checks.

**Example — `/api/bookings/route.js`:**
```javascript
export async function GET(request) {
  const userId = searchParams.get('userId');   // trusted blindly
  const role = searchParams.get('role');         // trusted blindly
}
```

**Attack surface:**
- Read any user's bookings: `GET /api/bookings?userId=VICTIM_UID`
- Read any user's profile: `GET /api/user/profile?userId=VICTIM_UID`
- Modify any user's profile: `PUT /api/user/profile` with any userId
- Set any teacher's availability: `POST /api/slots` with any teacherId
- Spoof role: `GET /api/bookings?userId=X&role=teacher`

**Fix:** Add authentication middleware that extracts and verifies Firebase ID tokens from the `Authorization` header on every protected endpoint. Derive `userId` and `role` from the verified token, never from query params.

---

#### CRITICAL-AUTH-2: Password Reset Requires No Verification

**File:** `src/app/api/reset-password/route.js`
**Severity:** CRITICAL

The reset endpoint accepts `phone` or `email` + `newPassword` and immediately resets the password via Firebase Admin SDK. It does not verify that the caller completed OTP verification.

```javascript
export async function POST(request) {
  const { phone, email, newPassword } = await request.json();
  // No OTP/token verification — just resets immediately
  await adminAuth.updateUser(uid, { password: newPassword });
}
```

**Attack:** Anyone can reset any teacher's password:
```
POST /api/reset-password
{"phone": "598123456", "newPassword": "hacked123"}
```

**Fix:** Require a verified session token or a time-limited, signed reset token that proves OTP was completed. Never allow password changes based solely on phone/email.

---

#### CRITICAL-AUTH-3: Dev Bypass in Verification Page

**File:** `src/app/verification/page.jsx`
**Severity:** CRITICAL

A "skip verification" button exists in the production UI (labeled in Georgian). This allows any user to bypass email verification entirely.

**Fix:** Remove the dev bypass or gate it behind `process.env.NODE_ENV === 'development'`.

---

#### CRITICAL-AUTH-4: 4-Digit OTP With No Rate Limiting

**Files:** `src/app/api/send-verification/route.js`, `src/app/api/verify-code/route.js`
**Severity:** CRITICAL

- Verification codes are only 4 digits (10,000 possibilities)
- No rate limiting on verification attempts
- No account lockout after failed attempts
- 10-minute validity window

Brute-force can crack the code with automated requests in seconds.

**Fix:** Use 6-digit codes minimum. Add rate limiting (max 5 attempts per code). Lock out after 3 failed codes. Consider using Firebase's built-in email verification instead.

---

### 1.4 High-Severity Issues

#### HIGH-AUTH-1: No Email Verification Gate

**File:** `src/app/register/student/page.jsx`
**Severity:** HIGH

Students can log in and use the platform immediately after registration without verifying their email. The verification email is sent but never enforced.

**Fix:** Block access to protected routes until `emailVerified` is confirmed (via Firestore flag or Firebase Auth's native `emailVerified` property).

---

#### HIGH-AUTH-2: Phone SMS Verification Not Implemented

**File:** `src/app/api/send-verification/route.js` (lines 88-94)
**Severity:** HIGH

For teacher phone verification, the code is generated and stored in Firestore, but never actually sent via SMS. The API returns `success: true` without delivering the code.

```javascript
if (type === 'phone' && phone) {
  return NextResponse.json({ success: true, message: 'Code sent' });
  // Code was NOT sent anywhere
}
```

**Fix:** Integrate Twilio or a similar SMS provider. Until then, teachers cannot prove phone ownership.

---

#### HIGH-AUTH-3: Weak Password Requirements

**Files:** `src/app/register/teacher/page.jsx`, `src/app/api/reset-password/route.js`
**Severity:** HIGH

Minimum password length is 6 characters with no complexity requirements.

**Fix:** Enforce minimum 8 characters with at least one number and one letter. Consider using Firebase's password policy feature.

---

#### HIGH-AUTH-4: Client-Side-Only Route Protection

**Files:** `src/app/teacher/layout.jsx`, `src/app/student/layout.jsx`
**Severity:** HIGH

All route protection is done via React layout components and `useEffect` redirects. There is no server-side middleware. Protection can be bypassed by directly calling APIs.

**Fix:** Add `middleware.ts` at the project root to intercept requests server-side and verify auth tokens before rendering pages.

---

### 1.5 Medium-Severity Issues

#### MED-AUTH-1: Orphaned Auth Users on Registration Failure

**File:** `src/services/authService.js`
**Severity:** MEDIUM

Teacher registration creates a Firebase Auth user first, then writes to 3 Firestore collections + uploads files. If any step fails after Auth creation, the Auth user persists but has no Firestore profile, creating an orphaned account.

---

#### MED-AUTH-2: Duplicate AuthContext Files

**Files:** `src/lib/AuthContext.jsx` (active), `src/contexts/AuthContext.jsx` (dead code)
**Severity:** MEDIUM

Two AuthContext implementations exist. Only `src/lib/AuthContext.jsx` is imported. The other is dead code that could confuse developers.

---

#### MED-AUTH-3: No Backend Logout / Token Revocation

**Severity:** MEDIUM

`signOut()` only clears client state. Firebase ID tokens remain valid until expiration (~1 hour). No mechanism to force-logout compromised accounts.

---

## Part 2: User Data Fetching

### 2.1 Architecture Overview

| Component | Pattern |
|-----------|---------|
| Auth State | `useAuth()` hook from `AuthContext` |
| User Profile | Hydrated from Firestore on `onAuthStateChanged` |
| Page Data | Mix of one-time `getDocs()`, API calls, and real-time `onSnapshot()` |
| Caching | None — fresh fetch on every page load |

### 2.2 Data Fetching Patterns by Page

| Page | Auth Context | Firestore Query | API Call | Real-Time | Issues |
|------|:-----------:|:---------------:|:--------:|:---------:|--------|
| `/student/home` | Yes | - | - | - | Minimal, OK |
| `/student/profile` | Yes | Bookings query | - | - | Race condition |
| `/student/profile/edit` | Yes | - | - | - | Multiple data sources |
| `/student/history` | Yes | - | Yes | - | Silent error handling |
| `/student/settings` | Yes | - | - | - | Stale data possible |
| `/teacher/home` | Yes | - | - | 3 listeners | Race conditions between listeners |
| `/teacher/profile` | Yes | Teachers + Bookings | - | - | Queries wrong collection |
| `/teacher/profile/edit` | Yes | Teachers query | - | - | Fallback logic gaps |
| `/teacher/history` | Yes | - | Yes | - | Not real-time (unlike home) |
| `/teacher/settings` | Yes | - | - | - | Stale data possible |
| `/teacher/availability` | Yes | - | Yes | - | OK |

### 2.3 Critical Issues

#### HIGH-DATA-1: N+1 Query Problem in Bookings API

**File:** `src/app/api/bookings/route.js` (GET handler)
**Severity:** HIGH

For each booking returned, the API makes a separate Firestore read to fetch the related student/teacher name. 50 bookings = 50 extra reads.

```javascript
for (const booking of bookings) {
  const userDoc = await getDoc(doc(db, 'users', booking.teacherId));
  // One extra read PER booking
}
```

**Fix:** Denormalize names into booking documents (already partially done — `teacherName`/`studentName` fields exist but aren't always used). Or batch-fetch all unique user IDs in one call.

---

#### HIGH-DATA-2: Teacher Profile Queries Wrong Collection

**File:** `src/app/teacher/profile/page.jsx`
**Severity:** HIGH

The teacher profile page queries the `teachers` collection directly instead of using the `userProfile` from AuthContext. This creates two sources of truth that can diverge.

Meanwhile, `src/services/realtimeService.js` merges data from BOTH `teachers` and `users` collections for the home page. Different pages show different data.

**Fix:** Standardize on a single source of truth. Either always use `userProfile` from context (populated from `users` collection) or always query `teachers` — but not both in different places.

---

#### HIGH-DATA-3: Non-Atomic Profile Updates Across Collections

**File:** `src/app/api/user/profile/route.js` (PUT handler)
**Severity:** HIGH

Profile updates write to `users`, `teachers`, AND `instructors` collections in sequence (not in a transaction). If one write fails, data becomes inconsistent across collections.

**Fix:** Wrap multi-collection updates in a Firestore transaction.

---

### 2.4 Medium-Severity Issues

#### MED-DATA-1: No `refreshProfile()` After Profile Edits

**Files:** `src/app/student/profile/edit/page.jsx`, `src/app/teacher/profile/edit/page.jsx`
**Severity:** MEDIUM

After saving profile changes via the API, the pages redirect without calling `refreshProfile()`. The AuthContext retains stale data until the next page load triggers `onAuthStateChanged`.

---

#### MED-DATA-2: Race Conditions in Real-Time Listeners

**File:** `src/services/realtimeService.js`
**Severity:** MEDIUM

`subscribeToTeacherProfile()` creates TWO independent `onSnapshot` listeners (one on `teachers`, one on `users`). These can emit at different times, causing the merged profile state to be temporarily inconsistent.

The teacher home page has THREE independent listeners (profile, bookings, earnings) with no coordination.

---

#### MED-DATA-3: Hard-Coded Limits Without Pagination

**File:** `src/services/realtimeService.js`
**Severity:** MEDIUM

Bookings subscription is limited to 50 results. Notifications also limited to 50. No pagination mechanism exists. Teachers with more than 50 bookings will silently lose visibility of older ones.

---

#### MED-DATA-4: Triple Collection Duplication for Teachers

**Collections:** `users`, `teachers`, `instructors`
**Severity:** MEDIUM

Teacher data is stored in three separate collections with overlapping fields. Field names are inconsistent across them (`name` vs `Name`, `firstName` vs `firstname`). The AuthContext has normalization logic to handle variations, but the API does not.

---

### 2.5 Low-Severity Issues

- **No data caching layer** — every page load fetches fresh. Consider React Query or SWR.
- **Silent error handling** on student history page — errors logged but not shown to user.
- **Settings pages use stale data** — if notification preferences changed elsewhere, page won't update without refresh.
- **Dead code** — `src/contexts/AuthContext.jsx` is never imported.

---

## Part 3: Bidirectional Booking System

### 3.1 Architecture Overview

**Booking Flow:**
```
Student searches teachers
  -> Selects teacher
    -> Views available time slots
      -> Selects slots
        -> Payment page
          -> Booking created (Firestore transaction)
            -> Slots marked as booked
              -> Notifications sent
```

**Collections:**
- `bookings` — main booking records
- `slots` — teacher time slots (ID format: `{teacherId}_{date}_{time}`)
- `teacherAvailability` — custom availability overrides per date
- `payments` — payment transaction records
- `notifications` — in-app notifications

**Booking Statuses:** `pending` -> `confirmed` -> `completed` | `cancelled` | `no-show`

### 3.2 Double-Booking Prevention

The booking creation path uses a **Firestore transaction** to atomically check slot availability and create the booking:

```javascript
await runTransaction(db, async (transaction) => {
  // READ: Check all requested slots
  for (const time of times) {
    const slotSnap = await transaction.get(slotRef);
    if (slotSnap.exists() && slotSnap.data().status === 'booked') {
      throw new Error('SLOT_TAKEN');
    }
  }
  // WRITE: Create booking + mark all slots as booked
  transaction.set(bookingRef, bookingData);
  for (const time of times) {
    transaction.set(slotRef, { status: 'booked', bookingId: bookingRef.id });
  }
});
```

This is correctly implemented for initial booking creation.

### 3.3 Critical Issues

#### CRITICAL-BOOK-1: Reschedule Has Race Condition (Non-Atomic)

**File:** `src/app/api/bookings/route.js` (PUT handler, lines ~418-427)
**Severity:** CRITICAL

Unlike booking creation, rescheduling checks slot availability OUTSIDE a transaction:

```javascript
// NOT inside a transaction — race condition window
for (const time of newTimes) {
  const newSlotSnap = await getDoc(newSlotRef);
  if (newSlotSnap.data().status === 'booked') {
    return error; // Between this check and batch.commit(), another booking could take the slot
  }
}
await batch.commit(); // Writes happen here, potentially overwriting a concurrent booking
```

Two students rescheduling to the same slot simultaneously could both succeed.

**Fix:** Wrap the reschedule check + write in a Firestore transaction, same as booking creation.

---

#### CRITICAL-BOOK-2: Any Authenticated User Can Modify Any Teacher's Availability

**File:** `src/app/api/slots/route.js` (POST handler)
**Severity:** CRITICAL

The slots API accepts `teacherId` from the request body with no verification that the caller IS that teacher.

```javascript
export async function POST(request) {
  const { teacherId, date, times, isUnavailable } = body;
  // No auth check — any user can modify any teacher's slots
}
```

A malicious student could mark all of a teacher's slots as unavailable.

**Fix:** Verify that the authenticated user's UID matches the `teacherId` in the request.

---

#### CRITICAL-BOOK-3: Teacher ID Inconsistency Between APIs

**Files:** `src/app/api/search/route.js`, `src/app/api/teachers/[id]/route.js`
**Severity:** CRITICAL

- **Search API** returns `id: doc.id` (Firestore document ID)
- **Teachers API** returns `id: data.uid` (Firebase Auth UID)

When these differ (which they can if documents were created with auto-generated IDs), the booking flow breaks because the frontend passes the wrong ID.

**Fix:** Standardize on `uid` as the document ID everywhere. Ensure all teacher documents use `uid` as both the Firestore doc ID and the internal `uid` field.

---

#### CRITICAL-BOOK-4: No Timezone Handling

**Files:** Throughout booking and availability code
**Severity:** CRITICAL

All dates use JavaScript `new Date()` which depends on the browser's local timezone. Georgia is UTC+4. Problems:

- `date.toISOString().split('T')[0]` converts to UTC, potentially shifting the date
- "Tomorrow" calculation could be off by a day near midnight
- Slot times are stored as strings (`"09:00"`) with no timezone qualifier
- No user timezone preference stored

**Example bug:** At 11 PM Georgian time (UTC+4), `toISOString()` returns next day's date in UTC. A student booking "tomorrow" might actually book for the day after.

**Fix:** Use a timezone library (date-fns-tz or luxon). Store dates in the platform's canonical timezone (Asia/Tbilisi). All server-side date comparisons should use consistent timezone.

---

### 3.4 High-Severity Issues

#### HIGH-BOOK-1: Can Mark Day Unavailable Despite Existing Bookings

**File:** `src/app/api/slots/route.js`
**Severity:** HIGH

The UI disables the "mark unavailable" button when bookings exist, but the API has no server-side validation. A direct API call can mark a day unavailable even when booked slots exist, creating an inconsistent state.

**Fix:** Add server-side check: query for booked slots on that date before allowing `isUnavailable`.

---

#### HIGH-BOOK-2: Payment Is Simulated — No Real Gateway

**File:** `src/app/student/classes/payment/PaymentClient.jsx`
**Severity:** HIGH

Payment is entirely simulated. One hardcoded card number fails; all others succeed. There is no real payment gateway integration. Bookings are created regardless of actual payment.

**Note for MVP:** This is acceptable only if the platform launches as free/beta. If real payments are expected, a proper gateway (Stripe, BOG) must be integrated before launch.

---

#### HIGH-BOOK-3: Duplicate Booking Logic in Multiple Locations

**Files:** `src/app/student/classes/payment/PaymentClient.jsx`, `src/app/api/bookings/route.js`, `src/services/bookingService.js`
**Severity:** HIGH

Booking creation logic exists in THREE places. Each has slightly different implementations of the transaction, validation, and notification logic. This is a maintenance nightmare and source of inconsistency bugs.

**Fix:** Consolidate all booking creation into a single API endpoint. The frontend should only call the API, never write to Firestore directly.

---

#### HIGH-BOOK-4: Non-Atomic Payment + Booking Creation

**File:** `src/app/student/classes/payment/PaymentClient.jsx`
**Severity:** HIGH

The booking transaction and payment record creation are separate operations. If the booking transaction succeeds but the payment write fails, the system has a booking with no payment record. There's no compensation/rollback logic.

**Fix:** Include payment record creation within the booking transaction, or implement a saga pattern with rollback.

---

### 3.5 Medium-Severity Issues

#### MED-BOOK-1: No Maximum Future Booking Date

Only validates `date >= tomorrow`. A student could book a lesson 2 years in the future.

**Fix:** Add a maximum booking window (e.g., 4 weeks).

---

#### MED-BOOK-2: Slot Times Not Validated

No validation that submitted times match actual available slot times (e.g., must be on the hour, must be 09:00-16:00).

---

#### MED-BOOK-3: No Garbage Collection for Orphaned Slots

If a booking is deleted, its associated slots remain marked as `booked` with a `bookingId` pointing to a non-existent document.

---

#### MED-BOOK-4: Notifications Not Awaited

In `PaymentClient.jsx`, notification creation uses fire-and-forget `fetch().catch()`. If the notification fails, neither party knows about the booking.

---

#### MED-BOOK-5: No Booking Reminder System

Email template `booking_reminder` exists but is never triggered. There's no cron job or scheduled function to send reminders before lessons.

---

### 3.6 Low-Severity Issues

- Calendar navigation limited to 4 weeks ahead
- Past dates can be set in availability via direct API calls
- No input validation on time format strings
- Cancellation refund logic is calculated but never actually processes refunds

---

## Master Issue Tracker

### Critical (Must Fix Before Launch)

| ID | Area | Issue | Files |
|----|------|-------|-------|
| CRITICAL-AUTH-1 | Auth | All API endpoints unprotected — no token verification | All `src/app/api/` |
| CRITICAL-AUTH-2 | Auth | Password reset requires no verification | `api/reset-password/route.js` |
| CRITICAL-AUTH-3 | Auth | Dev bypass in verification page | `verification/page.jsx` |
| CRITICAL-AUTH-4 | Auth | 4-digit OTP with no rate limiting | `api/send-verification/`, `api/verify-code/` |
| CRITICAL-BOOK-1 | Booking | Reschedule race condition (non-atomic) | `api/bookings/route.js` PUT |
| CRITICAL-BOOK-2 | Booking | Any user can modify any teacher's availability | `api/slots/route.js` POST |
| CRITICAL-BOOK-3 | Booking | Teacher ID inconsistency between Search and Teachers APIs | `api/search/`, `api/teachers/[id]/` |
| CRITICAL-BOOK-4 | Booking | No timezone handling | Multiple files |

### High (Should Fix Before Launch)

| ID | Area | Issue | Files |
|----|------|-------|-------|
| HIGH-AUTH-1 | Auth | No email verification gate — students skip verification | `register/student/page.jsx` |
| HIGH-AUTH-2 | Auth | Phone SMS never actually sent | `api/send-verification/route.js` |
| HIGH-AUTH-3 | Auth | Weak password requirements (6 chars, no complexity) | Registration + reset pages |
| HIGH-AUTH-4 | Auth | Client-side-only route protection, no middleware | Teacher/student layouts |
| HIGH-DATA-1 | Data | N+1 query in bookings API (50 bookings = 50 reads) | `api/bookings/route.js` GET |
| HIGH-DATA-2 | Data | Teacher profile queries wrong collection | `teacher/profile/page.jsx` |
| HIGH-DATA-3 | Data | Non-atomic profile updates across 3 collections | `api/user/profile/route.js` PUT |
| HIGH-BOOK-1 | Booking | Can mark day unavailable with existing bookings | `api/slots/route.js` POST |
| HIGH-BOOK-2 | Booking | Payment is simulated — no real gateway | `payment/PaymentClient.jsx` |
| HIGH-BOOK-3 | Booking | Duplicate booking logic in 3 separate files | Multiple files |
| HIGH-BOOK-4 | Booking | Non-atomic payment + booking creation | `payment/PaymentClient.jsx` |

### Medium (Fix After Launch)

| ID | Area | Issue |
|----|------|-------|
| MED-AUTH-1 | Auth | Orphaned auth users on registration failure |
| MED-AUTH-2 | Auth | Duplicate AuthContext files (dead code) |
| MED-AUTH-3 | Auth | No backend logout / token revocation |
| MED-DATA-1 | Data | No `refreshProfile()` after profile edits |
| MED-DATA-2 | Data | Race conditions in real-time listeners |
| MED-DATA-3 | Data | Hard-coded 50-item limit, no pagination |
| MED-DATA-4 | Data | Triple collection duplication for teachers |
| MED-BOOK-1 | Booking | No maximum future booking date |
| MED-BOOK-2 | Booking | Slot times not validated |
| MED-BOOK-3 | Booking | No garbage collection for orphaned slots |
| MED-BOOK-4 | Booking | Notifications not awaited (fire-and-forget) |

### Low (Backlog)

| ID | Area | Issue |
|----|------|-------|
| LOW-1 | Data | No data caching layer (consider React Query/SWR) |
| LOW-2 | Data | Silent error handling on history pages |
| LOW-3 | Data | Settings pages use stale data |
| LOW-4 | Data | Dead code in `src/contexts/AuthContext.jsx` |
| LOW-5 | Booking | Calendar limited to 4 weeks |
| LOW-6 | Booking | Past dates settable via API |
| LOW-7 | Booking | Reminder emails not implemented |

---

## MVP Launch Readiness Verdict

### NOT READY - Critical Blockers Exist

**Minimum required before launch (in priority order):**

1. **Add API authentication middleware** — verify Firebase ID tokens on every protected endpoint, derive userId/role from token (CRITICAL-AUTH-1)
2. **Fix password reset** — require verified OTP/token before allowing reset (CRITICAL-AUTH-2)
3. **Remove dev bypass** from verification page (CRITICAL-AUTH-3)
4. **Add rate limiting to OTP** and use 6-digit codes (CRITICAL-AUTH-4)
5. **Make reschedule atomic** — use transaction instead of read-then-write (CRITICAL-BOOK-1)
6. **Add ownership check to slots API** — verify teacherId matches authenticated user (CRITICAL-BOOK-2)
7. **Fix teacher ID inconsistency** — standardize on uid everywhere (CRITICAL-BOOK-3)
8. **Add timezone handling** — use Asia/Tbilisi consistently (CRITICAL-BOOK-4)

**Strongly recommended before launch:**

9. Enforce email verification before account activation
10. Implement actual SMS delivery for teacher phone verification
11. Strengthen password requirements
12. Add server-side route protection middleware
13. Fix N+1 query in bookings API
14. Consolidate booking logic into single API path
15. Add Firestore transactions for multi-collection writes

**Acceptable to defer post-launch:**

- Data caching layer
- Pagination
- Reminder emails
- Dead code cleanup
- Collection consolidation (teachers/instructors merge)

---

*End of audit report.*
