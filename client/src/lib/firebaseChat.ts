import {
  collection,
  query,
  orderBy,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  where,
  serverTimestamp,
  Timestamp,
  onSnapshot,
} from "firebase/firestore";
import { db, initializeFirebaseAuth } from "./firebase";

export interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string | null;
  studentPhone: string | null;
  status: string;
  unreadCount: number;
  lastMessageAt: Date;
  createdAt: Date;
  lastMessage: string;
  lastMessageSender: string;
}

export interface Message {
  id: string;
  oderId: string; // Conversation ID (matches app field name)
  sender: string; // "admin" or "student"
  senderName: string;
  senderEmail: string;
  text: string; // Message content
  read: boolean;
  createdAt: Date;
}

/**
 * Get all support conversations
 */
export async function getAllConversations(): Promise<Conversation[]> {
  try {
    console.log("[Firebase] getAllConversations called");
    
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    console.log("[Firebase] Auth initialized successfully");
    
    const conversationsRef = collection(db, "supportConversations");
    console.log("[Firebase] Collection reference created");
    
    // Removed orderBy to avoid index issues - will sort client-side
    console.log("[Firebase] Executing getDocs query...");
    const snapshot = await getDocs(conversationsRef);

    console.log(`[Firebase] Query complete! Fetched ${snapshot.size} conversations`);
    console.log(`[Firebase] Snapshot empty:`, snapshot.empty);
    
    if (snapshot.empty) {
      console.warn("[Firebase] No conversations found in supportConversations collection!");
      return [];
    }

    console.log(`[Firebase] Processing ${snapshot.docs.length} conversation documents...`);
    
    const conversations = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      console.log(`[Firebase] Document ID: ${docSnap.id}`);
      console.log(`[Firebase] Document data:`, JSON.stringify(data, null, 2));
      return {
        id: docSnap.id,
        studentId: data.studentId || "",
        studentName: data.studentName || "Unknown Student",
        studentEmail: data.studentEmail || null,
        studentPhone: data.studentPhone || null,
        status: data.status || "open",
        unreadCount: data.studentUnreadCount || 0, // Match app field name
        lastMessageAt: data.lastMessageAt
          ? (data.lastMessageAt as Timestamp).toDate()
          : new Date(),
        createdAt: data.createdAt
          ? (data.createdAt as Timestamp).toDate()
          : new Date(),
        lastMessage: data.lastMessage || "",
        lastMessageSender: data.lastMessageSender || "",
      };
    });
    
    // Sort by lastMessageAt client-side
    conversations.sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
    
    return conversations;
  } catch (error) {
    console.error("[Firebase] Error fetching conversations:", error);
    throw error;
  }
}

/**
 * Get a single conversation
 */
export async function getConversation(id: string): Promise<Conversation | null> {
  try {
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    
    const conversationRef = doc(db, "supportConversations", id);
    const conversationSnap = await getDoc(conversationRef);

    if (!conversationSnap.exists()) {
      console.warn(`[Firebase] Conversation ${id} not found`);
      return null;
    }

    const data = conversationSnap.data();
    return {
      id: conversationSnap.id,
      studentId: data.studentId || "",
      studentName: data.studentName || "Unknown Student",
      studentEmail: data.studentEmail || null,
      studentPhone: data.studentPhone || null,
      status: data.status || "open",
      unreadCount: data.studentUnreadCount || 0,
      lastMessageAt: data.lastMessageAt
        ? (data.lastMessageAt as Timestamp).toDate()
        : new Date(),
      createdAt: data.createdAt
        ? (data.createdAt as Timestamp).toDate()
        : new Date(),
      lastMessage: data.lastMessage || "",
      lastMessageSender: data.lastMessageSender || "",
    };
  } catch (error) {
    console.error(`[Firebase] Error fetching conversation ${id}:`, error);
    throw error;
  }
}

/**
 * Get messages for a conversation
 */
export async function getMessages(conversationId: string): Promise<Message[]> {
  try {
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    
    const messagesRef = collection(db, "supportMessages");
    // Removed orderBy to avoid index requirement - will sort client-side
    const q = query(
      messagesRef,
      where("oderId", "==", conversationId) // Match app field name
    );
    const messagesSnap = await getDocs(q);

    console.log(`[Firebase] Fetched ${messagesSnap.size} messages for conversation ${conversationId}`);

    const messages = messagesSnap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        oderId: data.oderId || "",
        sender: data.sender || "student", // "admin" or "student"
        senderName: data.senderName || "Unknown",
        senderEmail: data.senderEmail || "",
        text: data.text || "",
        read: data.read || false,
        createdAt: data.createdAt
          ? (data.createdAt as Timestamp).toDate()
          : new Date(),
      };
    });
    
    // Sort by createdAt client-side
    messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    
    return messages;
  } catch (error) {
    console.error(`[Firebase] Error fetching messages for ${conversationId}:`, error);
    throw error;
  }
}

/**
 * Send a message as admin
 */
export async function sendAdminMessage(
  conversationId: string,
  content: string,
  adminId: string,
  adminName: string
): Promise<string> {
  try {
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    
    // Add message to supportMessages collection
    const messagesRef = collection(db, "supportMessages");
    const messageData = {
      oderId: conversationId, // Match app field name
      sender: "admin", // Match app field name
      senderName: adminName,
      senderEmail: "support@drivenet.space",
      text: content, // Match app field name
      read: false, // Match app field name
      createdAt: serverTimestamp(),
    };

    const messageDoc = await addDoc(messagesRef, messageData);
    console.log(`[Firebase] Admin message sent: ${messageDoc.id}`);

    // Update conversation lastMessageAt and lastMessage
    const conversationRef = doc(db, "supportConversations", conversationId);
    await updateDoc(conversationRef, {
      lastMessageAt: serverTimestamp(),
      lastMessage: content,
      lastMessageSender: "admin",
      updatedAt: serverTimestamp(),
    });

    return messageDoc.id;
  } catch (error) {
    console.error("[Firebase] Error sending admin message:", error);
    throw error;
  }
}

/**
 * Mark conversation as read (reset unread count)
 */
export async function markConversationAsRead(conversationId: string): Promise<void> {
  try {
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    
    const conversationRef = doc(db, "supportConversations", conversationId);
    await updateDoc(conversationRef, {
      studentUnreadCount: 0, // Match app field name
      unreadCount: 0, // Also update this for compatibility
    });

    // Mark all unread messages as read
    const messagesRef = collection(db, "supportMessages");
    const q = query(
      messagesRef,
      where("oderId", "==", conversationId),
      where("read", "==", false)
    );
    const messagesSnap = await getDocs(q);

    const updatePromises = messagesSnap.docs.map((docSnap) =>
      updateDoc(docSnap.ref, { read: true })
    );
    await Promise.all(updatePromises);

    console.log(`[Firebase] Marked conversation ${conversationId} as read`);
  } catch (error) {
    console.error(`[Firebase] Error marking conversation ${conversationId} as read:`, error);
    throw error;
  }
}

/**
 * Subscribe to conversation updates (real-time)
 */
export function subscribeToConversations(
  callback: (conversations: Conversation[]) => void
): () => void {
  try {
    const conversationsRef = collection(db, "supportConversations");
    // Removed orderBy to avoid index issues - will sort client-side

    console.log("[Firebase] Subscribing to conversations...");

    return onSnapshot(
      conversationsRef,
      (snapshot) => {
        console.log(`[Firebase] Received ${snapshot.size} conversations update`);
        const conversations = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          console.log(`[Firebase] Conversation ${docSnap.id}:`, data);
          return {
            id: docSnap.id,
            studentId: data.studentId || "",
            studentName: data.studentName || "Unknown Student",
            studentEmail: data.studentEmail || null,
            studentPhone: data.studentPhone || null,
            status: data.status || "open",
            unreadCount: data.studentUnreadCount || 0,
            lastMessageAt: data.lastMessageAt
              ? (data.lastMessageAt as Timestamp).toDate()
              : new Date(),
            createdAt: data.createdAt
              ? (data.createdAt as Timestamp).toDate()
              : new Date(),
            lastMessage: data.lastMessage || "",
            lastMessageSender: data.lastMessageSender || "",
          };
        });
        // Sort by lastMessageAt client-side
        conversations.sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
        callback(conversations);
      },
      (error) => {
        console.error("[Firebase] Error in conversations subscription:", error);
      }
    );
  } catch (error) {
    console.error("[Firebase] Error setting up conversations subscription:", error);
    return () => {}; // Return empty unsubscribe function
  }
}

/**
 * Subscribe to messages for a conversation (real-time)
 */
export function subscribeToMessages(
  conversationId: string,
  callback: (messages: Message[]) => void
): () => void {
  try {
    const messagesRef = collection(db, "supportMessages");
    // Removed orderBy to avoid index requirement - will sort client-side
    const q = query(
      messagesRef,
      where("oderId", "==", conversationId)
    );

    console.log(`[Firebase] Subscribing to messages for conversation ${conversationId}...`);

    return onSnapshot(
      q,
      (snapshot) => {
        console.log(`[Firebase] Received ${snapshot.size} messages update for ${conversationId}`);
        const messages = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            oderId: data.oderId || "",
            sender: data.sender || "student",
            senderName: data.senderName || "Unknown",
            senderEmail: data.senderEmail || "",
            text: data.text || "",
            read: data.read || false,
            createdAt: data.createdAt
              ? (data.createdAt as Timestamp).toDate()
              : new Date(),
          };
        });
        // Sort by createdAt client-side
        messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        callback(messages);
      },
      (error) => {
        console.error(`[Firebase] Error in messages subscription for ${conversationId}:`, error);
      }
    );
  } catch (error) {
    console.error(`[Firebase] Error setting up messages subscription for ${conversationId}:`, error);
    return () => {}; // Return empty unsubscribe function
  }
}

/**
 * Get chat statistics
 */
export async function getChatStats(): Promise<{
  total: number;
  active: number;
  unread: number;
}> {
  try {
    // Ensure Firebase auth is initialized
    await initializeFirebaseAuth();
    
    const conversationsRef = collection(db, "supportConversations");
    const snapshot = await getDocs(conversationsRef);

    let active = 0;
    let unread = 0;

    snapshot.docs.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.status === "open" || data.status === "active") {
        active++;
      }
      if (data.studentUnreadCount && data.studentUnreadCount > 0) {
        unread++;
      }
    });

    console.log(`[Firebase] Chat stats: ${snapshot.size} total, ${active} active, ${unread} unread`);

    return {
      total: snapshot.size,
      active,
      unread,
    };
  } catch (error) {
    console.error("[Firebase] Error fetching chat stats:", error);
    return {
      total: 0,
      active: 0,
      unread: 0,
    };
  }
}
