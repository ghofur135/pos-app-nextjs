'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, FaUpload, FaCheck, FaImage, FaSave, FaTrashAlt, FaFilter, FaTag, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useDebounce } from '@uidotdev/usehooks';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface ProductForm {
  name: string;
  barcode: string;
  sku: string;
  description: string;
  price: string;
  cost: string;
  stock: string;
  minStock: string;
  unit: string;
  categoryId: string;
  image: string;
}

const initialForm: ProductForm = {
  name: '',
  barcode: '',
  sku: '',
  description: '',
  price: '',
  cost: '',
  stock: '0',
  minStock: '0',
  unit: 'pcs',
  categoryId: '',
  image: '',
};

export default function ProductsClientPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductForm>(initialForm);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [newCategoryName, setNewCategoryName] = useState('');

  const debouncedSearch = useDebounce(search, 500);

  const { data, mutate, error } = useSWR(
    () => {
      const queryParams = new URLSearchParams();
      queryParams.append('search', debouncedSearch);
      queryParams.append('page', page.toString());
      queryParams.append('limit', limit.toString());
      if (categoryFilter) queryParams.append('categoryId', categoryFilter);
      return `/api/products?${queryParams.toString()}`;
    },
    fetcher
  );
  const { data: categories, mutate: mutateCategories } = useSWR('/api/categories', fetcher);

  const isLoading = !data && !error;

  useEffect(() => {
    if (data?.products) {
      setSelectedProducts(prev => prev.filter(id => data.products.some((p: any) => p.id === id)));
    }
  }, [data]);

  useEffect(() => {
    const draft = localStorage.getItem('productDraft');
    if (draft && !editingId) {
      const parsedDraft = JSON.parse(draft);
      setFormData({
        name: parsedDraft.name || '',
        barcode: parsedDraft.barcode || '',
        sku: parsedDraft.sku || '',
        description: parsedDraft.description || '',
        price: parsedDraft.price || '',
        cost: parsedDraft.cost || '',
        stock: parsedDraft.stock || '0',
        minStock: parsedDraft.minStock || '0',
        unit: parsedDraft.unit || 'pcs',
        categoryId: parsedDraft.categoryId || '',
        image: parsedDraft.image || '',
      });
      setImagePreview(parsedDraft.image || '');
    }
  }, [editingId]);

  useEffect(() => {
    if (isModalOpen && !editingId) {
      localStorage.setItem('productDraft', JSON.stringify(formData));
    }
  }, [formData, isModalOpen, editingId]);

  const openAddModal = () => {
    const draft = localStorage.getItem('productDraft');
    if (draft) {
      const parsedDraft = JSON.parse(draft);
      setFormData({
        name: parsedDraft.name || '',
        barcode: parsedDraft.barcode || '',
        sku: parsedDraft.sku || '',
        description: parsedDraft.description || '',
        price: parsedDraft.price || '',
        cost: parsedDraft.cost || '',
        stock: parsedDraft.stock || '0',
        minStock: parsedDraft.minStock || '0',
        unit: parsedDraft.unit || 'pcs',
        categoryId: parsedDraft.categoryId || '',
        image: parsedDraft.image || '',
      });
      setImagePreview(parsedDraft.image || '');
    } else {
      setFormData(initialForm);
      setImagePreview('');
    }
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setFormData({
      name: product.name || '',
      barcode: product.barcode || '',
      sku: product.sku || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      cost: product.cost?.toString() || '',
      stock: product.stock?.toString() || '0',
      minStock: product.minStock?.toString() || '0',
      unit: product.unit || 'pcs',
      categoryId: product.categoryId || '',
      image: product.image || '',
    });
    setImagePreview(product.image || '');
    setEditingId(product.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const clearDraft = () => {
    localStorage.removeItem('productDraft');
    setFormData(initialForm);
    setImagePreview('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Ukuran gambar maksimal 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setFormData({ ...formData, image: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success(editingId ? 'Produk berhasil diupdate' : 'Produk berhasil ditambahkan');
        mutate();
        closeModal();
        if (!editingId) clearDraft();
      } else {
        toast.error('Gagal menyimpan produk');
      }
    } catch {
      toast.error('Terjadi kesalahan');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteTarget(id);
    setSelectedProducts([id]);
    setIsDeleteModalOpen(true);
  };

  const handleMultiDelete = () => {
    if (selectedProducts.length === 0) {
      toast.error('Pilih minimal 1 produk untuk dihapus');
      return;
    }
    setDeleteTarget(null);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const idsToDelete = deleteTarget ? [deleteTarget] : selectedProducts;
      const deletePromises = idsToDelete.map(id =>
        fetch(`/api/products/${id}`, { method: 'DELETE' })
      );
      await Promise.all(deletePromises);
      toast.success(`${idsToDelete.length} produk berhasil dihapus`);
      mutate();
      setSelectedProducts([]);
    } catch {
      toast.error('Terjadi kesalahan');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteTarget(null);
    }
  };

  const toggleSelectAll = () => {
    if (!data?.products) return;
    if (selectedProducts.length === data.products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(data.products.map((p: any) => p.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('Nama kategori tidak boleh kosong');
      return;
    }
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName }),
      });
      if (res.ok) {
        const newCategory = await res.json();
        toast.success('Kategori berhasil ditambahkan');
        mutateCategories();
        setFormData({ ...formData, categoryId: newCategory.id });
        setNewCategoryName('');
        setIsCategoryModalOpen(false);
      } else {
        toast.error('Gagal menambahkan kategori');
      }
    } catch {
      toast.error('Terjadi kesalahan');
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Manajemen Produk</h1>
          <p className="text-gray-600 mt-1">Kelola produk dan inventori toko</p>
        </div>
        <div className="flex gap-3">
          {selectedProducts.length > 0 && (
            <button
              onClick={handleMultiDelete}
              className="inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-xl hover:bg-red-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
              title="Hapus produk terpilih"
            >
              <FaTrashAlt className="group-hover:scale-110 transition-transform" />
              Hapus ({selectedProducts.length})
            </button>
          )}
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
          >
            <FaPlus className="group-hover:rotate-90 transition-transform duration-300" />
            Tambah Produk
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100 p-5">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari produk berdasarkan nama, barcode, atau SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
          <div className="relative">
            <FaFilter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 appearance-none bg-white cursor-pointer"
            >
              <option value="">Semua Kategori</option>
              {categories?.categories?.map((cat: any) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat._count?.products || 0})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <th className="py-4 px-4 text-left">
                  <input
                    type="checkbox"
                    checked={data?.products && data.products.length > 0 && selectedProducts.length === data.products.length}
                    onChange={toggleSelectAll}
                    disabled={!data?.products || data.products.length === 0}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200"
                  />
                </th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Produk</th>
                <th className="text-left py-4 px-4 text-sm font-bold text-gray-800">Barcode / SKU</th>
                <th className="text-right py-4 px-4 text-sm font-bold text-gray-800">Harga</th>
                <th className="text-center py-4 px-4 text-sm font-bold text-gray-800">Stok</th>
                <th className="text-center py-4 px-4 text-sm font-bold text-gray-800">Status</th>
                <th className="text-center py-4 px-4 text-sm font-bold text-gray-800">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                      <p className="text-gray-500 font-medium">Memuat data...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <p className="text-red-500 font-medium">Gagal memuat data produk.</p>
                  </td>
                </tr>
              ) : !data?.products || data.products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <FaImage className="text-5xl text-gray-300" />
                      <p className="text-gray-500 font-medium">Tidak ada produk</p>
                      <p className="text-gray-400 text-sm">
                        {debouncedSearch || categoryFilter ? 'Coba ubah filter pencarian' : 'Tambahkan produk pertama Anda'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.products.map((product: any) => (
                  <tr key={product.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="py-4 px-4">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => toggleSelect(product.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center flex-shrink-0">
                            <FaImage className="text-gray-400" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-gray-900">{product.name}</div>
                          {product.category && (
                            <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                              <FaTag className="text-gray-400" />
                              {product.category.name}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-gray-700">{product.barcode || '-'}</div>
                      {product.sku && (
                        <div className="text-xs text-gray-500 mt-0.5">SKU: {product.sku}</div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="font-bold text-gray-900">
                        Rp {product.price.toLocaleString('id-ID')}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Modal: Rp {product.cost.toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="font-semibold text-gray-900">{product.stock}</div>
                      <div className="text-xs text-gray-500">{product.unit}</div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full ${
                        product.stock <= product.minStock
                          ? 'bg-red-100 text-red-700 ring-1 ring-red-200'
                          : 'bg-green-100 text-green-700 ring-1 ring-green-200'
                      }`}>
                        {product.stock <= product.minStock ? 'Stok Menipis' : 'Tersedia'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="relative p-2.5 text-blue-600 hover:bg-blue-100 rounded-xl transition-all hover:scale-110 group/btn"
                          title="Edit produk"
                        >
                          <FaEdit size={16} />
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                            Edit
                          </span>
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="relative p-2.5 text-red-600 hover:bg-red-100 rounded-xl transition-all hover:scale-110 group/btn"
                          title="Hapus produk"
                        >
                          <FaTrash size={16} />
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                            Hapus
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl flex items-center justify-between z-10">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingId ? 'Edit Produk' : 'Tambah Produk Baru'}
                </h2>
                <p className="text-blue-100 text-sm mt-1">
                  {editingId ? 'Perbarui informasi produk' : 'Isi formulir di bawah ini'}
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
              <div className="flex flex-col items-center gap-4 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-300">
                {imagePreview ? (
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden group">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview('');
                        setFormData({ ...formData, image: '' });
                      }}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <FaTrash className="text-white text-xl" />
                    </button>
                  </div>
                ) : (
                  <div className="w-32 h-32 bg-gray-200 rounded-xl flex items-center justify-center">
                    <FaImage className="text-4xl text-gray-400" />
                  </div>
                )}
                
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    <FaUpload />
                    <span>Upload Gambar</span>
                  </div>
                </label>
                <p className="text-xs text-gray-500">Maksimal 2MB (JPG, PNG)</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Produk <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Barcode</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">SKU</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Harga Jual <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Harga Modal <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stok Awal</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stok Minimum</label>
                  <input
                    type="number"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Satuan</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  >
                    <option value="pcs">Pcs</option>
                    <option value="box">Box</option>
                    <option value="kg">Kg</option>
                    <option value="liter">Liter</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori</label>
                  <div className="flex gap-2">
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    >
                      <option value="">Pilih Kategori</option>
                      {categories?.categories?.map((cat: any) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center gap-2"
                      title="Tambah kategori baru"
                    >
                      <FaPlus />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Deskripsi</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                {!editingId && (
                  <button
                    type="button"
                    onClick={clearDraft}
                    className="px-4 py-2.5 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <FaTrash className="inline mr-2" />
                    Hapus Draft
                  </button>
                )}
                <div className="flex-1"></div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 font-medium"
                >
                  <FaSave />
                  {editingId ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Tambah Kategori Baru</h3>
                <button
                  onClick={() => {
                    setIsCategoryModalOpen(false);
                    setNewCategoryName('');
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Kategori <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    placeholder="Contoh: Elektronik, Makanan, dll"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setIsCategoryModalOpen(false);
                      setNewCategoryName('');
                    }}
                    className="flex-1 px-4 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleAddCategory}
                    className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <FaCheck />
                    Tambah
                  </button>
                </div>
              </div>
            </div>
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
                  ? 'Apakah Anda yakin ingin menghapus produk ini?'
                  : `Apakah Anda yakin ingin menghapus ${selectedProducts.length} produk terpilih?`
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