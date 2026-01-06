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
  QuerySnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string | null;
  status: string;
  unreadCount: number;
  lastMessageAt: Date;
  createdAt: Date;
  lastMessage: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: string;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

/**
 * Get all support conversations
 */
export async function getAllConversations(): Promise<Conversation[]> {
  const conversationsRef = collection(db, "supportConversations");
  const q = query(conversationsRef, orderBy("lastMessageAt", "desc"));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      studentId: data.studentId || "",
      studentName: data.studentName || "Unknown Student",
      studentEmail: data.studentEmail || null,
      status: data.status || "active",
      unreadCount: data.unreadCount || 0,
      lastMessageAt: data.lastMessageAt
        ? (data.lastMessageAt as Timestamp).toDate()
        : new Date(),
      createdAt: data.createdAt
        ? (data.createdAt as Timestamp).toDate()
        : new Date(),
      lastMessage: data.lastMessage || "",
    };
  });
}

/**
 * Get a single conversation
 */
export async function getConversation(id: string): Promise<Conversation | null> {
  const conversationRef = doc(db, "supportConversations", id);
  const conversationSnap = await getDoc(conversationRef);

  if (!conversationSnap.exists()) {
    return null;
  }

  const data = conversationSnap.data();
  return {
    id: conversationSnap.id,
    studentId: data.studentId || "",
    studentName: data.studentName || "Unknown Student",
    studentEmail: data.studentEmail || null,
    status: data.status || "active",
    unreadCount: data.unreadCount || 0,
    lastMessageAt: data.lastMessageAt
      ? (data.lastMessageAt as Timestamp).toDate()
      : new Date(),
    createdAt: data.createdAt
      ? (data.createdAt as Timestamp).toDate()
      : new Date(),
    lastMessage: data.lastMessage || "",
  };
}

/**
 * Get messages for a conversation
 */
export async function getMessages(conversationId: string): Promise<Message[]> {
  const messagesRef = collection(db, "supportMessages");
  const q = query(
    messagesRef,
    where("conversationId", "==", conversationId),
    orderBy("createdAt", "asc")
  );
  const messagesSnap = await getDocs(q);

  return messagesSnap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      conversationId: data.conversationId || "",
      senderId: data.senderId || "",
      senderType: data.senderType || "student",
      senderName: data.senderName || "Unknown",
      content: data.content || "",
      isRead: data.isRead || false,
      createdAt: data.createdAt
        ? (data.createdAt as Timestamp).toDate()
        : new Date(),
    };
  });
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
  // Add message to supportMessages collection
  const messagesRef = collection(db, "supportMessages");
  const messageData = {
    conversationId,
    senderId: adminId,
    senderType: "admin",
    senderName: adminName,
    content,
    isRead: false,
    createdAt: serverTimestamp(),
  };

  const messageDoc = await addDoc(messagesRef, messageData);

  // Update conversation lastMessageAt and lastMessage
  const conversationRef = doc(db, "supportConversations", conversationId);
  await updateDoc(conversationRef, {
    lastMessageAt: serverTimestamp(),
    lastMessage: content,
  });

  return messageDoc.id;
}

/**
 * Mark conversation as read
 */
export async function markConversationAsRead(conversationId: string): Promise<void> {
  const conversationRef = doc(db, "supportConversations", conversationId);
  await updateDoc(conversationRef, {
    unreadCount: 0,
  });

  // Mark all unread messages as read
  const messagesRef = collection(db, "supportMessages");
  const q = query(
    messagesRef,
    where("conversationId", "==", conversationId),
    where("isRead", "==", false)
  );
  const messagesSnap = await getDocs(q);

  const updatePromises = messagesSnap.docs.map((doc) =>
    updateDoc(doc.ref, { isRead: true })
  );
  await Promise.all(updatePromises);
}

/**
 * Subscribe to conversation updates (real-time)
 */
export function subscribeToConversations(
  callback: (conversations: Conversation[]) => void
): () => void {
  const conversationsRef = collection(db, "supportConversations");
  const q = query(conversationsRef, orderBy("lastMessageAt", "desc"));

  return onSnapshot(q, (snapshot) => {
    const conversations = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        studentId: data.studentId || "",
        studentName: data.studentName || "Unknown Student",
        studentEmail: data.studentEmail || null,
        status: data.status || "active",
        unreadCount: data.unreadCount || 0,
        lastMessageAt: data.lastMessageAt
          ? (data.lastMessageAt as Timestamp).toDate()
          : new Date(),
        createdAt: data.createdAt
          ? (data.createdAt as Timestamp).toDate()
          : new Date(),
        lastMessage: data.lastMessage || "",
      };
    });
    callback(conversations);
  });
}

/**
 * Subscribe to messages for a conversation (real-time)
 */
export function subscribeToMessages(
  conversationId: string,
  callback: (messages: Message[]) => void
): () => void {
  const messagesRef = collection(db, "supportMessages");
  const q = query(
    messagesRef,
    where("conversationId", "==", conversationId),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        conversationId: data.conversationId || "",
        senderId: data.senderId || "",
        senderType: data.senderType || "student",
        senderName: data.senderName || "Unknown",
        content: data.content || "",
        isRead: data.isRead || false,
        createdAt: data.createdAt
          ? (data.createdAt as Timestamp).toDate()
          : new Date(),
      };
    });
    callback(messages);
  });
}

/**
 * Get chat statistics
 */
export async function getChatStats(): Promise<{
  total: number;
  active: number;
  unread: number;
}> {
  const conversationsRef = collection(db, "supportConversations");
  const snapshot = await getDocs(conversationsRef);

  let active = 0;
  let unread = 0;

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (data.status === "active") {
      active++;
    }
    if (data.unreadCount && data.unreadCount > 0) {
      unread++;
    }
  });

  return {
    total: snapshot.size,
    active,
    unread,
  };
}
