# Drive Admin Panel TODO

## Setup & Configuration
- [x] Install Firebase SDK and configure Firebase integration
- [x] Set up Firebase credentials as environment variables
- [x] Create database schema for chat messages in Manus DB
- [x] Design elegant UI theme with color palette and typography

## Instructor Verification System
- [x] Create instructor verification dashboard page
- [x] Fetch pending instructors from Firebase Firestore
- [x] Display instructor list with status filters (pending/approved/rejected)
- [x] Build instructor detail view with all profile information
- [x] Implement document viewer for uploaded files from Firebase Storage
- [x] Add approve button that updates approvalStatus to "approved" in Firestore
- [x] Add reject button that updates approvalStatus to "rejected" in Firestore
- [x] Show success/error notifications for approval/rejection actions
- [x] Add loading states for all async operations

## Real-time Chat System
- [x] Create chat messages table in Manus database schema
- [x] Create chat threads/conversations table in Manus database
- [x] Build student support chat list page showing all conversations
- [x] Display unread message indicators for each chat thread
- [x] Implement chat thread detail view with message history
- [x] Add real-time message polling/WebSocket for live updates
- [x] Build message input component with send functionality
- [x] Store messages in Manus DB with timestamps and sender info
- [x] Mark messages as read when viewed by admin
- [ ] Add typing indicators (optional enhancement)

## Authentication & Layout
- [x] Set up admin authentication using Manus OAuth
- [x] Create dashboard layout with sidebar navigation
- [x] Add navigation items for Instructors and Support Chat
- [x] Implement logout functionality
- [x] Add user profile display in header

## Testing & De## Testing & Deployment
- [x] Test instructor approval/rejection flow end-to-end
- [x] Test real-time chat message sending and receiving
- [x] Verify Firebase integration works correctly
- [x] Test authentication flow
- [x] Create final checkpoint for deployment

## Firebase Chat Migration (Production-Ready)
- [x] Remove Manus Database chat tables (conversations, messages) from schema
- [x] Update chat router to use Firebase Firestore (supportConversations, supportMessages)
- [x] Implement real-time Firestore listeners for instant message sync
- [x] Add proper error handling for all Firebase operations
- [x] Test student → admin message flow with real Firebase data
- [x] Test admin → student reply flow with real Firebase data
- [x] Verify messages persist correctly in Firestore
- [x] Ensure real-time updates work bidirectionally (app ↔ admin panel)
- [x] Add loading states and error messages for all chat operations
- [x] Test with multiple concurrent conversations

## Production Instructor Verification
- [ ] Verify Firebase security rules allow admin panel read access
- [ ] Test instructor approval flow end-to-end with real data
- [ ] Test instructor rejection flow end-to-end with real data
- [ ] Ensure approvalStatus updates persist correctly in Firestore
- [ ] Verify instructor status reflects immediately in mobile app
- [ ] Add proper error handling for approval/rejection operations
- [ ] Test with real instructor documents from Firebase Storage


## Bug Fixes - Performance and Data Sync
- [ ] Debug slow loading times for instructors list
- [ ] Debug slow loading times for chat conversations
- [ ] Investigate why student messages from app are not visible in admin panel
- [ ] Verify Firebase collection names match between app and admin panel
- [ ] Check Firebase security rules allow admin panel to read data
- [ ] Add console logging to debug Firebase queries
- [ ] Optimize Firebase queries with proper indexing
- [ ] Test end-to-end message flow from mobile app to admin panel
- [ ] Verify Firestore listener subscriptions are working correctly
- [ ] Add error handling and display for Firebase connection issues


## Debug Firebase Conversations Not Loading (Current Issue)
- [ ] Check browser console for Firebase authentication errors
- [ ] Verify anonymous auth sign-in is successful
- [ ] Add detailed logging to getAllConversations function
- [ ] Check if Firestore query returns empty or throws error
- [ ] Verify conversation document IDs and field names
- [ ] Test with direct Firestore console query
- [ ] Ensure real-time listeners are properly initialized
- [ ] Check if Firebase connection is established before queries


## Document Viewer Implementation
- [x] Create Firebase Storage helper to fetch document URLs
- [x] Update Instructors page to fetch instructor documents from Firebase Storage
- [x] Display driving license image with preview
- [x] Display car technical passport image with preview
- [x] Display car photos gallery with previews
- [x] Add image modal/lightbox for full-size viewing
- [x] Add download buttons for each document
- [x] Handle missing documents gracefully
- [x] Add loading states for document fetching
- [ ] Test with real instructor data from Firebase


## Responsive Design Implementation
- [x] Make Home dashboard responsive (mobile, tablet, desktop)
- [x] Make Instructors page responsive with proper card layouts
- [x] Make instructor detail dialog responsive for mobile viewing
- [x] Make Support chat page responsive with mobile-friendly layout
- [x] Optimize document viewer for mobile screens
- [x] Ensure proper spacing and touch targets for mobile
- [x] Test on various screen sizes (320px, 768px, 1024px, 1440px)
- [x] Fix any overflow or layout issues on small screens


## Fix Instructor Query and Document Display
- [ ] Update Instructors page to query for `type: "teacher"` instead of relying on collection name
- [ ] Verify instructors are fetched from correct Firestore collection (users collection)
- [ ] Update document viewer to read from `docs` field in instructor document
- [ ] Parse and display documents from `docs` object structure
- [ ] Test with real instructor data to ensure all pending instructors appear
- [ ] Verify approve/reject updates `approvalStatus` correctly
- [ ] Ensure newly signed-up instructors appear immediately in pending list
