// src/pages/inbox/InboxPage.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
// import { LoadingSpinner } from '../../components/shared/LoadingSpinner';    
import { ErrorToast } from '../../components/shared/ErrorToast';
import { 
  Mail, 
  Filter, 
  Search, 
  Star, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ChevronDown,
  Inbox,
  Send,
  Archive,
  Trash2
} from 'lucide-react';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

export interface Email {
  id: string;
  subject: string;
  sender: {
    name: string;
    email: string;
  };
  preview: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  priority: 'high' | 'normal' | 'low';
  tags: string[];
  assignedTo?: string;
  status: 'unread' | 'in-progress' | 'resolved';
}

const MOCK_EMAILS: Email[] = [
  {
    id: 'EM-247',
    subject: 'Client feedback on campaign assets',
    sender: { name: 'Alex Johnson', email: 'alex@clientcorp.com' },
    preview: 'Thanks for sending the campaign assets. We have some feedback on the color scheme...',
    timestamp: 'Today, 9:45 AM',
    isRead: false,
    isStarred: true,
    priority: 'high',
    tags: ['Client', 'Campaign', 'Feedback'],
    assignedTo: 'You',
    status: 'unread'
  },
  {
    id: 'EM-245',
    subject: 'Campaign assets approval needed',
    sender: { name: 'Sarah Miller', email: 'sarah@design.com' },
    preview: 'The campaign assets are ready for your review. Please approve by EOD...',
    timestamp: 'Today, 8:30 AM',
    isRead: true,
    isStarred: false,
    priority: 'normal',
    tags: ['Internal', 'Design'],
    assignedTo: 'Design Team',
    status: 'in-progress'
  },
  {
    id: 'EM-301',
    subject: 'URGENT: Social media post revision',
    sender: { name: 'Marketing Team', email: 'marketing@company.com' },
    preview: 'We need immediate revisions to the social media posts for the upcoming launch...',
    timestamp: 'Yesterday, 3:15 PM',
    isRead: false,
    isStarred: false,
    priority: 'high',
    tags: ['Urgent', 'Social Media'],
    assignedTo: 'You',
    status: 'unread'
  },
  {
    id: 'EM-298',
    subject: 'Newsletter inquiry',
    sender: { name: 'David Wilson', email: 'david@example.com' },
    preview: 'I would like to subscribe to your newsletter and learn more about your services...',
    timestamp: 'Dec 12, 2024',
    isRead: true,
    isStarred: false,
    priority: 'low',
    tags: ['Newsletter', 'Inquiry'],
    status: 'resolved'
  },
  {
    id: 'EM-295',
    subject: 'Follow-up: Meeting notes',
    sender: { name: 'Internal Comms', email: 'comms@company.com' },
    preview: 'Following up on our meeting yesterday. Here are the notes and action items...',
    timestamp: 'Dec 10, 2024',
    isRead: true,
    isStarred: true,
    priority: 'normal',
    tags: ['Internal', 'Meeting'],
    status: 'resolved'
  }
];

export const InboxPage: React.FC = () => {
  const { getCurrentHierarchy } = useAuth();
  const hierarchy = getCurrentHierarchy();
  
  const [emails, setEmails] = useState<Email[]>(MOCK_EMAILS);
  const [filteredEmails, setFilteredEmails] = useState<Email[]>(MOCK_EMAILS);
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const workspaceName = hierarchy.workspace?.name || 'Workspace';
  const departmentName = hierarchy.department?.name;
  const teamName = hierarchy.team?.name;

  const navigate = useNavigate();
  
  useEffect(() => {
    fetchEmails();
  }, []);
  
  useEffect(() => {
    filterEmails();
  }, [searchQuery, activeFilter, emails]);
  
  const fetchEmails = async () => {
    setLoading(true);
    try {
      // TODO: Replace with API call
      setTimeout(() => {
        setEmails(MOCK_EMAILS);
        setFilteredEmails(MOCK_EMAILS);
        setLoading(false);
      }, 800);
    } catch (err) {
      setError('Failed to load emails');
      setLoading(false);
    }
  };
  
  const filterEmails = () => {
    let filtered = [...emails];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(email => 
        email.subject.toLowerCase().includes(query) ||
        email.sender.name.toLowerCase().includes(query) ||
        email.sender.email.toLowerCase().includes(query) ||
        email.preview.toLowerCase().includes(query) ||
        email.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    // Apply status filter
    switch (activeFilter) {
      case 'unread':
        filtered = filtered.filter(email => !email.isRead);
        break;
      case 'starred':
        filtered = filtered.filter(email => email.isStarred);
        break;
      case 'high':
        filtered = filtered.filter(email => email.priority === 'high');
        break;
      case 'assigned':
        filtered = filtered.filter(email => email.assignedTo === 'You');
        break;
      case 'resolved':
        filtered = filtered.filter(email => email.status === 'resolved');
        break;
      default:
        break;
    }
    
    setFilteredEmails(filtered);
  };
  
  const toggleEmailSelection = (emailId: string) => {
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId);
    } else {
      newSelected.add(emailId);
    }
    setSelectedEmails(newSelected);
  };
  
  const toggleSelectAll = () => {
    if (selectedEmails.size === filteredEmails.length) {
      setSelectedEmails(new Set());
    } else {
      const allIds = new Set(filteredEmails.map(email => email.id));
      setSelectedEmails(allIds);
    }
  };
  
  const markAsRead = (emailId: string) => {
    setEmails(prev => prev.map(email => 
      email.id === emailId ? { ...email, isRead: true } : email
    ));
  };
  
  const toggleStar = (emailId: string) => {
    setEmails(prev => prev.map(email => 
      email.id === emailId ? { ...email, isStarred: !email.isStarred } : email
    ));
  };
  
  const handleEmailClick = (emailId: string) => {
  navigate(`/inbox/${emailId}`);
};
  const updateStatus = (emailId: string, status: Email['status']) => {
    setEmails(prev => prev.map(email => 
      email.id === emailId ? { ...email, status } : email
    ));
  };
  
  const getPriorityIcon = (priority: Email['priority']) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'normal':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };
  
  const getStatusBadge = (status: Email['status']) => {
    const styles = {
      unread: 'bg-red-100 text-red-800',
      'in-progress': 'bg-yellow-100 text-yellow-800',
      resolved: 'bg-green-100 text-green-800'
    };
    
    const labels = {
      unread: 'Unread',
      'in-progress': 'In Progress',
      resolved: 'Resolved'
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Unified Inbox
          </h1>
          <p className="text-gray-600">
            {workspaceName}
            {departmentName && ` • ${departmentName}`}
            {teamName && ` • ${teamName}`}
          </p>
        </div>
        
        <div className="flex space-x-3">
          <Button leftIcon={<Send className="w-4 h-4" />}>
            Compose
          </Button>
          <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
            Filter
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg mr-4">
              <Inbox className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold">{emails.length}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg mr-4">
              <Mail className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Unread</p>
              <p className="text-2xl font-bold">
                {emails.filter(e => !e.isRead).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg mr-4">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Starred</p>
              <p className="text-2xl font-bold">
                {emails.filter(e => e.isStarred).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg mr-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-2xl font-bold">
                {emails.filter(e => e.status === 'resolved').length}
              </p>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <Input
              placeholder="Search emails..."
              leftIcon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-64"
            />
            
            <div className="flex space-x-2">
              {['all', 'unread', 'starred', 'high', 'assigned', 'resolved'].map(filter => (
                <Button
                  key={filter}
                  size="sm"
                  variant={activeFilter === filter ? 'primary' : 'ghost'}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSelectAll}
            >
              {selectedEmails.size === filteredEmails.length ? 'Deselect All' : 'Select All'}
            </Button>
            
            {selectedEmails.size > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Archive className="w-4 h-4" />}
                >
                  Archive
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
      
      {/* Email List */}
      <Card className="overflow-hidden">
        {filteredEmails.length === 0 ? (
          <div className="text-center py-12">
            <Mail className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No emails found
            </h3>
            <p className="text-gray-500">
              {searchQuery ? 'Try a different search term' : 'Your inbox is empty'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredEmails.map(email => (
              <div
                key={email.id}
                onClick={() => handleEmailClick(email.id)}
                className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                  !email.isRead ? 'bg-blue-50' : ''
                }`}
                onClick={() => markAsRead(email.id)}
              >
                <div className="flex items-start">
                  {/* Checkbox */}
                  <div className="mr-3 mt-1">
                    <input
                      type="checkbox"
                      checked={selectedEmails.has(email.id)}
                      onChange={() => toggleEmailSelection(email.id)}
                      className="h-4 w-4 text-blue-600 rounded"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  
                  {/* Star */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(email.id);
                    }}
                    className="mr-3 mt-1"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        email.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  </button>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-gray-900 truncate">
                          {email.sender.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          &lt;{email.sender.email}&gt;
                        </span>
                        {getPriorityIcon(email.priority)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {email.timestamp}
                      </div>
                    </div>
                    
                    <h4 className={`font-medium mb-1 ${!email.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {email.subject}
                    </h4>
                    
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                      {email.preview}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {email.tags.map(tag => (
                          <span
                            key={tag}
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                        {email.assignedTo && (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                            Assigned: {email.assignedTo}
                          </span>
                        )}
                        {getStatusBadge(email.status)}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateStatus(email.id, 'in-progress');
                          }}
                        >
                          Start
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateStatus(email.id, 'resolved');
                          }}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      
      {error && (
        <ErrorToast
          message={error}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
};