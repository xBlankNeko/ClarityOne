'use client';

import { useState } from 'react';

interface Feedback {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  title: string;
  comment: string;
  category: 'general' | 'ui-ux' | 'features' | 'performance' | 'content';
  timestamp: Date;
  helpful: number;
  verified: boolean;
  response?: {
    text: string;
    author: string;
    timestamp: Date;
  };
}

const SAMPLE_FEEDBACK: Feedback[] = [
  {
    id: '1',
    userName: 'Sarah Chen',
    userAvatar: '👩‍💼',
    rating: 5,
    title: 'Amazing portfolio insights!',
    comment: 'The AI-powered suggestions have helped me diversify my portfolio effectively. The interface is clean and intuitive.',
    category: 'features',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    helpful: 23,
    verified: true,
    response: {
      text: 'Thank you for the feedback! We\'re constantly improving our AI algorithms to provide better insights.',
      author: 'ClarityOne Team',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
    }
  },
  {
    id: '2',
    userName: 'Michael Rodriguez',
    userAvatar: '👨‍💻',
    rating: 4,
    title: 'Great app, minor UI issues',
    comment: 'Love the functionality, but the mobile navigation could be improved. Sometimes hard to access certain features on smaller screens.',
    category: 'ui-ux',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    helpful: 15,
    verified: true
  },
  {
    id: '3',
    userName: 'Emily Watson',
    userAvatar: '👩‍🔬',
    rating: 5,
    title: 'Best investment tracking app!',
    comment: 'The gamification elements keep me engaged. Earning badges and leveling up makes learning about investments fun!',
    category: 'features',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    helpful: 31,
    verified: true
  },
  {
    id: '4',
    userName: 'David Kim',
    userAvatar: '👨‍🎓',
    rating: 3,
    title: 'Good but needs more content',
    comment: 'The app works well but I\'d like to see more educational content and tutorials for beginners.',
    category: 'content',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    helpful: 8,
    verified: false
  }
];

export default function Feedback() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(SAMPLE_FEEDBACK);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [filter, setFilter] = useState<'all' | Feedback['category']>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'rating'>('recent');
  
  const [newFeedback, setNewFeedback] = useState({
    rating: 5,
    title: '',
    comment: '',
    category: 'general' as Feedback['category']
  });

  const handleSubmitFeedback = () => {
    if (!newFeedback.title || !newFeedback.comment) return;

    const feedback: Feedback = {
      id: Date.now().toString(),
      userName: 'You',
      userAvatar: '👤',
      rating: newFeedback.rating,
      title: newFeedback.title,
      comment: newFeedback.comment,
      category: newFeedback.category,
      timestamp: new Date(),
      helpful: 0,
      verified: false
    };

    setFeedbacks(prev => [feedback, ...prev]);
    setNewFeedback({
      rating: 5,
      title: '',
      comment: '',
      category: 'general'
    });
    setShowSubmitForm(false);
  };

  const markHelpful = (id: string) => {
    setFeedbacks(prev => prev.map(feedback =>
      feedback.id === id
        ? { ...feedback, helpful: feedback.helpful + 1 }
        : feedback
    ));
  };

  const getFilteredAndSortedFeedback = () => {
    let filtered = feedbacks;
    
    if (filter !== 'all') {
      filtered = filtered.filter(f => f.category === filter);
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'helpful':
          return b.helpful - a.helpful;
        case 'rating':
          return b.rating - a.rating;
        case 'recent':
        default:
          return b.timestamp.getTime() - a.timestamp.getTime();
      }
    });
  };

  const getCategoryIcon = (category: Feedback['category']): string => {
    switch (category) {
      case 'general': return '💬';
      case 'ui-ux': return '🎨';
      case 'features': return '⚡';
      case 'performance': return '🚀';
      case 'content': return '📚';
      default: return '💭';
    }
  };

  const getCategoryColor = (category: Feedback['category']): string => {
    switch (category) {
      case 'general': return 'bg-gray-100 text-gray-800';
      case 'ui-ux': return 'bg-purple-100 text-purple-800';
      case 'features': return 'bg-blue-100 text-blue-800';
      case 'performance': return 'bg-green-100 text-green-800';
      case 'content': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderStarRating = (rating: number, interactive = false, onChange?: (rating: number) => void) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onChange && onChange(star)}
            className={`text-lg ${
              star <= rating ? 'text-yellow-500' : 'text-gray-300'
            } ${interactive ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'}`}
            disabled={!interactive}
          >
            ⭐
          </button>
        ))}
      </div>
    );
  };

  const formatTimestamp = (timestamp: Date): string => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return timestamp.toLocaleDateString();
  };

  const averageRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length;
  const filteredFeedback = getFilteredAndSortedFeedback();

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Community Feedback</h1>
          <p className="text-sm lg:text-base text-gray-600">Share your thoughts and help us improve ClarityOne</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{feedbacks.length}</div>
            <div className="text-sm text-gray-600">Total Reviews</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-2">{averageRating.toFixed(1)}</div>
            <div className="text-sm text-gray-600">Average Rating</div>
            <div className="mt-2">{renderStarRating(Math.round(averageRating))}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {feedbacks.filter(f => f.verified).length}
            </div>
            <div className="text-sm text-gray-600">Verified Users</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {feedbacks.reduce((sum, f) => sum + f.helpful, 0)}
            </div>
            <div className="text-sm text-gray-600">Helpful Votes</div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Category:</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as typeof filter)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                >
                  <option value="all">All Feedback</option>
                  <option value="general">General</option>
                  <option value="ui-ux">UI/UX</option>
                  <option value="features">Features</option>
                  <option value="performance">Performance</option>
                  <option value="content">Content</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                >
                  <option value="recent">Most Recent</option>
                  <option value="helpful">Most Helpful</option>
                  <option value="rating">Highest Rating</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => setShowSubmitForm(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              📝 Write Review
            </button>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Rating Distribution</h3>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = feedbacks.filter(f => f.rating === rating).length;
              const percentage = feedbacks.length > 0 ? (count / feedbacks.length) * 100 : 0;
              
              return (
                <div key={rating} className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 w-16">
                    <span className="text-sm font-medium">{rating}</span>
                    <span className="text-yellow-500">⭐</span>
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Feedback List */}
        <div className="space-y-6">
          {filteredFeedback.map((feedback) => (
            <div key={feedback.id} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{feedback.userAvatar}</div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900">{feedback.userName}</h4>
                        {feedback.verified && (
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        {renderStarRating(feedback.rating)}
                        <span className="text-sm text-gray-500">{formatTimestamp(feedback.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(feedback.category)}`}>
                    {getCategoryIcon(feedback.category)} {feedback.category.toUpperCase()}
                  </span>
                </div>

                {/* Content */}
                <div className="mb-4">
                  <h5 className="font-semibold text-gray-900 mb-2">{feedback.title}</h5>
                  <p className="text-gray-700 leading-relaxed">{feedback.comment}</p>
                </div>

                {/* Response */}
                {feedback.response && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-blue-600 font-medium">💬 {feedback.response.author}</span>
                      <span className="text-sm text-blue-500">
                        {formatTimestamp(feedback.response.timestamp)}
                      </span>
                    </div>
                    <p className="text-blue-800">{feedback.response.text}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => markHelpful(feedback.id)}
                    className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                    <span className="text-sm">Helpful ({feedback.helpful})</span>
                  </button>

                  <div className="flex space-x-2">
                    <button className="text-gray-400 hover:text-gray-600 text-sm">Share</button>
                    <button className="text-gray-400 hover:text-gray-600 text-sm">Report</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Feedback Modal */}
        {showSubmitForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold">Share Your Feedback</h3>
                  <button
                    onClick={() => setShowSubmitForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Rating */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Overall Rating</label>
                    {renderStarRating(newFeedback.rating, true, (rating) => 
                      setNewFeedback(prev => ({ ...prev, rating }))
                    )}
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={newFeedback.category}
                      onChange={(e) => setNewFeedback(prev => ({ ...prev, category: e.target.value as Feedback['category'] }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      <option value="general">General Feedback</option>
                      <option value="ui-ux">UI/UX Design</option>
                      <option value="features">Features & Functionality</option>
                      <option value="performance">Performance</option>
                      <option value="content">Content & Education</option>
                    </select>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                    <input
                      type="text"
                      value={newFeedback.title}
                      onChange={(e) => setNewFeedback(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder="Summarize your feedback in one line"
                    />
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Feedback</label>
                    <textarea
                      value={newFeedback.comment}
                      onChange={(e) => setNewFeedback(prev => ({ ...prev, comment: e.target.value }))}
                      rows={4}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder="Share your detailed thoughts, suggestions, or concerns..."
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => setShowSubmitForm(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitFeedback}
                      disabled={!newFeedback.title || !newFeedback.comment}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}