'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState } from 'react';
import {
  FaHome,
  FaBox,
  FaTruck,
  FaCashRegister,
  FaHistory,
  FaUsers,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaChevronLeft,
  FaArrowUp,
  FaArrowDown,
} from 'react-icons/fa';
import { UserRole } from '@/types';

interface SidebarProps {
  isMinimized: boolean;
  onToggle: () => void;
  userRole: UserRole;
}

interface MenuItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: FaHome, roles: ['ADMIN', 'OPERATOR', 'KASIR'] },
  { label: 'Produk', href: '/dashboard/products', icon: FaBox, roles: ['ADMIN', 'OPERATOR'] },
  { label: 'Supplier', href: '/dashboard/suppliers', icon: FaTruck, roles: ['ADMIN', 'OPERATOR'] },
  { label: 'Barang Masuk', href: '/dashboard/stock-in', icon: FaArrowDown, roles: ['ADMIN', 'OPERATOR'] },
  { label: 'Barang Keluar', href: '/dashboard/stock-out', icon: FaArrowUp, roles: ['ADMIN', 'OPERATOR'] },
  { label: 'POS / Kasir', href: '/dashboard/pos', icon: FaCashRegister, roles: ['ADMIN', 'OPERATOR', 'KASIR'] },
  { label: 'Transaksi', href: '/dashboard/transactions', icon: FaHistory, roles: ['ADMIN', 'OPERATOR', 'KASIR'] },
  { label: 'Pengguna', href: '/dashboard/users', icon: FaUsers, roles: ['ADMIN'] },
  { label: 'Pengaturan', href: '/dashboard/settings', icon: FaCog, roles: ['ADMIN'] },
];

export default function Sidebar({ isMinimized, onToggle, userRole }: SidebarProps) {
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(userRole)
  );

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <>
      {/* Mobile Overlay */}
      {!isMinimized && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white transition-all duration-300 z-50 shadow-2xl ${
          isMinimized ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'w-64'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-700/50 bg-slate-800/50 backdrop-blur-sm">
            {!isMinimized && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-sm">POS</span>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  System
                </span>
              </div>
            )}
            <button
              onClick={onToggle}
              className="p-2.5 rounded-xl hover:bg-slate-700/50 transition-all duration-200 hover:scale-110 group"
              aria-label={isMinimized ? 'Expand sidebar' : 'Minimize sidebar'}
            >
              {isMinimized ? (
                <FaBars size={18} className="text-slate-300 group-hover:text-white transition-colors" />
              ) : (
                <FaChevronLeft size={18} className="text-slate-300 group-hover:text-white transition-colors" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <ul className="space-y-1.5">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                // Fix: Dashboard should only be active when pathname is exactly '/dashboard'
                // Other routes can use startsWith
                const isActive = item.href === '/dashboard' 
                  ? pathname === '/dashboard'
                  : pathname === item.href || pathname.startsWith(item.href + '/');
                const isHovered = hoveredItem === item.href;

                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white hover:scale-105 hover:shadow-md'
                      }`}
                      onMouseEnter={() => setHoveredItem(item.href)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      {/* Active indicator */}
                      {isActive && (
                        <div className="absolute left-0 top-0 w-1 h-full bg-white rounded-r-full" />
                      )}
                      
                      {/* Icon with animation */}
                      <div className={`relative transition-transform duration-300 ${
                        isActive || isHovered ? 'scale-110 rotate-6' : ''
                      }`}>
                        <Icon size={20} className="flex-shrink-0 drop-shadow-sm" />
                      </div>

                      {/* Label */}
                      {!isMinimized && (
                        <span className="text-sm font-medium tracking-wide">{item.label}</span>
                      )}

                      {/* Hover effect glow */}
                      {!isActive && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                      )}
                    </Link>

                    {/* Tooltip for minimized state */}
                    {isMinimized && isHovered && (
                      <div className="fixed left-20 bg-slate-800 text-white px-4 py-2.5 rounded-lg shadow-xl z-[60] pointer-events-none border border-slate-700 whitespace-nowrap animate-fade-in">
                        <span className="text-sm font-medium">{item.label}</span>
                        {/* Arrow */}
                        <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-r-4 border-r-slate-800" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User Info & Logout */}
          <div className="p-3 border-t border-slate-700/50 bg-slate-800/30 backdrop-blur-sm">
            <button
              onClick={handleLogout}
              onMouseEnter={() => setHoveredItem('logout')}
              onMouseLeave={() => setHoveredItem(null)}
              className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-slate-300 hover:bg-red-600/90 hover:text-white transition-all duration-200 group hover:scale-105 hover:shadow-lg hover:shadow-red-500/20 relative"
            >
              <FaSignOutAlt size={20} className="flex-shrink-0 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300" />
              {!isMinimized && (
                <span className="text-sm font-medium tracking-wide">Logout</span>
              )}

              {/* Tooltip for logout when minimized */}
              {isMinimized && hoveredItem === 'logout' && (
                <div className="fixed left-20 bg-slate-800 text-white px-4 py-2.5 rounded-lg shadow-xl z-[60] pointer-events-none border border-slate-700 whitespace-nowrap animate-fade-in">
                  <span className="text-sm font-medium">Logout</span>
                  <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-r-4 border-r-slate-800" />
                </div>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Custom CSS for tooltip animation */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </>
  );
}
