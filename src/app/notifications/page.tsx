'use client';

import { useState } from 'react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'achievement' | 'event' | 'portfolio' | 'social' | 'system';
  priority: 'low' | 'medium' | 'high';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
  icon?: string;
}

const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'New Badge Earned!',
    message: 'Congratulations! You\'ve earned the "Knowledge Seeker" badge for completing the onboarding quiz.',
    type: 'achievement',
    priority: 'high',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false,
    actionUrl: '/achievements',
    actionText: 'View Badge',
    icon: '🏆'
  },
  {
    id: '2',
    title: 'Event Reminder',
    message: 'Investment Strategies Workshop starts in 2 hours. Don\'t forget to bring your notepad!',
    type: 'event',
    priority: 'high',
    timestamp: new Date(Date.now() - 10 * 60 * 1000),
    read: false,
    actionUrl: '/events',
    actionText: 'View Event',
    icon: '📅'
  },
  {
    id: '3',
    title: 'Portfolio Alert',
    message: 'Your portfolio has gained 2.5% today! Your diversification strategy is paying off.',
    type: 'portfolio',
    priority: 'medium',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/dashboard',
    actionText: 'View Portfolio',
    icon: '📈'
  },
  {
    id: '4',
    title: 'Social Update',
    message: 'Sarah Chen liked your comment on the ESG investing discussion.',
    type: 'social',
    priority: 'low',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: true,
    icon: '👍'
  },
  {
    id: '5',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur tonight from 11 PM to 2 AM. Some features may be temporarily unavailable.',
    type: 'system',
    priority: 'medium',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    read: false,
    icon: '⚙️'
  },
  {
    id: '6',
    title: 'Level Up!',
    message: 'Amazing! You\'ve reached Level 2. New features and content are now available.',
    type: 'achievement',
    priority: 'high',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/achievements',
    actionText: 'Explore Features',
    icon: '⭐'
  }
];

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(SAMPLE_NOTIFICATIONS);
  const [filter, setFilter] = useState<'all' | 'unread' | Notification['type']>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'priority'>('timestamp');

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const getFilteredNotifications = () => {
    let filtered = notifications;
    
    if (filter === 'unread') {
      filtered = filtered.filter(n => !n.read);
    } else if (filter !== 'all') {
      filtered = filtered.filter(n => n.type === filter);
    }

    return filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.timestamp.getTime() - a.timestamp.getTime();
    });
  };

  const getTypeIcon = (type: Notification['type']): string => {
    switch (type) {
      case 'achievement': return '🏆';
      case 'event': return '📅';
      case 'portfolio': return '📊';
      case 'social': return '👥';
      case 'system': return '⚙️';
      default: return '🔔';
    }
  };

  const getTypeColor = (type: Notification['type']): string => {
    switch (type) {
      case 'achievement': return 'bg-yellow-100 text-yellow-800';
      case 'event': return 'bg-blue-100 text-blue-800';
      case 'portfolio': return 'bg-green-100 text-green-800';
      case 'social': return 'bg-purple-100 text-purple-800';
      case 'system': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: Notification['priority']): string => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const formatTimestamp = (timestamp: Date): string => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return timestamp.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = getFilteredNotifications();

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-3 px-3 py-1 bg-red-500 text-white rounded-full text-sm">
                    {unreadCount}
                  </span>
                )}
              </h1>
              <p className="text-sm lg:text-base text-gray-600">Stay updated with your investment journey</p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Mark All Read
              </button>
            )}
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Filter:</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as typeof filter)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                >
                  <option value="all">All ({notifications.length})</option>
                  <option value="unread">Unread ({unreadCount})</option>
                  <option value="achievement">Achievements</option>
                  <option value="event">Events</option>
                  <option value="portfolio">Portfolio</option>
                  <option value="social">Social</option>
                  <option value="system">System</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Sort:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                >
                  <option value="timestamp">Latest First</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Showing {filteredNotifications.length} notifications
            </div>
          </div>
        </div>

        {/* Notification Settings Quick Access */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white mb-6">
          <h3 className="text-lg font-semibold mb-4">Notification Preferences</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-xl">🔔</span>
                <span className="font-medium">Push Notifications</span>
              </div>
              <p className="text-sm text-blue-100">Get instant updates on your phone</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-xl">📧</span>
                <span className="font-medium">Email Digest</span>
              </div>
              <p className="text-sm text-blue-100">Weekly summary of important updates</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-xl">🎯</span>
                <span className="font-medium">Smart Alerts</span>
              </div>
              <p className="text-sm text-blue-100">AI-powered relevant notifications</p>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <div className="text-4xl mb-4">📭</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
              <p className="text-gray-600">
                {filter === 'unread' 
                  ? "You're all caught up! No unread notifications."
                  : "No notifications match your current filter."}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-white rounded-xl shadow-lg border-l-4 ${getPriorityColor(notification.priority)} ${
                  !notification.read ? 'border-r-4 border-r-blue-500' : ''
                } hover:shadow-xl transition-shadow`}
              >
                <div className="p-4">
                  <div className="flex items-start space-x-4">
                    {/* Icon */}
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeColor(notification.type)}`}>
                        {notification.icon || getTypeIcon(notification.type)}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className={`font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                            {notification.title}
                          </h4>
                          <p className={`text-sm mt-1 ${!notification.read ? 'text-gray-700' : 'text-gray-500'}`}>
                            {notification.message}
                          </p>
                          
                          {/* Meta information */}
                          <div className="flex items-center space-x-4 mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(notification.type)}`}>
                              {notification.type}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(notification.timestamp)}
                            </span>
                            <span className={`text-xs font-medium ${
                              notification.priority === 'high' ? 'text-red-600' :
                              notification.priority === 'medium' ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {notification.priority.toUpperCase()}
                            </span>
                          </div>

                          {/* Action button */}
                          {notification.actionText && notification.actionUrl && (
                            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-2">
                              {notification.actionText} →
                            </button>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="p-1 text-blue-600 hover:text-blue-800"
                              title="Mark as read"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          )}
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Delete notification"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}