'use client';

import { FaBars, FaUser } from 'react-icons/fa';
import { useSession } from 'next-auth/react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FaBars size={20} />
        </button>

        <div className="hidden lg:block">
          <h2 className="text-lg font-semibold text-gray-900">
            {/* Page title can be added here */}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
            <FaUser className="text-gray-600" />
            <div className="hidden sm:block text-sm">
              <div className="font-medium text-gray-900">{session?.user?.name}</div>
              <div className="text-xs text-gray-600">{session?.user?.role}</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
