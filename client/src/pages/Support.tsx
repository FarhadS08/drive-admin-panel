import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Loader2, User } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  subscribeToConversations,
  subscribeToMessages,
  sendAdminMessage,
  markConversationAsRead,
  type Conversation,
  type Message,
} from "@/lib/firebaseChat";

export default function Support() {
  const { user } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Subscribe to conversations (real-time)
  useEffect(() => {
    const unsubscribe = subscribeToConversations((newConversations) => {
      setConversations(newConversations);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to messages for selected conversation (real-time)
  useEffect(() => {
    if (!selectedConversationId) {
      setMessages([]);
      return;
    }

    const unsubscribe = subscribeToMessages(selectedConversationId, (newMessages) => {
      setMessages(newMessages);
      // Auto-scroll to bottom
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    return () => unsubscribe();
  }, [selectedConversationId]);

  // Mark conversation as read when selected
  useEffect(() => {
    if (selectedConversationId) {
      const conversation = conversations.find((c) => c.id === selectedConversationId);
      if (conversation && conversation.unreadCount > 0) {
        markConversationAsRead(selectedConversationId).catch((error) => {
          console.error("Error marking as read:", error);
        });
      }
    }
  }, [selectedConversationId, conversations]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversationId || !user) return;

    setSending(true);
    try {
      await sendAdminMessage(
        selectedConversationId,
        messageInput.trim(),
        user.openId,
        user.name || "Admin"
      );
      setMessageInput("");
      toast.success("Message sent");
    } catch (error) {
      toast.error("Failed to send message");
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  // Show conversations with status "open" (matches Firestore data)
  const activeConversations = conversations.filter((c) => c.status === "open");
  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const selectedConversation = conversations.find((c) => c.id === selectedConversationId);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Support</h1>
          <p className="text-muted-foreground mt-2">
            Real-time chat with students ({totalUnread} unread)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-4 lg:gap-6 h-[calc(100vh-16rem)]">
          {/* Conversations List */}
          <Card>
            <CardContent className="p-0">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">Conversations</h2>
                  <Badge variant="secondary">{activeConversations.length}</Badge>
                </div>
              </div>

              <ScrollArea className="h-[300px] lg:h-[calc(100vh-20rem)]">
                {loading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : activeConversations.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No active conversations</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {activeConversations.map((conversation) => (
                      <button
                        key={conversation.id}
                        onClick={() => setSelectedConversationId(conversation.id)}
                        className={cn(
                          "w-full p-4 text-left hover:bg-accent transition-colors",
                          selectedConversationId === conversation.id && "bg-accent"
                        )}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-medium">{conversation.studentName}</span>
                          </div>
                          {conversation.unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-2">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1 ml-10">
                          {conversation.lastMessage || "No messages yet"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 ml-10">
                          {format(conversation.lastMessageAt, "MMM d, h:mm a")}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card>
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{selectedConversation.studentName}</h3>
                      {selectedConversation.studentEmail && (
                        <p className="text-sm text-muted-foreground">
                          {selectedConversation.studentEmail}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="h-[400px] lg:h-[calc(100vh-28rem)] p-4">
                  <div className="space-y-4">
                    {messages.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No messages yet</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className={cn(
                            "flex",
                            message.sender === "admin" ? "justify-end" : "justify-start"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[70%] rounded-lg p-3",
                              message.sender === "admin"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            )}
                          >
                            <p className="text-sm font-medium mb-1">{message.senderName}</p>
                            <p className="text-sm">{message.text}</p>
                            <p
                              className={cn(
                                "text-xs mt-1",
                                message.sender === "admin"
                                  ? "text-primary-foreground/70"
                                  : "text-muted-foreground"
                              )}
                            >
                              {format(message.createdAt, "h:mm a")}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={scrollRef} />
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-3 lg:p-4 border-t">
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Type your message..."
                      disabled={sending}
                      className="flex-1"
                    />
                    <Button type="submit" disabled={sending || !messageInput.trim()}>
                      {sending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Select a conversation</p>
                  <p className="text-sm">Choose a conversation from the list to start chatting</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
