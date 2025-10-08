'use client';

import { useState, useEffect } from 'react';
import { FaBarcode, FaTrash, FaShoppingCart } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcode, setBarcode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [payment, setPayment] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const total = subtotal - discount;
  const change = parseFloat(payment || '0') - total;

  useEffect(() => {
    if (showScanner) {
      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(
        (decodedText) => {
          setBarcode(decodedText);
          handleSearchProduct(decodedText);
          scanner.clear();
          setShowScanner(false);
        },
        (error) => {
          // Ignore errors
        }
      );

      return () => {
        scanner.clear();
      };
    }
  }, [showScanner]);

  const handleSearchProduct = async (searchBarcode: string) => {
    try {
      const res = await fetch(`/api/products?search=${searchBarcode}&limit=1`);
      const data = await res.json();

      if (data.products && data.products.length > 0) {
        const product = data.products[0];
        addToCart(product);
        setBarcode('');
      } else {
        toast.error('Produk tidak ditemukan');
      }
    } catch (error) {
      toast.error('Gagal mencari produk');
    }
  };

  const addToCart = (product: any) => {
    const existing = cart.find((item) => item.productId === product.id);

    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price,
              }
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
          quantity: 1,
          subtotal: product.price,
        },
      ]);
    }
    toast.success(`${product.name} ditambahkan`);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId);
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

    if (parseFloat(payment) < total) {
      toast.error('Pembayaran kurang');
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            discount: 0,
            subtotal: item.subtotal,
          })),
          totalAmount: total,
          paymentAmount: parseFloat(payment),
          changeAmount: change,
          discount,
          tax: 0,
        }),
      });

      if (res.ok) {
        const transaction = await res.json();
        toast.success(`Transaksi berhasil! Invoice: ${transaction.invoiceNumber}`);
        
        // Reset
        setCart([]);
        setDiscount(0);
        setPayment('');
        
        // Print receipt (optional)
        printReceipt(transaction);
      } else {
        toast.error('Transaksi gagal');
      }
    } catch (error) {
      toast.error('Terjadi kesalahan');
    } finally {
      setIsProcessing(false);
    }
  };

  const printReceipt = (transaction: any) => {
    const printWindow = window.open('', '', 'width=300,height=600');
    if (!printWindow) return;

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Struk - ${transaction.invoiceNumber}</title>
        <style>
          body { font-family: monospace; font-size: 12px; margin: 20px; }
          .header { text-align: center; margin-bottom: 10px; }
          .divider { border-top: 1px dashed #000; margin: 10px 0; }
          .row { display: flex; justify-content: space-between; margin: 5px 0; }
          .total { font-weight: bold; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>POS SYSTEM</h2>
          <p>${transaction.invoiceNumber}</p>
          <p>${new Date(transaction.createdAt).toLocaleString('id-ID')}</p>
        </div>
        <div class="divider"></div>
        ${transaction.items.map((item: any) => `
          <div class="row">
            <span>${item.product.name} x${item.quantity}</span>
            <span>Rp ${item.subtotal.toLocaleString('id-ID')}</span>
          </div>
        `).join('')}
        <div class="divider"></div>
        <div class="row">
          <span>Subtotal:</span>
          <span>Rp ${transaction.totalAmount.toLocaleString('id-ID')}</span>
        </div>
        <div class="row total">
          <span>TOTAL:</span>
          <span>Rp ${transaction.totalAmount.toLocaleString('id-ID')}</span>
        </div>
        <div class="row">
          <span>Bayar:</span>
          <span>Rp ${transaction.paymentAmount.toLocaleString('id-ID')}</span>
        </div>
        <div class="row">
          <span>Kembali:</span>
          <span>Rp ${transaction.changeAmount.toLocaleString('id-ID')}</span>
        </div>
        <div class="divider"></div>
        <div class="header">
          <p>Terima Kasih!</p>
        </div>
        <script>window.print(); window.close();</script>
      </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4">
      {/* Left: Products & Cart */}
      <div className="flex-1 space-y-4">
        {/* Barcode Scanner */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSearchProduct(barcode);
                }
              }}
              placeholder="Scan atau ketik barcode/nama produk..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              onClick={() => setShowScanner(!showScanner)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <FaBarcode size={20} />
            </button>
          </div>

          {showScanner && (
            <div className="mt-4">
              <div id="qr-reader" className="w-full"></div>
              <button
                onClick={() => setShowScanner(false)}
                className="mt-2 w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Tutup Scanner
              </button>
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="bg-white rounded-lg shadow flex-1 flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FaShoppingCart /> Keranjang ({cart.length})
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Keranjang kosong</p>
            ) : (
              cart.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-gray-600">
                      Rp {item.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="w-12 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                  <div className="w-24 text-right font-medium">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </div>
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right: Checkout */}
      <div className="w-full lg:w-96 bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-xl font-bold">Pembayaran</h2>

        <div className="space-y-3">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal:</span>
            <span>Rp {subtotal.toLocaleString('id-ID')}</span>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Diskon:</label>
            <input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="pt-2 border-t">
            <div className="flex justify-between text-xl font-bold">
              <span>TOTAL:</span>
              <span>Rp {total.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Jumlah Bayar:</label>
            <input
              type="number"
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg font-semibold"
            />
          </div>

          {payment && (
            <div className="flex justify-between text-lg">
              <span>Kembalian:</span>
              <span className={change >= 0 ? 'text-green-600' : 'text-red-600'}>
                Rp {Math.max(0, change).toLocaleString('id-ID')}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={handleCheckout}
          disabled={cart.length === 0 || isProcessing || change < 0}
          className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? 'Memproses...' : 'BAYAR'}
        </button>
      </div>
    </div>
  );
}
