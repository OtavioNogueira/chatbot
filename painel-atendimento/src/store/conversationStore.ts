import { create } from 'zustand';
import { Conversation, Message } from '../types/index.js';

interface ConversationStore {
  conversations: Conversation[];
  selectedConversationId: string | null;
  messages: Message[];
  isConnected: boolean;

  // Actions
  setConversations: (conversations: Conversation[] | ((prev: Conversation[]) => Conversation[])) => void;
  addConversation: (conversation: Conversation) => void;
  selectConversation: (id: string) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setIsConnected: (connected: boolean) => void;
  updateConversationLastMessage: (conversationId: string, timestamp: string) => void;
}

export const useConversationStore = create<ConversationStore>((set) => ({
  conversations: [],
  selectedConversationId: null,
  messages: [],
  isConnected: false,

  setConversations: (conversations) =>
    set((state) => ({
      conversations:
        typeof conversations === 'function'
          ? conversations(state.conversations)
          : conversations,
    })),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    })),
  selectConversation: (id) =>
    set({
      selectedConversationId: id,
      messages: [],
    }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [message, ...state.messages],
    })),
  setIsConnected: (connected) => set({ isConnected: connected }),
  updateConversationLastMessage: (conversationId, timestamp) =>
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId
          ? { ...conv, lastMessageAt: timestamp }
          : conv
      ),
    })),
}));
