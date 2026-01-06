import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  getAllConversations,
  getConversationById,
  getConversationByStudentId,
  createConversation,
  updateConversation,
  getMessagesByConversationId,
  createMessage,
  markMessagesAsRead,
} from "../db";

export const chatRouter = router({
  /**
   * Get all conversations
   */
  conversations: protectedProcedure.query(async () => {
    const conversations = await getAllConversations();
    return conversations;
  }),

  /**
   * Get conversation by ID with messages
   */
  getConversation: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const conversation = await getConversationById(input.id);
      if (!conversation) {
        throw new Error("Conversation not found");
      }
      
      const messages = await getMessagesByConversationId(input.id);
      
      return {
        conversation,
        messages,
      };
    }),

  /**
   * Send a message (from admin)
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        content: z.string().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const messageId = await createMessage({
        conversationId: input.conversationId,
        senderId: ctx.user.openId,
        senderType: "admin",
        senderName: ctx.user.name || "Admin",
        content: input.content,
      });

      // Update conversation's lastMessageAt
      await updateConversation(input.conversationId, {
        lastMessageAt: new Date(),
      });

      return { success: true, messageId };
    }),

  /**
   * Mark conversation messages as read
   */
  markAsRead: protectedProcedure
    .input(z.object({ conversationId: z.number() }))
    .mutation(async ({ input }) => {
      await markMessagesAsRead(input.conversationId);
      
      // Reset unread count
      await updateConversation(input.conversationId, {
        unreadCount: 0,
      });

      return { success: true };
    }),

  /**
   * Create or get conversation for a student
   * This would typically be called from the mobile app, but included for completeness
   */
  getOrCreateConversation: protectedProcedure
    .input(
      z.object({
        studentId: z.string(),
        studentName: z.string(),
        studentEmail: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Check if conversation exists
      let conversation = await getConversationByStudentId(input.studentId);

      if (!conversation) {
        // Create new conversation
        const conversationId = await createConversation({
          studentId: input.studentId,
          studentName: input.studentName,
          studentEmail: input.studentEmail,
        });

        conversation = await getConversationById(conversationId);
      }

      return conversation;
    }),

  /**
   * Get chat statistics for dashboard
   */
  stats: protectedProcedure.query(async () => {
    const conversations = await getAllConversations();
    const activeConversations = conversations.filter((c) => c.status === "active");
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

    return {
      total: conversations.length,
      active: activeConversations.length,
      unread: totalUnread,
    };
  }),
});
