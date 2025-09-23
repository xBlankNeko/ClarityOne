'use client';

import { useState } from 'react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: Date;
  time: string;
  location: string;
  coordinates: { lat: number; lng: number };
  type: 'workshop' | 'networking' | 'presentation' | 'social';
  capacity: number;
  registered: number;
  rsvpStatus: 'not-registered' | 'registered' | 'attending' | 'declined';
  image: string;
  organizer: string;
  tags: string[];
  bicycleReturn?: boolean;
}

const SAMPLE_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Investment Strategies Workshop',
    description: 'Learn advanced portfolio diversification techniques and risk management strategies from industry experts.',
    date: new Date(2024, 1, 15, 14, 0),
    time: '2:00 PM - 4:00 PM',
    location: 'Financial District Hub, Level 12',
    coordinates: { lat: 1.2804, lng: 103.8504 },
    type: 'workshop',
    capacity: 50,
    registered: 32,
    rsvpStatus: 'not-registered',
    image: '📊',
    organizer: 'ClarityOne Academy',
    tags: ['Investment', 'Education', 'Strategies'],
    bicycleReturn: true
  },
  {
    id: '2',
    title: 'Young Investors Networking',
    description: 'Connect with like-minded young professionals and share investment experiences over cocktails.',
    date: new Date(2024, 1, 18, 18, 30),
    time: '6:30 PM - 9:00 PM',
    location: 'Marina Bay Rooftop Bar',
    coordinates: { lat: 1.2836, lng: 103.8607 },
    type: 'networking',
    capacity: 80,
    registered: 65,
    rsvpStatus: 'registered',
    image: '🍸',
    organizer: 'Young Investors Club',
    tags: ['Networking', 'Social', 'Professionals'],
    bicycleReturn: false
  },
  {
    id: '3',
    title: 'ESG Investing Presentation',
    description: 'Discover sustainable investment opportunities and learn how ESG factors impact portfolio performance.',
    date: new Date(2024, 1, 22, 10, 0),
    time: '10:00 AM - 12:00 PM',
    location: 'Sustainable Finance Center',
    coordinates: { lat: 1.2966, lng: 103.8764 },
    type: 'presentation',
    capacity: 120,
    registered: 85,
    rsvpStatus: 'attending',
    image: '🌱',
    organizer: 'Green Finance Institute',
    tags: ['ESG', 'Sustainability', 'Green Finance'],
    bicycleReturn: true
  },
  {
    id: '4',
    title: 'Portfolio Review Social',
    description: 'Casual meetup to discuss portfolio performance, market trends, and get peer feedback.',
    date: new Date(2024, 1, 25, 15, 0),
    time: '3:00 PM - 5:30 PM',
    location: 'Central Park Pavilion',
    coordinates: { lat: 1.2915, lng: 103.8637 },
    type: 'social',
    capacity: 40,
    registered: 28,
    rsvpStatus: 'not-registered',
    image: '🏞️',
    organizer: 'ClarityOne Community',
    tags: ['Portfolio', 'Peer Review', 'Community'],
    bicycleReturn: true
  }
];

export default function Events() {
  const [events, setEvents] = useState<Event[]>(SAMPLE_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [filterType, setFilterType] = useState<string>('all');

  const handleRSVP = (eventId: string, status: Event['rsvpStatus']) => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { 
            ...event, 
            rsvpStatus: status,
            registered: status === 'registered' || status === 'attending' 
              ? event.registered + (event.rsvpStatus === 'not-registered' ? 1 : 0)
              : event.registered - (event.rsvpStatus !== 'not-registered' ? 1 : 0)
          }
        : event
    ));
  };

  const getEventTypeIcon = (type: Event['type']): string => {
    switch (type) {
      case 'workshop': return '🎓';
      case 'networking': return '🤝';
      case 'presentation': return '📈';
      case 'social': return '🎉';
      default: return '📅';
    }
  };

  const getEventTypeColor = (type: Event['type']): string => {
    switch (type) {
      case 'workshop': return 'bg-blue-100 text-blue-800';
      case 'networking': return 'bg-green-100 text-green-800';
      case 'presentation': return 'bg-purple-100 text-purple-800';
      case 'social': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRSVPStatusColor = (status: Event['rsvpStatus']): string => {
    switch (status) {
      case 'registered': return 'bg-blue-100 text-blue-800';
      case 'attending': return 'bg-green-100 text-green-800';
      case 'declined': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredEvents = filterType === 'all' 
    ? events 
    : events.filter(event => event.type === filterType);

  const EventCard = ({ event }: { event: Event }) => (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">{event.image}</div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
              <p className="text-sm text-gray-500">by {event.organizer}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEventTypeColor(event.type)}`}>
              {getEventTypeIcon(event.type)} {event.type}
            </span>
            {event.bicycleReturn && (
              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                🚲 Bike Friendly
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-4">{event.description}</p>

        {/* Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-5">📅</span>
            <span>{event.date.toLocaleDateString()} • {event.time}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-5">📍</span>
            <span>{event.location}</span>
            <button
              onClick={() => {
                setSelectedEvent(event);
                setShowMap(true);
              }}
              className="ml-2 text-blue-600 hover:text-blue-800"
            >
              View Map
            </button>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-5">👥</span>
            <span>{event.registered}/{event.capacity} registered</span>
            <div className="ml-2 w-20 bg-gray-200 rounded-full h-1">
              <div 
                className="bg-blue-600 h-1 rounded-full"
                style={{ width: `${(event.registered / event.capacity) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {event.tags.map((tag, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
              {tag}
            </span>
          ))}
        </div>

        {/* RSVP Status & Actions */}
        <div className="flex items-center justify-between">
          <div>
            {event.rsvpStatus !== 'not-registered' && (
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRSVPStatusColor(event.rsvpStatus)}`}>
                {event.rsvpStatus === 'registered' && '✅ Registered'}
                {event.rsvpStatus === 'attending' && '🎯 Attending'}
                {event.rsvpStatus === 'declined' && '❌ Declined'}
              </span>
            )}
          </div>
          <div className="flex space-x-2">
            {event.rsvpStatus === 'not-registered' && (
              <>
                <button
                  onClick={() => handleRSVP(event.id, 'registered')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  disabled={event.registered >= event.capacity}
                >
                  {event.registered >= event.capacity ? 'Full' : 'Register'}
                </button>
                <button
                  onClick={() => handleRSVP(event.id, 'declined')}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Not Interested
                </button>
              </>
            )}
            {event.rsvpStatus === 'registered' && (
              <>
                <button
                  onClick={() => handleRSVP(event.id, 'attending')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Mark Attending
                </button>
                <button
                  onClick={() => handleRSVP(event.id, 'not-registered')}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Cancel
                </button>
              </>
            )}
            {event.rsvpStatus === 'attending' && (
              <button
                onClick={() => handleRSVP(event.id, 'not-registered')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Cancel Attendance
              </button>
            )}
            {event.rsvpStatus === 'declined' && (
              <button
                onClick={() => handleRSVP(event.id, 'registered')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                disabled={event.registered >= event.capacity}
              >
                {event.registered >= event.capacity ? 'Full' : 'Change Mind'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const MapView = () => (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Event Location</h3>
        <button
          onClick={() => setShowMap(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      {selectedEvent && (
        <div className="space-y-4">
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl">{selectedEvent.image}</div>
            <div>
              <h4 className="font-medium">{selectedEvent.title}</h4>
              <p className="text-sm text-gray-600">{selectedEvent.location}</p>
            </div>
          </div>
          
          {/* Mock Map */}
          <div className="relative bg-gradient-to-br from-green-100 to-blue-100 rounded-lg h-64 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">🗺️</div>
              <div className="font-medium text-gray-700">Interactive Map</div>
              <div className="text-sm text-gray-500">
                Lat: {selectedEvent.coordinates.lat}, Lng: {selectedEvent.coordinates.lng}
              </div>
            </div>
            
            {/* Mock Map Pin */}
            <div className="absolute top-16 left-1/2 transform -translate-x-1/2 text-red-500 text-2xl animate-bounce">
              📍
            </div>
          </div>
          
          {/* Bicycle Return Points */}
          {selectedEvent.bicycleReturn && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-green-600">🚲</span>
                <span className="font-medium text-green-800">Bicycle Return Points Nearby</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Station A - 50m</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Station B - 120m</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Station C - 200m</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                  <span>Station D - 350m</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex space-x-3">
            <button className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Get Directions
            </button>
            <button className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Share Location
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Events</h1>
          <p className="text-sm lg:text-base text-gray-600">Discover investment events, workshops, and networking opportunities</p>
        </div>

        {/* Filters and View Toggle */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Filter:</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                >
                  <option value="all">All Events</option>
                  <option value="workshop">Workshops</option>
                  <option value="networking">Networking</option>
                  <option value="presentation">Presentations</option>
                  <option value="social">Social</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📋 List
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'calendar' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📅 Calendar
              </button>
            </div>
          </div>
        </div>

        {/* Event Saturation Overview */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white mb-6">
          <h3 className="text-xl font-semibold mb-4">Event Activity Heat Map</h3>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 28 }, (_, i) => {
              const activity = Math.random();
              const intensity = activity > 0.7 ? 'bg-white bg-opacity-90' :
                              activity > 0.4 ? 'bg-white bg-opacity-60' :
                              activity > 0.2 ? 'bg-white bg-opacity-30' :
                              'bg-white bg-opacity-10';
              return (
                <div key={i} className={`aspect-square rounded ${intensity} flex items-center justify-center text-xs font-medium`}>
                  {i + 1}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-4 text-sm">
            <span>Less Activity</span>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-white bg-opacity-10 rounded"></div>
              <div className="w-3 h-3 bg-white bg-opacity-30 rounded"></div>
              <div className="w-3 h-3 bg-white bg-opacity-60 rounded"></div>
              <div className="w-3 h-3 bg-white bg-opacity-90 rounded"></div>
            </div>
            <span>More Activity</span>
          </div>
        </div>

        {/* Events Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Events List */}
          <div className="lg:col-span-2">
            {viewMode === 'list' ? (
              <div className="space-y-6">
                {filteredEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Calendar View</h3>
                <div className="grid grid-cols-7 gap-1 mb-4">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: 35 }, (_, i) => {
                    const dayEvents = filteredEvents.filter(event => 
                      event.date.getDate() === (i % 28) + 1
                    );
                    return (
                      <div key={i} className="aspect-square border border-gray-100 p-1 text-xs">
                        <div className="font-medium">{(i % 28) + 1}</div>
                        {dayEvents.slice(0, 2).map((event, idx) => (
                          <div key={idx} className={`mt-1 px-1 rounded text-xs ${getEventTypeColor(event.type)}`}>
                            {event.title.substring(0, 8)}...
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* RSVP Summary */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Your RSVPs</h3>
              <div className="space-y-3">
                {['registered', 'attending', 'declined'].map(status => {
                  const count = events.filter(e => e.rsvpStatus === status).length;
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <span className="capitalize">{status}:</span>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${getRSVPStatusColor(status as Event['rsvpStatus'])}`}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Map View */}
            {showMap && <MapView />}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
                  <span className="text-xl">📅</span>
                  <span>Sync with Calendar</span>
                </button>
                <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
                  <span className="text-xl">🔔</span>
                  <span>Event Notifications</span>
                </button>
                <button className="w-full p-3 text-left border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3">
                  <span className="text-xl">🚲</span>
                  <span>Bike Route Planner</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}