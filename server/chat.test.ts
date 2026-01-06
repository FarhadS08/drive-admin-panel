import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import {
  createConversation,
  createMessage,
  getAllConversations,
  getConversationById,
  getMessagesByConversationId,
} from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-test-user",
    email: "admin@example.com",
    name: "Test Admin",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("chat router", () => {
  it("should fetch all conversations", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const conversations = await caller.chat.conversations();

    expect(Array.isArray(conversations)).toBe(true);
  });

  it("should get chat statistics", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.chat.stats();

    expect(stats).toHaveProperty("total");
    expect(stats).toHaveProperty("active");
    expect(stats).toHaveProperty("unread");
    expect(typeof stats.total).toBe("number");
    expect(typeof stats.active).toBe("number");
    expect(typeof stats.unread).toBe("number");
  });

  it("should create a conversation and send a message", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a test conversation
    const conversationId = await createConversation({
      studentId: "test-student-123",
      studentName: "Test Student",
      studentEmail: "student@test.com",
    });

    expect(typeof conversationId).toBe("number");

    // Verify conversation was created
    const conversation = await getConversationById(conversationId);
    expect(conversation).toBeDefined();
    expect(conversation?.studentName).toBe("Test Student");

    // Send a message as admin
    const result = await caller.chat.sendMessage({
      conversationId,
      content: "Hello, how can I help you?",
    });

    expect(result.success).toBe(true);
    expect(result.messageId).toBeDefined();

    // Verify message was stored
    const messages = await getMessagesByConversationId(conversationId);
    expect(messages.length).toBeGreaterThan(0);
    expect(messages[0]?.content).toBe("Hello, how can I help you?");
    expect(messages[0]?.senderType).toBe("admin");
  });

  it("should mark conversation as read", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a test conversation with unread messages
    const conversationId = await createConversation({
      studentId: "test-student-456",
      studentName: "Another Student",
      studentEmail: "another@test.com",
    });

    // Create a message from student (simulated)
    await createMessage({
      conversationId,
      senderId: "test-student-456",
      senderType: "student",
      senderName: "Another Student",
      content: "I need help with booking",
    });

    // Mark as read
    const result = await caller.chat.markAsRead({ conversationId });

    expect(result.success).toBe(true);

    // Verify conversation unread count is reset
    const conversation = await getConversationById(conversationId);
    expect(conversation?.unreadCount).toBe(0);
  });
});
