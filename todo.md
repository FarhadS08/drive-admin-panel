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
