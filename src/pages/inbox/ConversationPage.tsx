// src/pages/inbox/ConversationPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { inboxService } from '../../services/inbox.service';
import { LoadingSpinner } from '../../components/shared/LoadingSpinner';
import { ErrorToast } from '../../components/shared/ErrorToast';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  ArrowLeft, 
  Mail, 
  User, 
  Clock, 
  Star, 
  CheckCircle, 
  AlertCircle,
  Paperclip,
  Send,
  MoreVertical,
  Archive,
  Tag,
  Users,
  Reply,
  Forward,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';

export interface Message {
  id: string;
  conversationId: string;
  fromEmail: string;
  fromName: string;
  toEmail: string;
  toName: string;
  subject: string;
  body: string;
  bodyHtml: string;
  isRead: boolean;
  isStarred: boolean;
  createdAt: string;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  filename: string;
  size: number;
  mimeType: string;
  url: string;
}

export interface Conversation {
  id: string;
  subject: string;
  fromEmail: string;
  fromName: string;
  toEmail: string;
  toName: string;
  lastMessageAt: string;
  messageCount: number;
  status: 'open' | 'closed' | 'pending';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export const ConversationPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const { getCurrentHierarchy } = useAuth();
  
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sending, setSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [showReplyForm, setShowReplyForm] = useState<boolean>(false);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hierarchy = getCurrentHierarchy();
  const workspaceId = hierarchy.workspace?.id;
  
  useEffect(() => {
    if (conversationId && workspaceId) {
      fetchConversation();
      fetchMessages();
    }
  }, [conversationId, workspaceId]);
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const fetchConversation = async () => {
    if (!conversationId || !workspaceId) return;
    
    setLoading(true);
    try {
      const response = await inboxService.getConversationById(conversationId, workspaceId);
      if (response.success) {
        setConversation(response.data);
        
        // Mark conversation as read
        await inboxService.markAsRead(conversationId, workspaceId);
      } else {
        setError(response.message || 'Failed to load conversation');
      }
    } catch (err) {
      setError('Failed to load conversation details');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchMessages = async () => {
    if (!conversationId || !workspaceId) return;
    
    try {
      const response = await inboxService.getMessages(conversationId, workspaceId, 1, 100);
      if (response.success) {
        setMessages(response.data);
      }
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };
  
  const handleSendReply = async () => {
    if (!conversationId || !workspaceId || !replyText.trim()) return;
    
    setSending(true);
    try {
      const response = await inboxService.sendReply(conversationId, workspaceId, replyText);
      if (response.success) {
        setReplyText('');
        setShowReplyForm(false);
        fetchMessages(); // Refresh messages
      } else {
        setError(response.message || 'Failed to send reply');
      }
    } catch (err) {
      setError('Failed to send reply');
    } finally {
      setSending(false);
    }
  };
  
  const handleUpdateStatus = async (status: Conversation['status']) => {
    if (!conversationId || !workspaceId || !conversation) return;
    
    try {
      const response = await inboxService.updateConversationStatus(conversationId, workspaceId, status);
      if (response.success) {
        setConversation({ ...conversation, status });
      }
    } catch (err) {
      setError('Failed to update status');
    }
  };
  
  const handleAssignToMe = async () => {
    if (!conversationId || !workspaceId) return;
    
    try {
      // TODO: Get current user ID
      const userId = 'current-user-id';
      const response = await inboxService.assignConversation(conversationId, workspaceId, userId);
      if (response.success && response.data) {
        setConversation(response.data);
      }
    } catch (err) {
      setError('Failed to assign conversation');
    }
  };
  
  const handleStarToggle = async () => {
    if (!conversationId || !workspaceId || !conversation) return;
    
    try {
      const response = await inboxService.starConversation(conversationId, workspaceId, !conversation.status);
      if (response.success) {
        // Update local state
        const updatedMessages = messages.map(msg => 
          msg.id === activeMessageId ? { ...msg, isStarred: !msg.isStarred } : msg
        );
        setMessages(updatedMessages);
      }
    } catch (err) {
      setError('Failed to update star status');
    }
  };
  
  const handleBackClick = () => {
    navigate('/inbox');
  };
  
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy h:mm a');
    } catch (err) {
      return dateString;
    }
  };
  
  const getPriorityColor = (priority: Conversation['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusColor = (status: Conversation['status']) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  if (loading) {
    return <LoadingSpinner fullScreen />;
  }
  
  if (!conversation) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="p-8">
          <div className="text-center">
            <Mail className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Conversation Not Found
            </h2>
            <p className="text-gray-600 mb-4">
              The conversation you're looking for doesn't exist or you don't have access.
            </p>
            <Button onClick={handleBackClick} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Inbox
            </Button>
          </div>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackClick}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            className="mr-4"
          >
            Back
          </Button>
          
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {conversation.subject}
            </h1>
            <div className="flex items-center text-sm text-gray-600">
              <span>From: {conversation.fromName} &lt;{conversation.fromEmail}&gt;</span>
              <span className="mx-2">•</span>
              <span>To: {conversation.toName}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(conversation.priority)}`}>
              {conversation.priority.toUpperCase()}
            </span>
            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(conversation.status)}`}>
              {conversation.status.toUpperCase()}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReplyForm(!showReplyForm)}
              leftIcon={<Reply className="w-4 h-4" />}
            >
              Reply
            </Button>
            
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveMessageId(activeMessageId ? null : 'menu')}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
              
              {activeMessageId === 'menu' && (
                <>
                  <div 
                    className="fixed inset-0 z-10"
                    onClick={() => setActiveMessageId(null)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                    <button
                      onClick={() => handleUpdateStatus('closed')}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Closed
                    </button>
                    <button
                      onClick={handleAssignToMe}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="w-4 h-4 mr-2" />
                      Assign to Me
                    </button>
                    <button
                      onClick={() => handleUpdateStatus('pending')}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Mark as Pending
                    </button>
                    <div className="border-t border-gray-200 my-1"></div>
                    <button
                      onClick={handleStarToggle}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Star Conversation
                    </button>
                    <button
                      onClick={() => {}}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <Archive className="w-4 h-4 mr-2" />
                      Archive
                    </button>
                    <div className="border-t border-gray-200 my-1"></div>
                    <button
                      onClick={() => {}}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Conversation Info Bar */}
      <div className="bg-gray-50 px-6 py-3 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Tag className="w-4 h-4 text-gray-400 mr-2" />
              <div className="flex items-center space-x-1">
                {conversation.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                    {tag}
                  </span>
                ))}
                <button className="text-gray-400 hover:text-gray-600">
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {conversation.assignedTo && (
              <div className="flex items-center">
                <Users className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-sm text-gray-600">Assigned to: {conversation.assignedTo}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="w-4 h-4 mr-1" />
            Started: {formatDate(conversation.createdAt)}
          </div>
        </div>
      </div>
      
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-4xl mx-auto py-6 px-4">
          {messages.length === 0 ? (
            <Card className="text-center py-12">
              <Mail className="w-12 h-12 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No messages yet
              </h3>
              <p className="text-gray-600">
                This conversation doesn't have any messages yet.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <Card key={message.id} className="overflow-hidden">
                  <div className="border-l-4 border-blue-500">
                    {/* Message Header */}
                    <div className="px-6 py-4 bg-gray-50 border-b">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center">
                              <h4 className="font-semibold text-gray-900">
                                {message.fromName}
                              </h4>
                              {message.isStarred && (
                                <Star className="w-4 h-4 ml-2 fill-yellow-400 text-yellow-400" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              &lt;{message.fromEmail}&gt;
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">
                            {formatDate(message.createdAt)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setActiveMessageId(
                                activeMessageId === message.id ? null : message.id
                              )}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Message Actions Dropdown */}
                      {activeMessageId === message.id && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Reply className="w-4 h-4" />}
                              onClick={() => {
                                setShowReplyForm(true);
                                setActiveMessageId(null);
                              }}
                            >
                              Reply
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Forward className="w-4 h-4" />}
                            >
                              Forward
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleStarToggle}
                              leftIcon={
                                <Star className={`w-4 h-4 ${
                                  message.isStarred ? 'fill-yellow-400 text-yellow-400' : ''
                                }`} />
                              }
                            >
                              {message.isStarred ? 'Unstar' : 'Star'}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Message Body */}
                    <div className="px-6 py-4">
                      <div className="prose prose-sm max-w-none">
                        <div 
                          dangerouslySetInnerHTML={{ 
                            __html: message.bodyHtml || `<p>${message.body}</p>` 
                          }}
                        />
                      </div>
                      
                      {/* Attachments */}
                      {message.attachments && message.attachments.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                          <h5 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                            <Paperclip className="w-4 h-4 mr-2" />
                            Attachments ({message.attachments.length})
                          </h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {message.attachments.map((attachment) => (
                              <div
                                key={attachment.id}
                                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                              >
                                <Paperclip className="w-5 h-5 text-gray-400 mr-3" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {attachment.filename}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {(attachment.size / 1024).toFixed(1)} KB
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.open(attachment.url, '_blank')}
                                >
                                  Download
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>
      
      {/* Reply Form */}
      {showReplyForm && (
        <div className="border-t bg-white p-4">
          <div className="max-w-4xl mx-auto">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-900">Send Reply</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReplyForm(false)}
                >
                  Cancel
                </Button>
              </div>
              <Input
                as="textarea"
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your reply here..."
                className="w-full"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Paperclip className="w-4 h-4" />}
                >
                  Attach File
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<AlertCircle className="w-4 h-4" />}
                  onClick={() => handleUpdateStatus('closed')}
                >
                  Close & Send
                </Button>
              </div>
              
              <Button
                onClick={handleSendReply}
                leftIcon={<Send className="w-4 h-4" />}
                isLoading={sending}
                disabled={!replyText.trim() || sending}
              >
                Send Reply
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Quick Actions Footer */}
      {!showReplyForm && (
        <div className="border-t bg-white p-3">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Quick actions:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReplyForm(true)}
                  leftIcon={<Reply className="w-4 h-4" />}
                >
                  Reply
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus('closed')}
                  leftIcon={<CheckCircle className="w-4 h-4" />}
                >
                  Mark as Closed
                </Button>
                {conversation.status === 'closed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateStatus('open')}
                    leftIcon={<Eye className="w-4 h-4" />}
                  >
                    Re-open
                  </Button>
                )}
              </div>
              
              <div className="text-sm text-gray-500">
                {messages.length} message{messages.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {error && (
        <ErrorToast 
          message={error}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
};

export default ConversationPage;