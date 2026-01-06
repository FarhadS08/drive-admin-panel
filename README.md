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
  - Automatic polling for new messages (2-second intervals)
  - Instant message delivery and receipt
  - Auto-scroll to latest messages
- **Message History**: Complete conversation history with timestamps
- **Read Status**: Automatic marking of messages as read when viewed
- **Persistent Storage**: All chat data stored in Manus Database (MySQL/TiDB)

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

### Backend
- **Express 4** server
- **tRPC 11** for API layer
- **Drizzle ORM** for database operations
- **MySQL/TiDB** (Manus Database) for chat data
- **Firebase Firestore** for instructor data (read-only)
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
│   │   │   └── trpc.ts         # tRPC client setup
│   │   └── index.css           # Global styles and theme
│   └── public/                 # Static assets
├── server/                      # Backend application
│   ├── routers/                # tRPC routers
│   │   ├── instructors.ts      # Instructor operations
│   │   └── chat.ts             # Chat operations
│   ├── routers.ts              # Main router configuration
│   ├── db.ts                   # Database helper functions
│   └── _core/                  # Core server infrastructure
├── drizzle/                    # Database schema and migrations
│   └── schema.ts               # Chat tables (conversations, messages)
└── todo.md                     # Feature tracking
```

## Database Schema

### Conversations Table
```typescript
{
  id: number (primary key)
  studentId: string (Firebase user ID)
  studentName: string
  studentEmail: string (optional)
  status: 'active' | 'closed'
  unreadCount: number
  lastMessageAt: timestamp
  createdAt: timestamp
  updatedAt: timestamp
}
```

### Messages Table
```typescript
{
  id: number (primary key)
  conversationId: number (foreign key)
  senderId: string (user ID)
  senderType: 'student' | 'admin'
  senderName: string
  content: text
  isRead: boolean
  createdAt: timestamp
}
```

## Firebase Integration

The admin panel integrates with the Drive mobile app's Firebase backend:

### Firestore Collections
- **users**: Instructor profiles with `type: "teacher"`
  - Read instructor applications
  - Update `approvalStatus` field (pending/approved/rejected)
  - Access all instructor profile data

### Firebase Storage
- **Instructor Documents**: Access uploaded files via Firebase Console
  - Driving licenses
  - Car technical passports
  - Vehicle photos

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
- `DATABASE_URL`: MySQL/TiDB connection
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

### Database Operations
```bash
# Push schema changes
pnpm db:push

# Generate migrations
pnpm db:generate
```

## API Endpoints

### Instructor Operations
- `instructors.list({ status })` - Get filtered instructor list
- `instructors.getById({ id })` - Get single instructor details
- `instructors.approve({ id })` - Approve instructor application
- `instructors.reject({ id, reason? })` - Reject instructor application
- `instructors.stats()` - Get instructor statistics

### Chat Operations
- `chat.conversations()` - Get all conversations
- `chat.getConversation({ id })` - Get conversation with messages
- `chat.sendMessage({ conversationId, content })` - Send admin message
- `chat.markAsRead({ conversationId })` - Mark messages as read
- `chat.stats()` - Get chat statistics

## Testing

The project includes comprehensive tests for:
- ✅ Chat conversation management
- ✅ Message sending and receiving
- ✅ Read status tracking
- ✅ Authentication flow

Run tests with `pnpm test` to verify all functionality.

## Deployment

The admin panel is deployed on Manus hosting with:
- Built-in SSL/TLS
- Custom domain support
- Automatic scaling
- Database backups

## Future Enhancements

- [ ] Typing indicators for real-time chat
- [ ] File upload support in chat
- [ ] Advanced instructor search and filtering
- [ ] Analytics dashboard with charts
- [ ] Email notifications for new applications
- [ ] Bulk approval/rejection operations
- [ ] Export instructor data to CSV

## Support

For issues or questions about the Drive Admin Panel, contact the development team or refer to the Manus documentation at https://help.manus.im
