# Firebase Authentication Flow Audit Report

**Project:** Drive Net (Georgian Driving School Platform)
**Date:** 2026-02-14
**Scope:** All signup, signin, session management, and password recovery flows

---

## Executive Summary

The application uses Firebase Authentication with a **phone-as-email pattern** (`{phone}@drivenet.ge`) for teacher accounts. The audit found **27 issues** across 5 severity levels — including critical security gaps, data loss risks in the multi-step registration wizard, a completely non-functional verification page, and missing server-side security.

---

## Architecture Overview

```
Landing (/) → Login (/login?role=teacher|student)
                ↓
           Teacher Sign-In → signInTeacher() → /teacher/home (ProtectedRoute)
                ↓
           Registration (4-step wizard):
             Step 1: /register/teacher         → sessionStorage
             Step 2: /register/teacher/city     → query params
             Step 3: /register/teacher/documents → UI-only (files not persisted)
             Step 4: /register/teacher/contract  → registerTeacher() → Firebase Auth + Firestore
```

**Key files:**
- `src/lib/firebase.js` — Firebase initialization
- `src/services/authService.js` — registerTeacher, signInTeacher, resetPassword
- `src/contexts/AuthContext.jsx` — Auth state management (onAuthStateChanged)
- `src/components/ProtectedRoute.jsx` — Client-side route guard
- `src/app/login/page.jsx` — Login page
- `src/app/register/teacher/**` — 4-step registration wizard
- `src/app/verification/page.jsx` — OTP verification (non-functional)
- `src/app/password-recovery/page.jsx` — Password recovery flow

---

## CRITICAL Severity Issues

### 1. Registration Creates Auth User Before Firestore Write — Orphaned Users on Failure
**File:** `src/services/authService.js:25-74`

The `registerTeacher()` function calls `createUserWithEmailAndPassword()` first (line 25), then uploads files and writes to Firestore (lines 34-74). If **any** subsequent step fails (Storage upload, Firestore write, or `updateProfile`), the Firebase Auth user exists but has no Firestore document.

**Impact:**
- The user cannot re-register (email-already-in-use error)
- The user cannot sign in (signInTeacher checks for Firestore doc existence at line 108)
- The user is permanently stuck — no recovery path

**Reproduction:** Register with a valid phone, but have a network blip during Firestore write.

---

### 2. Documents Are Never Actually Uploaded to Firebase Storage
**File:** `src/app/register/teacher/documents/page.jsx:198-214`

The documents page simulates an upload with a `setTimeout` (850ms fake delay), changes the UI status to "ready", but **never stores the actual file data**. The `File` objects are not saved to `sessionStorage` or anywhere else.

When the contract page calls `registerTeacher()`, it passes `docs: {}` (empty object) at line 100 of `contract/page.jsx`.

**Impact:** All document uploads are silently lost. Teachers appear to upload their ID, car passport, and photos, but nothing is persisted.

---

### 3. Verification Page Is Completely Non-Functional (No Backend)
**File:** `src/app/verification/page.jsx`

The verification page:
- Renders 4 OTP input fields that **have no `onChange` handlers** — user input is not captured
- The "Confirm" button is a plain `<Link>` to the home page — it doesn't validate anything
- The "Resend" button is permanently `disabled`
- No backend sends SMS/OTP codes, and the `verificationCodes` Firestore collection is referenced but never written to
- The hardcoded text says "585 ნომერზე" regardless of the actual user's phone

**Impact:** There is zero phone verification. Any user can complete registration or password recovery without proving phone ownership.

---

### 4. Dev Bypass Defaults to Enabled in Production
**File:** Multiple files (contract, city, documents, password-recovery, verification)

```js
const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS !== "false";
```

This evaluates to `true` when:
- The env var is not set at all (`undefined !== "false"` → `true`)
- The env var is any string except exactly `"false"`

**Impact:** In any deployment where `NEXT_PUBLIC_SOFT_BYPASS` is not explicitly set to `"false"`, bypass buttons are visible, allowing users to skip:
- City code verification
- Document uploads
- Contract acceptance
- Phone verification
- Directly navigate to `/teacher/home` or `/verification`

---

### 5. Password Stored in Plain Text in sessionStorage
**File:** `src/app/register/teacher/page.jsx:112-117`

```js
const registrationData = { ...formData, photo: ... };
sessionStorage.setItem('teacherRegistrationData', JSON.stringify(registrationData));
```

The `formData` object includes `password` and `confirmPassword`. These are serialized to JSON and stored in `sessionStorage` in plain text across the entire multi-step wizard (potentially for minutes).

**Impact:** Any XSS vulnerability, browser extension, or dev tools access exposes the password. `sessionStorage` is accessible to any JavaScript on the same origin.

---

## HIGH Severity Issues

### 6. No Server-Side Authentication / No Firebase Admin SDK
**Files:** `src/app/api/collections/route.js`, `src/app/api/schemas/route.js`

The API routes use the **client-side Firebase SDK** (`firebase/firestore`) instead of Firebase Admin SDK. They have:
- No authentication checks
- No authorization headers
- No rate limiting
- Direct Firestore access using client credentials

**Impact:** Anyone can call `GET /api/collections` and `GET /api/schemas` to enumerate all collections and see sample data (including user documents with personal IDs, phone numbers, etc.).

---

### 7. No Email Verification for the Synthetic Email Address
**File:** `src/services/authService.js:24`

Firebase creates accounts with `{phone}@drivenet.ge` emails. These are never verified (no call to `sendEmailVerification()`). Firebase's `emailVerified` flag stays `false` forever.

**Impact:** The `@drivenet.ge` domain may not even have an MX record. Password reset emails (`sendPasswordResetEmail`) are sent to a non-existent address. The entire password reset flow is broken for all users.

---

### 8. signInTeacher Leaks Auth State on Role Mismatch
**File:** `src/services/authService.js:107-111`

```js
const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
if (!userDoc.exists() || userDoc.data().type !== 'teacher') {
  await auth.signOut();
  throw new Error('...');
}
```

If `auth.signOut()` fails (network error), the user is **signed in** to Firebase Auth but the function throws an error. The `onAuthStateChanged` listener in `AuthContext` will detect the signed-in user and attempt to load their profile.

**Impact:** A non-teacher user could briefly access teacher-protected routes during the race condition window.

---

### 9. ProtectedRoute Renders Children Before Redirect Completes
**File:** `src/components/ProtectedRoute.jsx:46-50`

```js
if (!user || (requiredRole && userData?.type !== requiredRole)) {
  return null;
}
return <>{children}</>;
```

The `useEffect` redirect (lines 11-28) is asynchronous. Between `loading` becoming `false` and `router.push()` executing, the component returns `null`. However, there's a timing issue: `userData` is fetched asynchronously in `AuthContext`, so there's a window where `user` exists but `userData` is still `null`.

When `userData` is `null` and `requiredRole` is set: `null?.type !== requiredRole` → `undefined !== "teacher"` → `true` → returns `null` and triggers redirect. This is the correct behavior by accident, but if `requiredRole` is `null` (the default), the check passes and children render for any authenticated user regardless of role.

**Impact:** Protected pages that don't explicitly pass `requiredRole` are accessible to any authenticated user.

---

### 10. Race Condition: Login Redirects Before AuthContext Updates
**File:** `src/app/login/page.jsx:86-87`

```js
await signInTeacher(phone, password);
router.push(redirectPath);
```

The login page navigates to `/teacher/home` immediately after `signInTeacher` resolves. But `AuthContext.onAuthStateChanged` is asynchronous — it may not have fetched `userData` from Firestore yet. When `/teacher/home` renders inside `ProtectedRoute`, `userData` may still be `null`, causing a flash redirect back to login.

**Impact:** Users may experience a redirect loop or flash of loading state after successful login.

---

### 11. No Firestore Security Rules Enforcement (Client-Side Only)
**Files:** All service files

All Firestore reads/writes use client-side SDK. Without properly configured Firestore Security Rules:
- Any authenticated user can read/write any document in the `users` collection
- A teacher could modify another teacher's profile by knowing their UID
- A user could change their `type` field from `student` to `teacher`
- A user could change their `status` from `pending` to `approved`

**Impact:** Complete data integrity compromise if Firestore rules are not configured (rules are not part of this codebase).

---

## MEDIUM Severity Issues

### 12. Registration Data Lost on Browser Tab Close or Refresh
**File:** `src/app/register/teacher/page.jsx:117`

`sessionStorage` is cleared when the browser tab is closed. If a user is on step 3 (documents) and closes the tab, all step 1 data is lost. Additionally, a page refresh on the contract page will attempt to re-read from `sessionStorage`, which may or may not still have the data.

**Impact:** Users lose all registration progress on tab close. No warning is shown.

---

### 13. City and City Code Not Stored in sessionStorage
**Files:** `src/app/register/teacher/city/page.jsx:224-226`, `src/app/register/teacher/contract/page.jsx:91`

City selection and city code are passed via URL query parameters to the documents page, then to the contract page. But the contract page reads `registrationData.city` from `sessionStorage` — the city page never writes to `sessionStorage`.

```js
city: registrationData.city || '',  // Always '' because city was never stored
```

**Impact:** The `city` field is always empty in the Firestore user document, even though the user selected a city.

---

### 14. City Code Is Collected But Never Validated or Stored
**File:** `src/app/register/teacher/city/page.jsx`

The 6-digit city code is collected in a modal, passed as a query parameter, but:
- Never validated against any database or backend service
- Never stored in `sessionStorage` or the Firestore user document
- The contract page doesn't read or use it at all

**Impact:** The city code step is entirely cosmetic.

---

### 15. "Remember Me" Checkbox Has No Effect
**File:** `src/app/login/page.jsx:58,166-175`

The `remember` state is tracked but never used in the authentication logic. Firebase Auth handles its own persistence (default: `browserLocalPersistence`).

**Impact:** Users expect "remember me" to affect session duration, but it does nothing. Misleading UX.

---

### 16. Phone Number Input Not Sanitized Before Use as Email
**File:** `src/services/authService.js:24,103`

```js
const email = `${data.phone}@drivenet.ge`;
```

The phone input is trimmed on the login page but not in `authService`. No validation ensures the phone contains only digits. A user could input `test@evil.com` or other injection strings.

**Impact:** Malformed Firebase Auth emails. Could cause unexpected behavior with Firebase's email validation.

---

### 17. No Rate Limiting on Registration
**File:** `src/services/authService.js:20-94`

While Firebase has built-in rate limiting for `signInWithEmailAndPassword` (returning `auth/too-many-requests`), `createUserWithEmailAndPassword` has much looser limits. There's no client-side throttling.

**Impact:** An attacker could create many Firebase Auth accounts rapidly, potentially filling up the Firebase Auth quota.

---

### 18. Photo Base64 Conversion May Exceed sessionStorage Limit
**File:** `src/app/register/teacher/page.jsx:112-115`

Large photos are converted to base64 (which increases size by ~33%) and stored in `sessionStorage`. The sessionStorage limit is typically 5-10MB.

**Impact:** A large photo (>4MB) will cause `sessionStorage.setItem` to throw a `QuotaExceededError`, silently breaking the registration flow.

---

## LOW Severity Issues

### 19. useAuth Hook Won't Throw on Missing Provider
**File:** `src/contexts/AuthContext.jsx:11-18`

```js
const AuthContext = createContext({});  // Default value is empty object

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) { ... }  // Never triggers because {} is truthy
};
```

The default context value `{}` is truthy, so the `if (!context)` guard never fires. Components using `useAuth()` outside `AuthProvider` get an empty object instead of an error.

**Impact:** Silent failures — `user`, `userData`, `loading` will all be `undefined`, causing subtle bugs.

---

### 20. signOut Doesn't Clear sessionStorage Registration Data
**File:** `src/contexts/AuthContext.jsx:57-68`

When a user signs out, `sessionStorage` data from an in-progress registration is not cleared.

**Impact:** If a teacher registers halfway, logs in as a different user, then navigates to the registration flow, they'll see the previous user's data pre-filled.

---

### 21. Login Page Has No Role When Accessed Directly
**File:** `src/app/login/page.jsx:53,66`

```js
const role = searchParams?.get('role')?.toLowerCase() || null;
const redirectPath = ROLE_LOGIN_REDIRECTS[role] ?? "/";
```

If a user navigates to `/login` without a `?role=` parameter, `role` is `null`. The submit handler checks `if (role === 'teacher')` which is false, so the "student not implemented" error shows. The user cannot log in at all.

**Impact:** Direct navigation to `/login` is broken — user must come from the role selection page.

---

### 22. Error Messages Expose Implementation Details
**File:** `src/services/authService.js:117-123`

```js
} else {
  throw new Error(error.message || 'შესვლა ვერ მოხერხდა');
}
```

Unhandled Firebase error codes (e.g., `auth/network-request-failed`, `auth/internal-error`) are passed through with their original Firebase error message, which may expose internal details.

**Impact:** Information disclosure in error messages.

---

### 23. Missing `auth/invalid-credential` Error Handler
**File:** `src/services/authService.js:117`

Firebase v9+ uses `auth/invalid-credential` instead of `auth/wrong-password` for incorrect credentials. The code only handles `auth/user-not-found` and `auth/wrong-password`.

**Impact:** Users may see a raw Firebase error message instead of the Georgian translation when entering wrong credentials.

---

### 24. No Loading State Protection on Registration Contract Page
**File:** `src/app/register/teacher/contract/page.jsx:69-117`

The confirm button can be clicked multiple times before `setLoading(true)` takes effect (React state updates are asynchronous). No debounce or guard exists.

**Impact:** Double-clicking the confirm button could trigger `registerTeacher()` twice. The second call will fail with `email-already-in-use`, but the error will overwrite the success state.

---

### 25. Student Registration Is UI-Only with No Backend
**File:** `src/app/register/student/page.jsx`

The student registration page has a form UI but no submit handler that calls Firebase. Student login also shows "not yet implemented".

**Impact:** Students cannot register or sign in. Not a bug per se, but the UI implies functionality that doesn't exist.

---

### 26. API Routes Expose Full Firestore Schema and Sample Data
**File:** `src/app/api/schemas/route.js:267-287`

The `POST /api/schemas` endpoint returns sample documents (up to 3) from any Firestore collection. No authentication required.

**Impact:** Personal data (names, phone numbers, personal IDs) of teachers can be enumerated by anyone.

---

### 27. No CSRF Protection on State-Changing Operations
**Files:** All client-side forms

The application relies entirely on Firebase Auth tokens for security. There are no CSRF tokens on forms. While Firebase's built-in session management makes traditional CSRF less relevant, the API routes (`/api/collections`, `/api/schemas`) have no CSRF protection and no auth at all.

**Impact:** The unauthenticated API routes can be called from any origin.

---

## Summary Table

| # | Severity | Issue | File |
|---|----------|-------|------|
| 1 | CRITICAL | Orphaned auth users on Firestore write failure | authService.js:25-74 |
| 2 | CRITICAL | Documents never uploaded to Storage | documents/page.jsx |
| 3 | CRITICAL | Verification page is entirely non-functional | verification/page.jsx |
| 4 | CRITICAL | Dev bypass defaults to enabled | Multiple files |
| 5 | CRITICAL | Password in plain text in sessionStorage | register/teacher/page.jsx:117 |
| 6 | HIGH | No server-side auth, no Admin SDK | api/\*/route.js |
| 7 | HIGH | Password reset emails go to non-existent address | authService.js:130-145 |
| 8 | HIGH | Auth state leak on role mismatch signout failure | authService.js:107-111 |
| 9 | HIGH | ProtectedRoute gap when requiredRole is null | ProtectedRoute.jsx:46 |
| 10 | HIGH | Login race condition with AuthContext | login/page.jsx:86-87 |
| 11 | HIGH | No Firestore security rules in codebase | All services |
| 12 | MEDIUM | Registration data lost on tab close | register/teacher/page.jsx:117 |
| 13 | MEDIUM | City never written to sessionStorage | city/page.jsx, contract/page.jsx |
| 14 | MEDIUM | City code collected but never validated/stored | city/page.jsx |
| 15 | MEDIUM | "Remember me" checkbox does nothing | login/page.jsx:58 |
| 16 | MEDIUM | Phone input not sanitized before email creation | authService.js:24 |
| 17 | MEDIUM | No rate limiting on registration | authService.js:20 |
| 18 | MEDIUM | Large photo base64 may exceed sessionStorage limit | register/teacher/page.jsx:112 |
| 19 | LOW | useAuth hook never throws on missing provider | AuthContext.jsx:11-18 |
| 20 | LOW | signOut doesn't clear sessionStorage | AuthContext.jsx:57-68 |
| 21 | LOW | Login page broken without role query param | login/page.jsx:53 |
| 22 | LOW | Error messages expose Firebase internals | authService.js:117-123 |
| 23 | LOW | Missing auth/invalid-credential handler | authService.js:117 |
| 24 | LOW | Double-click on registration submit | contract/page.jsx:69 |
| 25 | LOW | Student registration UI with no backend | register/student/page.jsx |
| 26 | LOW | API routes expose schema + sample data | api/schemas/route.js |
| 27 | LOW | No CSRF protection on API routes | api/\*/route.js |

---

## Recommended Priority Order for Fixes

1. **Disable dev bypass in production** (#4) — One-line fix with massive security impact
2. **Fix orphaned user problem** (#1) — Use a transaction or cleanup on failure
3. **Implement actual document uploads** (#2) — Core business requirement
4. **Secure API routes** (#6, #26, #27) — Add Firebase Admin SDK auth checks
5. **Fix password reset flow** (#7) — Either implement real SMS-based reset or use actual email addresses
6. **Remove password from sessionStorage** (#5) — Store only at submit time
7. **Fix city data not persisting** (#13) — Write to sessionStorage in city step
8. **Implement or remove verification page** (#3) — Currently misleads users
9. **Fix ProtectedRoute role check** (#9) — Require explicit role on all protected pages
10. **Add auth state synchronization** (#10) — Wait for AuthContext before redirecting
