# Drive Admin Panel

An elegant admin panel for managing the Drive mobile application, featuring instructor verification and real-time student support chat.

## Features

### 🎯 Instructor Verification System
- **Dashboard Overview**: View statistics for pending, approved, and total instructors
- **Application Review**: Browse instructor applications with status filters (pending/approved/rejected/all)
- **Detailed Profile View**: Review complete instructor information including:
  - Personal details (name, email, phone, ID, birth date)
  - Teaching information (car type, teaching type, lesson duration, pricing)
  - Location and city information
- **Document Management**: Access to uploaded documents stored in Firebase Storage
  - Driving license
  - Car technical passport
  - Car photos (including manual-car photos if applicable)
- **Approval Workflow**: 
  - Approve instructors to grant access to instructor features
  - Reject applications with proper status updates
  - Real-time updates to Firebase Firestore

### 💬 Real-time Student Support Chat
- **Conversation Management**: View all active student support conversations
- **Unread Indicators**: Track unread messages with badge counters
- **Real-time Messaging**: 
  - Firebase Firestore real-time listeners for instant updates
  - Bidirectional message sync (app ↔ admin panel)
  - Auto-scroll to latest messages
- **Message History**: Complete conversation history with timestamps
- **Read Status**: Automatic marking of messages as read when viewed
- **Persistent Storage**: All chat data stored in Firebase Firestore
  - `supportConversations` collection for conversation metadata
  - `supportMessages` collection for individual messages

### 🔐 Authentication & Security
- **Manus OAuth Integration**: Secure admin authentication
- **Role-based Access**: Admin-only access to all features
- **Session Management**: Persistent login with secure cookie handling

### 🎨 Design
- **Elegant Dark Theme**: Modern purple accent color palette (OKLCH format)
- **Responsive Layout**: Sidebar navigation with collapsible menu
- **Professional UI**: Built with shadcn/ui components and Tailwind CSS
- **Smooth Interactions**: Loading states, transitions, and micro-interactions

## Technology Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS 4** for styling
- **shadcn/ui** component library
- **Wouter** for routing
- **tRPC** for type-safe API calls
- **TanStack Query** for data fetching and caching
- **Firebase SDK** for real-time Firestore listeners

### Backend
- **Express 4** server
- **tRPC 11** for API layer
- **Firebase Firestore** for all data (instructors + chat)
- **Firebase Storage** for document storage

### Authentication
- **Manus OAuth** for admin authentication
- **JWT** for session management

## Project Structure

```
drive-admin-panel/
├── client/                      # Frontend application
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   ├── Home.tsx        # Dashboard with statistics
│   │   │   ├── Instructors.tsx # Instructor verification
│   │   │   └── Support.tsx     # Real-time chat support
│   │   ├── components/         # Reusable UI components
│   │   │   ├── DashboardLayout.tsx  # Main layout with sidebar
│   │   │   └── ui/             # shadcn/ui components
│   │   ├── lib/
│   │   │   ├── firebase.ts     # Firebase configuration
│   │   │   ├── firebaseChat.ts # Chat helper functions
│   │   │   └── trpc.ts         # tRPC client setup
│   │   └── index.css           # Global styles and theme
│   └── public/                 # Static assets
├── server/                      # Backend application
│   ├── routers/                # tRPC routers
│   │   ├── instructors.ts      # Instructor operations
│   │   └── chat.ts             # Chat operations (minimal)
│   ├── routers.ts              # Main router configuration
│   └── _core/                  # Core server infrastructure
└── todo.md                     # Feature tracking
```

## Firebase Integration

The admin panel integrates with the Drive mobile app's Firebase backend for complete data synchronization.

### Firestore Collections

#### Instructors Collection
- **users** (where `type === "teacher"`): Instructor profiles
  - Read instructor applications
  - Update `approvalStatus` field (pending/approved/rejected)
  - Access all instructor profile data

#### Chat Collections (Shared with Mobile App)
- **supportConversations**: Chat conversation metadata
  ```typescript
  {
    id: string (auto-generated)
    studentId: string (Firebase user ID)
    studentName: string
    studentEmail: string (optional)
    status: 'active' | 'closed'
    unreadCount: number
    lastMessageAt: timestamp
    lastMessage: string
    createdAt: timestamp
  }
  ```

- **supportMessages**: Individual chat messages
  ```typescript
  {
    id: string (auto-generated)
    conversationId: string (reference to supportConversations)
    senderId: string (user ID)
    senderType: 'student' | 'admin'
    senderName: string
    content: string
    isRead: boolean
    createdAt: timestamp
  }
  ```

### Firebase Storage
- **Instructor Documents**: Access uploaded files
  - Driving licenses
  - Car technical passports
  - Vehicle photos

### Real-time Synchronization

The admin panel uses Firebase Firestore real-time listeners to ensure perfect synchronization:

1. **Student sends message in mobile app** → Writes to `supportMessages` → Admin panel receives via listener
2. **Admin sends reply in panel** → Writes to `supportMessages` → Mobile app receives via listener
3. **Conversation updates** → Both sides stay in sync automatically

## Environment Variables

Required Firebase credentials (already configured):
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

System environment variables (auto-injected by Manus):
- `DATABASE_URL`: MySQL/TiDB connection (for Manus user management)
- `JWT_SECRET`: Session signing
- `OAUTH_SERVER_URL`: Manus OAuth backend
- `OWNER_OPEN_ID`: Admin owner ID

## Development

### Install Dependencies
```bash
pnpm install
```

### Run Development Server
```bash
pnpm dev
```

### Run Tests
```bash
pnpm test
```

## API Endpoints

### Instructor Operations
- `instructors.list({ status })` - Get filtered instructor list from Firestore
- `instructors.getById({ id })` - Get single instructor details from Firestore
- `instructors.approve({ id })` - Approve instructor (update Firestore)
- `instructors.reject({ id, reason? })` - Reject instructor (update Firestore)
- `instructors.stats()` - Get instructor statistics from Firestore

### Chat Operations (Client-Side)
All chat operations use client-side Firebase SDK for real-time updates:
- `subscribeToConversations(callback)` - Real-time conversation list
- `subscribeToMessages(conversationId, callback)` - Real-time messages
- `sendAdminMessage(conversationId, content, adminId, adminName)` - Send message
- `markConversationAsRead(conversationId)` - Mark as read
- `getChatStats()` - Get chat statistics

## Testing

The project includes comprehensive tests for:
- ✅ Authentication flow
- ✅ Instructor operations
- ✅ Chat functionality

Run tests with `pnpm test` to verify all functionality.

## Deployment

The admin panel is deployed on Manus hosting with:
- Built-in SSL/TLS
- Custom domain support
- Automatic scaling
- Firebase integration

## Production Checklist

Before deploying to production, ensure:

1. **Firebase Security Rules** are configured to allow admin access:
   ```javascript
   // Firestore rules
   match /supportConversations/{conversationId} {
     allow read, write: if request.auth != null;
   }
   match /supportMessages/{messageId} {
     allow read, write: if request.auth != null;
   }
   match /users/{userId} {
     allow read: if request.auth != null;
     allow write: if request.auth != null && request.auth.uid == userId;
   }
   ```

2. **Test with real data**:
   - Create test instructor application in mobile app
   - Verify approval/rejection works
   - Send test messages from mobile app
   - Verify admin can receive and reply

3. **Monitor Firebase usage**:
   - Check Firestore read/write quotas
   - Monitor Storage usage
   - Set up billing alerts

## Future Enhancements

- [ ] Typing indicators for real-time chat
- [ ] File upload support in chat
- [ ] Advanced instructor search and filtering
- [ ] Analytics dashboard with charts
- [ ] Email notifications for new applications
- [ ] Bulk approval/rejection operations
- [ ] Export instructor data to CSV
- [ ] Push notifications for new messages

## Support

For issues or questions about the Drive Admin Panel, contact the development team or refer to the Manus documentation at https://help.manus.im
