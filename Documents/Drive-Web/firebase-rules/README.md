# Firebase Security Rules & Indexes

⚠️ **IMPORTANT: You MUST apply these rules in Firebase Console for the app to work!**

The app is experiencing Firebase permission errors because the security rules have not been applied yet.

## Quick Start (5 minutes)

### Step 1: Apply Firestore Rules

1. Go to [Firebase Console](https://console.firebase.google.com/project/drivenet-f4c13/firestore/rules)
2. **Delete all existing rules** in the editor
3. Copy the entire contents of `firestore.rules` from this folder
4. Paste into the Firebase Console editor
5. Click **Publish**

### Step 2: Apply Storage Rules

1. Go to [Firebase Storage Rules](https://console.firebase.google.com/project/drivenet-f4c13/storage/rules)
2. **Delete all existing rules** in the editor
3. Copy the entire contents of `storage.rules` from this folder
4. Paste into the Firebase Console editor
5. Click **Publish**

### Step 3: Create Required Indexes

When you use the app and see "The query requires an index" errors, Firebase provides a direct link to create the index:

1. Click the link in the error message (it looks like `https://console.firebase.google.com/v1/r/project/drivenet-f4c13/firestore/indexes?create_composite=...`)
2. Click **Create Index** in the Firebase Console
3. Wait 2-5 minutes for the index to build

Alternatively, create these indexes manually in [Firestore Indexes](https://console.firebase.google.com/project/drivenet-f4c13/firestore/indexes):

| Collection | Fields | Order |
|------------|--------|-------|
| bookings | studentId (Ascending), createdAt (Descending) | - |
| bookings | teacherId (Ascending), createdAt (Descending) | - |
| notifications | userId (Ascending), createdAt (Descending) | - |
| slots | instructorId (Ascending), date (Ascending) | - |

## Current Errors You're Seeing

These errors will disappear after applying the rules:

1. **"Missing or insufficient permissions"** on bookings → Apply Firestore rules
2. **"Missing or insufficient permissions"** on notifications → Apply Firestore rules
3. **"The query requires an index"** → Click the link in error to create index
4. **Storage permission denied** for profile images → Apply Storage rules

## Rules Summary

### Firestore Rules
- **users**: Read by any authenticated user, write only by owner
- **teachers/instructors**: Public read (for browsing), create by anyone (for seeding/registration), update/delete only by owner
- **slots**: Read by any authenticated user, create/update by any authenticated user, delete only by owning instructor
- **bookings**: Read by any authenticated user (queries filter by user), write by involved parties
- **notifications**: Read by any authenticated user (queries filter by user), write by owner
- **payments**: Read by any authenticated user, create by any authenticated user
- **reviews**: Read by any authenticated user, write only by the reviewing student

### Storage Rules
- **teachers/{userId}/***: Teachers can upload their own profile images
- **students/{userId}/***: Students can upload their own profile images
- **users/{userId}/***: Generic user uploads
- **public/***: Read-only public assets

## Alternative: Firebase CLI

If you prefer using the command line:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy rules
firebase deploy --only firestore:rules
firebase deploy --only storage
firebase deploy --only firestore:indexes
```
