'use client';

import { useState, useEffect, useCallback } from 'react';
import useSWR from 'swr';
import { FaBarcode, FaTrash, FaShoppingCart, FaSearch, FaPlus, FaMinus, FaMoneyBillWave, FaFilter } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useDebounce } from '@uidotdev/usehooks';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface CartItem {
  productId: string;
  name: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
  subtotal: number;
}

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [payment, setPayment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cardHolderName, setCardHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardIssuingBank, setCardIssuingBank] = useState('');

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const queryParams = new URLSearchParams();
  queryParams.append('page', page.toString());
  queryParams.append('limit', limit.toString());
  queryParams.append('sortBy', 'name');
  queryParams.append('sortOrder', 'asc');
  if (debouncedSearchQuery) {
    queryParams.append('search', debouncedSearchQuery);
  }
  if (categoryFilter) {
    queryParams.append('categoryId', categoryFilter);
  }

  const { data: productsData, isLoading } = useSWR(`/api/products?${queryParams.toString()}`, fetcher);
  const { data: categoriesData } = useSWR('/api/categories', fetcher);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const total = subtotal;
  const change = parseFloat(payment || '0') - total;

  const isCardInvalid = paymentMethod === 'CARD' && (!cardHolderName || !cardNumber || !cardIssuingBank);
  const isCashInvalid = paymentMethod === 'CASH' && change < 0;

  const addToCart = useCallback((product: any) => {
    const existing = cart.find((item) => item.productId === product.id);

    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
            : item
        )
      );
    } else {
      if (product.stock < 1) {
        toast.error('Stok habis');
        return;
      }
      setCart([
        ...cart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image: product.image,
          quantity: 1,
          subtotal: product.price,
        },
      ]);
    }
    toast.success(`${product.name} ditambahkan`);
  }, [cart]);

  // Auto-add to cart on successful scan (single search result that is likely a barcode)
  useEffect(() => {
    const isBarcode = /^[0-9]{8,}$/.test(debouncedSearchQuery);

    if (isBarcode && productsData?.products?.length === 1) {
      const product = productsData.products[0];
      addToCart(product);
      setSearchQuery(''); // Clear search query after adding
    }
  }, [debouncedSearchQuery, productsData, addToCart]);

  const updateQuantity = (productId: string, quantity: number) => {
    const itemInCart = cart.find(item => item.productId === productId);
    if (!itemInCart) return;

    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }

    if (quantity > itemInCart.stock) {
      toast.error('Stok tidak mencukupi');
      return;
    }

    setCart(
      cart.map((item) =>
        item.productId === productId
          ? { ...item, quantity, subtotal: quantity * item.price }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Keranjang kosong');
      return;
    }

    if (paymentMethod === 'CASH' && parseFloat(payment) < total) {
      toast.error('Pembayaran tunai kurang');
      return;
    }

    if (paymentMethod === 'CARD' && (!cardHolderName || !cardNumber || !cardIssuingBank)) {
      toast.error('Lengkapi semua detail kartu');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity, price: item.price, subtotal: item.subtotal })),
          totalAmount: total,
          paymentAmount: paymentMethod === 'CARD' ? total : parseFloat(payment),
          changeAmount: paymentMethod === 'CARD' ? 0 : change,
          paymentMethod,
          cardHolderName,
          cardNumber,
          cardIssuingBank,
          discount: 0,
          tax: 0,
        }),
      });
      if (res.ok) {
        const transaction = await res.json();
        toast.success(`Transaksi berhasil! Invoice: ${transaction.invoiceNumber}`);
        setCart([]);
        setPayment('');
        setPaymentMethod('CASH');
        setCardHolderName('');
        setCardNumber('');
        setCardIssuingBank('');
      } else {
        toast.error('Transaksi gagal');
      }
    } catch (error) {
      toast.error('Terjadi kesalahan');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLimit(Number(e.target.value));
    setPage(1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-100px)]">
      {/* Left: Products Grid */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="bg-white rounded-2xl shadow-md p-4 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Scan atau ketik nama produk..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900"
            />
          </div>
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
              {categoriesData?.categories?.map((cat: any) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 mt-4 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-md border border-gray-100 p-3 animate-pulse">
                  <div className="w-full h-24 bg-gray-200 rounded-lg"></div>
                  <div className="mt-2 h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="mt-1 h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : productsData?.products?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {productsData.products.map((product: any) => (
                <div key={product.id} onClick={() => addToCart(product)} className="bg-white rounded-2xl shadow-md border border-gray-100 p-3 cursor-pointer hover:shadow-xl hover:scale-105 transition-all group">
                  <div className="relative w-full h-24 rounded-lg overflow-hidden bg-gray-100">
                    {product.image ? (
                      <Image src={product.image} alt={product.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <FaShoppingCart className="text-gray-400 text-3xl" />
                      </div>
                    )}
                    <div className="absolute top-1 right-1 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full">Stok: {product.stock}</div>
                  </div>
                  <h3 className="mt-2 font-semibold text-gray-800 text-sm truncate group-hover:text-blue-600">{product.name}</h3>
                  <p className="text-lg font-bold text-gray-900">Rp {product.price.toLocaleString('id-ID')}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">Tidak ada produk ditemukan.</div>
          )}
        </div>

        {productsData && productsData.totalPages > 1 && (
          <div className="flex justify-between items-center gap-4 p-4 mt-4 bg-white rounded-2xl shadow-md border border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Item per hal:</span>
              <select
                value={limit}
                onChange={handleLimitChange}
                className="px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={40}>40</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page <= 1} className="px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 text-sm">Sebelumnya</button>
              <span className="text-sm font-medium">Halaman {productsData.page} dari {productsData.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= productsData.totalPages} className="px-3 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 text-sm">Berikutnya</button>
            </div>
          </div>
        )}
      </div>

      {/* Right: Cart & Checkout */}
      <div className="lg:col-span-5 bg-white rounded-2xl shadow-md border border-gray-100 flex flex-col h-full">
        <div className="p-4 border-b-2 border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3"><FaShoppingCart /> Keranjang</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-gray-500">Keranjang masih kosong</div>
          ) : (
            cart.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {item.image ? <Image src={item.image} alt={item.name} fill className="object-cover" /> : <FaShoppingCart className="text-gray-400 text-2xl m-auto" />}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">{item.name}</div>
                  <div className="text-sm text-blue-600 font-bold">Rp {item.price.toLocaleString('id-ID')}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 font-bold">-</button>
                  <span className="w-10 text-center font-semibold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 font-bold">+</button>
                </div>
                <button onClick={() => removeFromCart(item.productId)} className="p-2 text-red-500 hover:bg-red-100 rounded-full"><FaTrash /></button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t-2 border-gray-100 space-y-4 bg-slate-50 rounded-b-2xl">
          <div className="flex justify-between text-lg font-semibold text-gray-800">
            <span>Subtotal</span>
            <span>Rp {subtotal.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between text-2xl font-bold text-blue-600">
            <span>TOTAL</span>
            <span>Rp {total.toLocaleString('id-ID')}</span>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Metode Pembayaran</label>
            <div className="flex gap-3">
              <button onClick={() => setPaymentMethod('CASH')} className={`flex-1 py-2.5 rounded-lg border-2 transition-all ${paymentMethod === 'CASH' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>Tunai</button>
              <button onClick={() => setPaymentMethod('CARD')} className={`flex-1 py-2.5 rounded-lg border-2 transition-all ${paymentMethod === 'CARD' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>Kartu</button>
            </div>
          </div>

          {paymentMethod === 'CASH' ? (
            <>
              <div className="relative">
                <FaMoneyBillWave className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                  min="0"
                  placeholder="Jumlah bayar"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-lg font-semibold focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {payment && (
                <div className="flex justify-between text-lg font-semibold">
                  <span>Kembalian</span>
                  <span className={change >= 0 ? 'text-green-600' : 'text-red-600'}>Rp {Math.max(0, change).toLocaleString('id-ID')}</span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 animate-fade-in">
              <input type="text" value={cardHolderName} onChange={(e) => setCardHolderName(e.target.value)} placeholder="Nama Pemegang Kartu" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" required />
              <input type="text" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="Nomor Kartu" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" required />
              <input type="text" value={cardIssuingBank} onChange={(e) => setCardIssuingBank(e.target.value)} placeholder="Bank Penerbit" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500" required />
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isProcessing || isCashInvalid || isCardInvalid}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl text-lg font-bold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'MEMPROSES...' : 'BAYAR'}
          </button>
        </div>
      </div>
    </div>
  );
}
