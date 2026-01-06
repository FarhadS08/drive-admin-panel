import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";

/**
 * Chat router - delegates to client-side Firebase operations
 * All Firebase operations are handled client-side for real-time updates
 * This router provides minimal server-side endpoints
 */
export const chatRouter = router({
  /**
   * Placeholder - actual implementation is client-side
   */
  conversations: protectedProcedure.query(async () => {
    // Client-side will use firebaseChat.getAllConversations() directly
    return [];
  }),

  /**
   * Placeholder - actual implementation is client-side
   */
  getConversation: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async () => {
      // Client-side will use firebaseChat.getConversation() directly
      return { conversation: null, messages: [] };
    }),

  /**
   * Placeholder - actual implementation is client-side
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
        content: z.string().min(1),
      })
    )
    .mutation(async () => {
      // Client-side will use firebaseChat.sendAdminMessage() directly
      return { success: true, messageId: "" };
    }),

  /**
   * Placeholder - actual implementation is client-side
   */
  markAsRead: protectedProcedure
    .input(z.object({ conversationId: z.string() }))
    .mutation(async () => {
      // Client-side will use firebaseChat.markConversationAsRead() directly
      return { success: true };
    }),

  /**
   * Placeholder - actual implementation is client-side
   */
  stats: protectedProcedure.query(async () => {
    // Client-side will use firebaseChat.getChatStats() directly
    return {
      total: 0,
      active: 0,
      unread: 0,
    };
  }),
});
