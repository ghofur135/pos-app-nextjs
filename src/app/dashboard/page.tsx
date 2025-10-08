'use client';

import { useSession } from 'next-auth/react';
import useSWR from 'swr';
import { FaBox, FaShoppingCart, FaDollarSign, FaArrowUp, FaArrowDown } from 'react-icons/fa';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data: stats } = useSWR('/api/dashboard/stats', fetcher);
  const { data: recentTransactions } = useSWR('/api/transactions?limit=5', fetcher);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Selamat Datang, {session?.user?.name}!
        </h1>
        <p className="text-gray-600 mt-1">Berikut adalah ringkasan sistem POS Anda hari ini</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Produk"
          value={stats?.totalProducts || 0}
          icon={FaBox}
          color="blue"
          trend="+5% dari bulan lalu"
        />
        <StatCard
          title="Transaksi Hari Ini"
          value={stats?.todayTransactions || 0}
          icon={FaShoppingCart}
          color="green"
          trend="Aktif"
        />
        <StatCard
          title="Pendapatan Hari Ini"
          value={`Rp ${(stats?.todayRevenue || 0).toLocaleString('id-ID')}`}
          icon={FaDollarSign}
          color="purple"
          trend="+12% dari kemarin"
        />
        <StatCard
          title="Stok Rendah"
          value={stats?.lowStockProducts || 0}
          icon={FaArrowDown}
          color="red"
          trend="Perlu perhatian"
        />
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Transaksi Terbaru
        </h2>
        
        {!recentTransactions || recentTransactions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Belum ada transaksi</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Invoice
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Tanggal
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    Total
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions?.map((transaction: any) => (
                  <tr key={transaction.id} className="border-b last:border-0">
                    <td className="py-3 px-4 text-sm">{transaction.invoiceNumber}</td>
                    <td className="py-3 px-4 text-sm">
                      {new Date(transaction.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-sm text-right font-medium">
                      Rp {transaction.totalAmount.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        transaction.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-800'
                          : transaction.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickActionCard
          title="Buat Transaksi"
          description="Buka halaman kasir untuk membuat transaksi baru"
          href="/dashboard/pos"
          color="blue"
        />
        <QuickActionCard
          title="Tambah Produk"
          description="Tambah produk baru ke inventory"
          href="/dashboard/products/new"
          color="green"
        />
        <QuickActionCard
          title="Barang Masuk"
          description="Catat penerimaan barang dari supplier"
          href="/dashboard/stock-in"
          color="purple"
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: 'blue' | 'green' | 'purple' | 'red';
  trend?: string;
}

function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && <p className="text-xs text-gray-500 mt-1">{trend}</p>}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="text-white text-2xl" />
        </div>
      </div>
    </div>
  );
}

interface QuickActionCardProps {
  title: string;
  description: string;
  href: string;
  color: 'blue' | 'green' | 'purple';
}

function QuickActionCard({ title, description, href, color }: QuickActionCardProps) {
  const colorClasses = {
    blue: 'border-blue-500 hover:bg-blue-50',
    green: 'border-green-500 hover:bg-green-50',
    purple: 'border-purple-500 hover:bg-purple-50',
  };

  return (
    <a
      href={href}
      className={`block bg-white rounded-lg shadow p-6 border-l-4 ${colorClasses[color]} transition-colors`}
    >
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </a>
  );
}
