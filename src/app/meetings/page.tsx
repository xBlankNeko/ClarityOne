'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Toast from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';
import { useProfile } from '@/hooks/useProfile';
import Link from 'next/link';

interface Meeting {
  id: string;
  title: string;
  time: string;
  date: Date;
  status: 'late' | 'upcoming' | 'completed';
  participants: Array<{
    name: string;
    role: string;
    avatar?: string;
  }>;
  summary?: string;
  attachments: Array<{
    id: string;
    name: string;
    type: string;
    size: string;
  }>;
  location?: string;
}

export default function Meetings() {
  const { toasts, removeToast, showSuccess, showInfo } = useToast();
  const { currentProfile } = useProfile();
  const [expandedSummaries, setExpandedSummaries] = useState<Set<string>>(new Set());
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showAttachModal, setShowAttachModal] = useState<string | null>(null);

  // Sample meeting data
  const meetings: Meeting[] = [
    {
      id: '1',
      title: 'Portfolio Review',
      time: '9:00 AM',
      date: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago (late)
      status: 'late',
      participants: [
        { name: 'Sarah Johnson', role: 'Wealth Manager', avatar: '👩‍💼' },
        { name: 'You', role: 'Client', avatar: '👤' }
      ],
      summary: 'Review Q4 portfolio performance and discuss rebalancing strategies. Key points: increased ESG allocation, reduced tech exposure, and explore international markets for better diversification.',
      attachments: [
        { id: '1', name: 'Q4 Performance Report.pdf', type: 'pdf', size: '2.1 MB' },
        { id: '2', name: 'Rebalancing Proposal.xlsx', type: 'xlsx', size: '890 KB' }
      ],
      location: 'Conference Room A'
    },
    {
      id: '2',
      title: 'Investment Strategy Session',
      time: '2:00 PM',
      date: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      status: 'upcoming',
      participants: [
        { name: 'Michael Chen', role: 'Senior Advisor', avatar: '👨‍💼' },
        { name: 'Emily Davis', role: 'Research Analyst', avatar: '👩‍🔬' },
        { name: 'You', role: 'Client', avatar: '👤' }
      ],
      summary: 'Deep dive into 2024 investment opportunities including emerging markets, renewable energy sector, and cryptocurrency allocation strategies.',
      attachments: [
        { id: '3', name: '2024 Market Outlook.pptx', type: 'pptx', size: '5.2 MB' }
      ],
      location: 'Virtual Meeting'
    },
    {
      id: '3',
      title: 'Quarterly Check-in',
      time: '10:30 AM',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      status: 'completed',
      participants: [
        { name: 'David Wilson', role: 'Financial Planner', avatar: '👨‍💻' },
        { name: 'You', role: 'Client', avatar: '👤' }
      ],
      summary: 'Reviewed financial goals progress, discussed tax optimization strategies, and updated estate planning documents. Action items: review insurance coverage and update beneficiaries.',
      attachments: [
        { id: '4', name: 'Goal Progress Report.pdf', type: 'pdf', size: '1.8 MB' },
        { id: '5', name: 'Tax Strategy Update.docx', type: 'docx', size: '456 KB' }
      ],
      location: 'Downtown Office'
    }
  ];

  const getStatusColor = (status: Meeting['status']) => {
    switch (status) {
      case 'late':
        return 'border-red-500 bg-red-50 text-red-700';
      case 'upcoming':
        return 'border-blue-500 bg-blue-50 text-blue-700';
      case 'completed':
        return 'border-green-500 bg-green-50 text-green-700';
      default:
        return 'border-gray-500 bg-gray-50 text-gray-700';
    }
  };

  const getStatusIcon = (status: Meeting['status']) => {
    switch (status) {
      case 'late':
        return '🔴';
      case 'upcoming':
        return '🔵';
      case 'completed':
        return '✅';
      default:
        return '⚪';
    }
  };

  const toggleSummary = (meetingId: string) => {
    const newExpanded = new Set(expandedSummaries);
    if (newExpanded.has(meetingId)) {
      newExpanded.delete(meetingId);
    } else {
      newExpanded.add(meetingId);
    }
    setExpandedSummaries(newExpanded);
  };

  const handleCalendarSync = (provider: 'google' | 'outlook') => {
    showInfo(`Calendar sync with ${provider.charAt(0).toUpperCase() + provider.slice(1)} initiated`);
    setShowCalendarModal(false);
  };

  const handleAttachDocument = (meetingId: string) => {
    showSuccess('Document attached to meeting successfully');
    setShowAttachModal(null);
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'upcoming' || m.status === 'late');
  const completedMeetings = meetings.filter(m => m.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header - responsive typography */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Meetings</h1>
          <p className="text-sm lg:text-base text-gray-600">Manage your appointments and meeting schedules</p>
        </div>

        {/* Current Profile Info - responsive layout */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 rounded-full p-2 flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-blue-900 text-sm lg:text-base">Active Profile: {currentProfile.name}</h3>
                <p className="text-xs lg:text-sm text-blue-700 break-words">
                  {currentProfile.money} • {currentProfile.risk} Risk • {currentProfile.investmentGoal}
                </p>
              </div>
            </div>
            <Link 
              href="/clientprofiles"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap"
            >
              Switch Profile →
            </Link>
          </div>
        </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 mb-6 lg:mb-8">
        {/* Upcoming Meetings */}
        <div className="lg:col-span-2 bg-white p-4 lg:p-6 rounded-xl shadow-md border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <h2 className="text-lg lg:text-xl font-semibold">Upcoming Meetings</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:gap-3">
              <button 
                onClick={() => showInfo('Request Meeting functionality coming soon')}
                className="px-3 lg:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 text-sm lg:text-base"
              >
                📝 <span className="hidden sm:inline">Request Meeting</span><span className="sm:hidden">Request</span>
              </button>
              <button 
                onClick={() => setShowCalendarModal(true)}
                className="px-3 lg:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm lg:text-base"
              >
                📅 <span className="hidden sm:inline">Open Calendar</span><span className="sm:hidden">Calendar</span>
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            {upcomingMeetings.map((meeting) => (
              <div 
                key={meeting.id}
                className={`p-4 border-l-4 rounded-lg ${getStatusColor(meeting.status)} cursor-pointer hover:shadow-md transition-shadow`}
                onClick={() => setSelectedMeeting(meeting)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{getStatusIcon(meeting.status)}</span>
                      <h3 className="font-semibold text-lg">{meeting.title}</h3>
                      <span className="text-sm bg-white px-2 py-1 rounded-full border">
                        {meeting.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm font-medium">⏰ {meeting.time}</p>
                        <p className="text-sm">📍 {meeting.location}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">👥 Participants:</p>
                        <div className="flex items-center gap-2 mt-1">
                          {meeting.participants.map((participant, idx) => (
                            <div key={idx} className="flex items-center gap-1">
                              <span className="text-lg">{participant.avatar}</span>
                              <span className="text-sm">{participant.name}</span>
                              {idx < meeting.participants.length - 1 && <span className="text-gray-400">•</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {meeting.summary && (
                      <div className="mt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSummary(meeting.id);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                        >
                          {expandedSummaries.has(meeting.id) ? '▼' : '▶'} 
                          {expandedSummaries.has(meeting.id) ? 'Hide' : 'Show'} Summary
                        </button>
                        
                        {expandedSummaries.has(meeting.id) && (
                          <div className="mt-2 p-3 bg-white rounded-lg border text-sm">
                            {meeting.summary}
                          </div>
                        )}
                      </div>
                    )}

                    {meeting.attachments.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium mb-2">📎 Attachments ({meeting.attachments.length})</p>
                        <div className="flex flex-wrap gap-2">
                          {meeting.attachments.map((attachment) => (
                            <span key={attachment.id} className="text-xs bg-white px-2 py-1 rounded border">
                              {attachment.name} ({attachment.size})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAttachModal(meeting.id);
                    }}
                    className="ml-4 px-3 py-1 bg-white border border-gray-100 rounded-lg hover:bg-gray-50 text-sm"
                  >
                    📎 Attach
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Meeting Tools */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Meeting Tools</h2>
          <div className="space-y-3">
            <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
              <span className="text-xl">📅</span>
              <span>Schedule New Meeting</span>
            </button>
            <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
              <span className="text-xl">🎥</span>
              <span>Join Meeting</span>
            </button>
            <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
              <span className="text-xl">📜</span>
              <span>Meeting History</span>
            </button>
            <button 
              onClick={() => setShowCalendarModal(true)}
              className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
            >
              <span className="text-xl">🔗</span>
              <span>Sync Calendar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Completed Meetings */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-xl font-semibold mb-4">Recent Completed Meetings</h2>
        <div className="space-y-3">
          {completedMeetings.map((meeting) => (
            <div 
              key={meeting.id}
              className={`p-4 border-l-4 rounded-lg ${getStatusColor(meeting.status)} cursor-pointer hover:shadow-md transition-shadow`}
              onClick={() => setSelectedMeeting(meeting)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{getStatusIcon(meeting.status)}</span>
                  <div>
                    <h3 className="font-medium">{meeting.title}</h3>
                    <p className="text-sm text-gray-600">{meeting.time} • {meeting.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-white px-2 py-1 rounded-full border">
                    {meeting.attachments.length} files
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSummary(meeting.id);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {expandedSummaries.has(meeting.id) ? 'Hide' : 'View'} Notes
                  </button>
                </div>
              </div>
              
              {expandedSummaries.has(meeting.id) && meeting.summary && (
                <div className="mt-3 p-3 bg-white rounded-lg border text-sm">
                  {meeting.summary}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Meeting Details Modal */}
      <Modal
        isOpen={!!selectedMeeting}
        onClose={() => setSelectedMeeting(null)}
        title={selectedMeeting?.title}
        size="lg"
      >
        {selectedMeeting && (
          <div className="space-y-6">
            {/* Meeting Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-700">Date & Time</p>
                <p className="text-lg">{selectedMeeting.time}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Location</p>
                <p>{selectedMeeting.location}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Status</p>
                <div className="flex items-center gap-2">
                  <span>{getStatusIcon(selectedMeeting.status)}</span>
                  <span className="capitalize">{selectedMeeting.status}</span>
                </div>
              </div>
            </div>

            {/* Participants */}
            <div>
              <h4 className="font-semibold mb-3">Participants</h4>
              <div className="space-y-2">
                {selectedMeeting.participants.map((participant, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-lg">
                      {participant.avatar}
                    </div>
                    <div>
                      <p className="font-medium">{participant.name}</p>
                      <p className="text-sm text-gray-600">{participant.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            {selectedMeeting.summary && (
              <div>
                <h4 className="font-semibold mb-3">Meeting Summary</h4>
                <div className="p-4 bg-gray-50 rounded-lg text-sm">
                  {selectedMeeting.summary}
                </div>
              </div>
            )}

            {/* Attachments */}
            {selectedMeeting.attachments.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Attachments</h4>
                <div className="space-y-2">
                  {selectedMeeting.attachments.map((attachment) => (
                    <div key={attachment.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📄</span>
                        <div>
                          <p className="font-medium">{attachment.name}</p>
                          <p className="text-sm text-gray-600">{attachment.size}</p>
                        </div>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 text-sm">
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setSelectedMeeting(null)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Join Meeting
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Calendar Sync Modal */}
      <Modal
        isOpen={showCalendarModal}
        onClose={() => setShowCalendarModal(false)}
        title="Sync Calendar"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600 mb-4">
            Connect your calendar to automatically sync meetings and receive notifications.
          </p>
          
          <div className="space-y-3">
            <button
              onClick={() => handleCalendarSync('google')}
              className="w-full p-4 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center text-white font-bold">
                G
              </div>
              <div className="text-left">
                <p className="font-medium">Google Calendar</p>
                <p className="text-sm text-gray-600">Sync with your Google account</p>
              </div>
            </button>
            
            <button
              onClick={() => handleCalendarSync('outlook')}
              className="w-full p-4 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
                O
              </div>
              <div className="text-left">
                <p className="font-medium">Outlook Calendar</p>
                <p className="text-sm text-gray-600">Sync with your Microsoft account</p>
              </div>
            </button>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button 
              onClick={() => setShowCalendarModal(false)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Attach Document Modal */}
      <Modal
        isOpen={!!showAttachModal}
        onClose={() => setShowAttachModal(null)}
        title="Attach Document to Meeting"
        size="md"
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              type="file"
              multiple
              className="hidden"
              id="meeting-file-upload"
              onChange={() => handleAttachDocument(showAttachModal!)}
            />
            <label htmlFor="meeting-file-upload" className="cursor-pointer">
              <div className="text-gray-500">
                <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg font-medium">Click to attach files</p>
                <p className="text-sm">or drag and drop</p>
              </div>
            </label>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button 
              onClick={() => setShowAttachModal(null)}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast notifications */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={() => removeToast(toast.id)}
        />
      ))}
      </div>
    </div>
  );
}