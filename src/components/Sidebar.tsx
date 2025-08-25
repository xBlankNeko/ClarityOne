'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Sidebar = () => {
  const pathname = usePathname();

  const navigationItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/insights', label: 'Insights' },
    { href: '/simulator', label: 'Simulator' },
    { href: '/meetings', label: 'Meetings' },
    { href: '/my-documents', label: 'My Documents' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gray-800 text-white flex flex-col">
      {/* Brand/Logo */}
      <div className="p-6 border-b border-gray-700 flex items-center gap-3">
        {/* Simple logo SVG */}
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-white" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="16" fill="#2563EB"/>
          <path d="M10 16L16 10L22 16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 22V10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <Link href="/dashboard" className="text-xl font-bold">
          ClarityOne Meeting Companion
        </Link>
      </div>
      {/* Profile Section */}
      <div className="flex items-center gap-3 p-4 ">
        <div className="w-10 h-10 flex items-center justify-center bg-white text-gray-800 rounded-full font-bold text-lg">
          {/* Simple profile icon: initials */}
          CT
        </div>
        <span className="font-semibold text-white text-base">Christopher Tan</span>
      </div>
      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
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