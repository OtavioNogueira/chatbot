export interface Contact {
  id: string;
  phoneNumber: string;
  name: string | null;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  contactId: string;
  content: string;
  sender: 'contact' | 'agent';
  mediaUrl: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  contactId: string;
  contact?: Contact;
  isActive: boolean;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}
