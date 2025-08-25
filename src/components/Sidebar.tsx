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
      <div className="p-6 border-b border-gray-700">
        <Link href="/dashboard" className="text-xl font-bold">
          ClarityOne
        </Link>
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