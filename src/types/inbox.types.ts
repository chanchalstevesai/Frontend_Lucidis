// src/types/inbox.types.ts

export interface Attachment {
  id: string;
  filename: string;
  size: number;
  mimeType: string;
  url: string;
}

export interface Message {
  id: string;
  conversationId: string;
  fromEmail: string;
  fromName: string;
  toEmail: string;
  toName: string;
  subject: string;
  body: string;
  bodyHtml?: string;
  isRead?: boolean;
  isStarred?: boolean;
  createdAt: string;
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  subject: string;
  fromEmail: string;
  fromName: string;
  toEmail: string;
  toName: string;
  lastMessageAt?: string;
  messageCount: number;
  status?: 'open' | 'closed' | 'pending';
  priority?: 'low' | 'medium' | 'high' | 'urgent'; 
  assignedTo?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

