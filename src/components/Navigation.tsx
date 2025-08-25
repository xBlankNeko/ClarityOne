'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Navigation = () => {
  const pathname = usePathname();

  const navigationItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/insights', label: 'Insights' },
    { href: '/simulator', label: 'Simulator' },
    { href: '/meetings', label: 'Meetings' },
    { href: '/my-documents', label: 'My Documents' },
  ];

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold">
            ClarityOne
          </Link>
          <div className="flex space-x-4">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;