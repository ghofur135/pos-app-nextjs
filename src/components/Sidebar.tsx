'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  FaHome,
  FaBox,
  FaTruck,
  FaExchangeAlt,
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
import { UserRole } from '@prisma/client';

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
        className={`fixed lg:sticky top-0 left-0 h-screen bg-gray-900 text-white transition-all duration-300 z-50 ${
          isMinimized ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'w-64'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-800">
            {!isMinimized && (
              <span className="text-xl font-bold">POS System</span>
            )}
            <button
              onClick={onToggle}
              className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              {isMinimized ? <FaBars size={20} /> : <FaChevronLeft size={20} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-2">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                      title={isMinimized ? item.label : ''}
                    >
                      <Icon size={20} className="flex-shrink-0" />
                      {!isMinimized && (
                        <span className="text-sm font-medium">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-2 border-t border-gray-800">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-3 rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition-colors"
              title={isMinimized ? 'Logout' : ''}
            >
              <FaSignOutAlt size={20} className="flex-shrink-0" />
              {!isMinimized && <span className="text-sm font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
