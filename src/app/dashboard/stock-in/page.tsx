'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { FaPlus, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import toast from 'react-hot-toast';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function StockInPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data: mutations, mutate } = useSWR(`/api/stock-mutations?type=IN&page=${page}&limit=${limit}`, fetcher);
  const { data: productsData } = useSWR('/api/products?limit=1000', fetcher);
  const { data: suppliersData } = useSWR('/api/suppliers?limit=1000', fetcher);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    supplierId: '',
    referenceNo: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('/api/stock-mutations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          type: 'IN',
        }),
      });

      if (res.ok) {
        toast.success('Barang masuk berhasil dicatat');
        mutate();
        setShowForm(false);
        setFormData({ productId: '', quantity: '', supplierId: '', referenceNo: '', notes: '' });
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || 'Gagal mencatat barang masuk');
      }
    } catch (error) {
      toast.error('Terjadi kesalahan');
    }
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Barang Masuk</h1>
          <p className="text-gray-600 mt-1">Catat penambahan stok produk</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
        >
          <FaPlus className="group-hover:rotate-90 transition-transform duration-300" />
          Catat Barang Masuk
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 animate-fade-in">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Formulir Barang Masuk</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Produk <span className="text-red-500">*</span></label>
              <select
                value={formData.productId}
                onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">Pilih Produk</option>
                {productsData?.products?.map((product: any) => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Stok: {product.stock})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Jumlah <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                min="1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Supplier</label>
              <select
                value={formData.supplierId}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">Pilih Supplier (Opsional)</option>
                {suppliersData?.suppliers?.map((supplier: any) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">No. Referensi</label>
              <input
                type="text"
                value={formData.referenceNo}
                onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
                placeholder="No. PO, Invoice, dll"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Catatan</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 pt-4 border-t mt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium">Batal</button>
              <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 font-medium">Simpan</button>
            </div>
          </form>
        </div>
      )}

      {/* Mutations Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Tanggal</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Produk</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Supplier</th>
                <th className="text-right py-4 px-4 text-sm font-bold text-gray-800">Jumlah</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Ref</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!mutations ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                      <p className="text-gray-500 font-medium">Memuat data...</p>
                    </div>
                  </td>
                </tr>
              ) : mutations.mutations?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    Belum ada catatan barang masuk
                  </td>
                </tr>
              ) : (
                mutations.mutations?.map((mutation: any) => (
                  <tr key={mutation.id} className="hover:bg-blue-50/50">
                    <td className="py-3 px-4 text-sm">
                      {new Date(mutation.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">{mutation.product.name}</td>
                    <td className="py-3 px-4 text-sm">{mutation.supplier?.name || '-'}</td>
                    <td className="py-3 px-4 text-sm text-right font-bold text-green-600">+{mutation.quantity}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{mutation.referenceNo || '-'}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{mutation.user.name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination Controls */}
        {mutations && mutations.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Item per halaman:</span>
              <select
                value={limit}
                onChange={handleLimitChange}
                className="px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">
                Halaman {mutations.page} dari {mutations.totalPages}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => p - 1)}
                  disabled={page <= 1}
                  className="p-2.5 text-gray-600 bg-white rounded-lg shadow-sm border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="Halaman sebelumnya"
                >
                  <FaChevronLeft size={12} />
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= mutations.totalPages}
                  className="p-2.5 text-gray-600 bg-white rounded-lg shadow-sm border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  title="Halaman berikutnya"
                >
                  <FaChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
      `}</style>
    </div>
  );
}