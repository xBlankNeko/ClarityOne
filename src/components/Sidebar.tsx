'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useProfile } from '@/hooks/useProfile';
import { PREDEFINED_PROFILES } from '@/utils/profileManagement';
import { useState } from 'react';

const Sidebar = () => {
  const pathname = usePathname();
  const { currentProfile, updateProfile } = useProfile();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '/icons/dashboard.svg' },
    { href: '/insights', label: 'Insights', icon: '/icons/insights.svg' },
    { href: '/simulator', label: 'Simulator', icon: '/icons/simulator.svg' },
    { href: '/meetings', label: 'Meetings', icon: '/icons/meeting.svg' },
    { href: '/my-documents', label: 'Client Documents', icon: '/icons/mydocument.svg' },
    { href: '/events', label: 'Events', icon: '/icons/events.svg' },
    { href: '/achievements', label: 'Achievements', icon: '/icons/achievements.svg' },
    { href: '/notifications', label: 'Notifications', icon: '/icons/notifications.svg' },
    { href: '/feedback', label: 'Feedback', icon: '/icons/feedback.svg' },
    { href: '/clientprofiles', label: 'Client Profiles', icon: '/icons/clients.svg' },
    { href: '#', label: 'Logout', icon: '/icons/logout.svg' },
  ];

  // Helper: get initials from profile name
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };


  return (
    <>
      {/* Responsive mobile hamburger button - visible only on mobile screens */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md text-white"
        style={{backgroundColor: '#11102B'}}
        aria-label="Toggle navigation menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isMobileMenuOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Mobile overlay backdrop - for closing menu when clicking outside */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Responsive sidebar - slides in/out on mobile, always visible on desktop */}
      <aside 
        className={`
          fixed left-0 top-0 h-full w-64 text-white flex flex-col z-40 transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{backgroundColor: '#11102B'}}
      >
      {/* Brand/Logo */}
      <div className="p-6 border-b border-gray-700 flex items-center gap-3">
        {/* Simple logo SVG */}
        <Image
          src="/icons/logo.svg"
          alt="ClarityOne Logo"
          width={50}
          height={50}
          className="text-white"
        />
        <Link href="/dashboard" className="text-xl font-bold">
          ClarityOne
        </Link>
      </div>
      {/* Profile Section */}
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-semibold text-white text-base">Profiles</span>
        </div>
        <select
          value={currentProfile.id}
          onChange={(e) => updateProfile(e.target.value)}
          className="w-full text-sm border border-gray-600 bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {PREDEFINED_PROFILES.map((profile) => (
            <option key={profile.id} value={profile.id} className="bg-gray-700 text-white">
              {profile.name}
            </option>
          ))}
        </select>
      </div>
      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)} // Close mobile menu on navigation for better UX
                className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
                style={pathname === item.href ? {backgroundColor: '#3A376C', color: '#FDA400'} : {}}
              >
                <Image 
                  src={item.icon} 
                  alt={`${item.label} icon`} 
                  width={20} 
                  height={20}
                  className={pathname === item.href ? 'brightness-0 saturate-100' : 'brightness(0) saturate(100%) invert(100%)'}
                  style={pathname === item.href ? {filter: 'brightness(0) saturate(100%) invert(74%) sepia(96%) saturate(460%) hue-rotate(359deg) brightness(102%) contrast(97%)'} : {}}
                />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
    </>
  );
};

export default Sidebar;