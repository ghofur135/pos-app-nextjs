'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, FaCheck, FaSave, FaTrashAlt, FaChevronLeft, FaChevronRight, FaUserTie, FaUpload, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Image from 'next/image';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface SupplierForm {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  logo: string;
}

const initialForm: SupplierForm = {
  name: '',
  address: '',
  phone: '',
  email: '',
  description: '',
  logo: '',
};

export default function SuppliersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<SupplierForm>(initialForm);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const queryParams = new URLSearchParams();
  queryParams.append('search', search);
  queryParams.append('page', page.toString());
  queryParams.append('limit', limit.toString());

  const { data, mutate, error } = useSWR(`/api/suppliers?${queryParams.toString()}`, fetcher);

  const isLoading = !data && !error;

  useEffect(() => {
    if (data?.suppliers) {
      setSelectedSuppliers(prev => prev.filter(id => data.suppliers.some((s: any) => s.id === id)));
    }
  }, [data]);

  const openAddModal = () => {
    setFormData(initialForm);
    setImagePreview('');
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (supplier: any) => {
    setFormData({
      name: supplier.name,
      address: supplier.address || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      description: supplier.description || '',
      logo: supplier.logo || '',
    });
    setImagePreview(supplier.logo || '');
    setEditingId(supplier.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast.error('Ukuran gambar maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setFormData({ ...formData, logo: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingId ? `/api/suppliers/${editingId}` : '/api/suppliers';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(editingId ? 'Supplier berhasil diupdate' : 'Supplier berhasil ditambahkan');
        mutate();
        closeModal();
      } else {
        toast.error('Gagal menyimpan supplier');
      }
    } catch {
      toast.error('Terjadi kesalahan');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteTarget(id);
    setSelectedSuppliers([id]);
    setIsDeleteModalOpen(true);
  };

  const handleMultiDelete = () => {
    if (selectedSuppliers.length === 0) {
      toast.error('Pilih minimal 1 supplier untuk dihapus');
      return;
    }
    setDeleteTarget(null);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const idsToDelete = deleteTarget ? [deleteTarget] : selectedSuppliers;
      const deletePromises = idsToDelete.map(id =>
        fetch(`/api/suppliers/${id}`, { method: 'DELETE' })
      );
      
      await Promise.all(deletePromises);
      toast.success(`${idsToDelete.length} supplier berhasil dihapus`);
      mutate();
      setSelectedSuppliers([]);
    } catch {
      toast.error('Terjadi kesalahan');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteTarget(null);
    }
  };

  const toggleSelectAll = () => {
    if (selectedSuppliers.length === data?.suppliers?.length) {
      setSelectedSuppliers([]);
    } else {
      setSelectedSuppliers(data?.suppliers?.map((s: any) => s.id) || []);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedSuppliers(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Supplier</h1>
          <p className="text-gray-600 mt-1">Kelola daftar supplier Anda</p>
        </div>
        <div className="flex gap-3">
          {selectedSuppliers.length > 0 && (
            <button
              onClick={handleMultiDelete}
              className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-xl hover:bg-red-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
              title="Hapus supplier terpilih"
            >
              <FaTrashAlt className="group-hover:scale-110 transition-transform" />
              Hapus ({selectedSuppliers.length})
            </button>
          )}
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
          >
            <FaPlus className="group-hover:rotate-90 transition-transform duration-300" />
            Tambah Supplier
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari supplier berdasarkan nama, email, atau telepon..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <th className="py-4 px-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSuppliers.length === data?.suppliers?.length && data?.suppliers?.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Nama Supplier</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Kontak</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Alamat</th>
                <th className="text-center py-4 px-4 text-sm font-bold text-gray-800">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                      <p className="text-gray-500 font-medium">Memuat data...</p>
                    </div>
                  </td>
                </tr>
              ) : data.suppliers?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <FaUserTie className="text-5xl text-gray-300" />
                      <p className="text-gray-500 font-medium">Tidak ada supplier</p>
                      <p className="text-gray-400 text-sm">
                        {search ? 'Coba ubah kata kunci pencarian' : 'Tambahkan supplier pertama Anda'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.suppliers?.map((supplier: any) => (
                  <tr key={supplier.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="py-4 px-4">
                      <input
                        type="checkbox"
                        checked={selectedSuppliers.includes(supplier.id)}
                        onChange={() => toggleSelect(supplier.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        {supplier.logo ? (
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <Image src={supplier.logo} alt={supplier.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center flex-shrink-0">
                            <FaUserTie className="text-gray-400" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-gray-900">{supplier.name}</div>
                          {supplier.description && <div className="text-xs text-gray-500 mt-0.5">{supplier.description}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-gray-700">{supplier.email || '-'}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{supplier.phone || '-'}</div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-700">{supplier.address || '-'}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(supplier)}
                          className="relative p-2.5 text-blue-600 hover:bg-blue-100 rounded-xl transition-all hover:scale-110 group/btn"
                          title="Edit supplier"
                        >
                          <FaEdit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(supplier.id)}
                          className="relative p-2.5 text-red-600 hover:bg-red-100 rounded-xl transition-all hover:scale-110 group/btn"
                          title="Hapus supplier"
                        >
                          <FaTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {data && data.totalPages > 1 && (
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
                Halaman {data.page} dari {data.totalPages}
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
                  disabled={page >= data.totalPages}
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

      {/* Add/Edit Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl flex items-center justify-between z-10">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingId ? 'Edit Supplier' : 'Tambah Supplier Baru'}
                </h2>
                <p className="text-blue-100 text-sm mt-1">
                  {editingId ? 'Perbarui informasi supplier' : 'Isi formulir di bawah ini'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Image Upload */}
                <div className="flex flex-col items-center gap-4 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-300 md:w-1/3">
                  {imagePreview ? (
                    <div className="relative w-32 h-32 rounded-xl overflow-hidden group">
                      <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                      <button type="button" onClick={() => { setImagePreview(''); setFormData({ ...formData, logo: '' }); }}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <FaTrash className="text-white text-xl" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 bg-gray-200 rounded-xl flex items-center justify-center">
                      <FaUserTie className="text-4xl text-gray-400" />
                    </div>
                  )}
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <div className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      <FaUpload />
                      <span>Upload Logo</span>
                    </div>
                  </label>
                  <p className="text-xs text-gray-500">Maks. 2MB</p>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Supplier <span className="text-red-500">*</span></label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Telepon</label>
                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Alamat</label>
                    <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Deskripsi</label>
                    <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium">Batal</button>
                <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 font-medium">
                  <FaSave />
                  {editingId ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">
            <div className="p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaTrash className="text-3xl text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">Konfirmasi Hapus</h3>
              <p className="text-gray-600 text-center mb-6">
                {deleteTarget
                  ? 'Apakah Anda yakin ingin menghapus supplier ini?'
                  : `Apakah Anda yakin ingin menghapus ${selectedSuppliers.length} supplier terpilih?`
                }
                <br />
                <span className="text-sm text-red-600 font-medium">Tindakan ini tidak dapat dibatalkan.</span>
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setDeleteTarget(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <FaCheck />
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-in { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.2s ease-out; }
      `}</style>
    </div>
  );
}
