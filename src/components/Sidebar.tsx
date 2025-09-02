'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { useProfile } from '@/hooks/useProfile';
import { PREDEFINED_PROFILES } from '@/utils/profileManagement';

const Sidebar = () => {
  const pathname = usePathname();
  const { currentProfile, updateProfile } = useProfile();

  const navigationItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '/icons/dashboard.svg' },
    { href: '/insights', label: 'Insights', icon: '/icons/insights.svg' },
    { href: '/simulator', label: 'Simulator', icon: '/icons/simulator.svg' },
    { href: '/meetings', label: 'Meetings', icon: '/icons/meeting.svg' },
    { href: '/my-documents', label: 'My Documents', icon: '/icons/mydocument.svg' },
    { href: '/clientprofiles', label: 'Client Profiles', icon: '/icons/clients.svg' },
    { href: '/logout', label: 'Logout', icon: '/icons/logout.svg' },
  ];

  // Helper: get initials from profile name
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };


  return (
    <aside className="fixed left-0 top-0 h-full w-64 text-white flex flex-col" style={{backgroundColor: '#11102B'}}>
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
  );
};

export default Sidebar;