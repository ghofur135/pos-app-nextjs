'use client';

import { signIn } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaStore, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaShoppingCart, FaChartLine, FaUsers, FaSpinner } from 'react-icons/fa';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setLoadingProgress(0);

    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + 10;
      });
    }, 150);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      setLoadingProgress(100);

      if (result?.error) {
        setError(result.error);
        clearInterval(progressInterval);
      } else if (result?.ok) {
        setTimeout(() => {
          router.push('/dashboard');
          router.refresh();
        }, 500);
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
      clearInterval(progressInterval);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
        setLoadingProgress(0);
        clearInterval(progressInterval);
      }, 500);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div suppressHydrationWarning className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1715635845679-f44947f29383?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)',
        }}
      />
      
      {/* Dark Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-purple-900/75 to-indigo-900/80" />
      
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-white rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left Side - Welcome Section */}
        <div className="hidden lg:block text-white space-y-8 px-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-white/20 backdrop-blur-lg p-4 rounded-2xl shadow-2xl">
                <FaStore className="text-white text-5xl" />
              </div>
              <div>
                <h1 className="text-5xl font-bold tracking-tight">POS System</h1>
                <p className="text-xl text-white/90 mt-1">Point of Sale Management</p>
              </div>
            </div>
            
            <h2 className="text-4xl font-bold leading-tight">
              Selamat Datang di <br />
              <span className="text-yellow-300">Sistem Manajemen Penjualan</span>
            </h2>
            
            <p className="text-lg text-white/90 leading-relaxed">
              Kelola bisnis retail Anda dengan mudah dan efisien. Sistem POS modern yang membantu Anda mengelola produk, stok, transaksi, dan laporan penjualan dalam satu platform terintegrasi.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4 mt-12">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-xl">
              <div className="bg-white/20 p-3 rounded-lg">
                <FaShoppingCart className="text-3xl" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Manajemen Transaksi</h3>
                <p className="text-white/80 text-sm">Proses penjualan cepat dan akurat</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-xl">
              <div className="bg-white/20 p-3 rounded-lg">
                <FaChartLine className="text-3xl" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Laporan Real-time</h3>
                <p className="text-white/80 text-sm">Pantau performa bisnis setiap saat</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-xl">
              <div className="bg-white/20 p-3 rounded-lg">
                <FaUsers className="text-3xl" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Multi User & Role</h3>
                <p className="text-white/80 text-sm">Kelola akses tim dengan aman</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form with Glass Effect */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-lg rounded-2xl mb-4 shadow-2xl">
              <FaStore className="text-white text-4xl" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">POS System</h1>
            <p className="text-white/90">Silakan login untuk melanjutkan</p>
          </div>

          {/* Glass Morphism Card */}
          <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Login ke Akun Anda</h2>
              <p className="text-white/80">Masukkan kredensial untuk melanjutkan</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-500/20 backdrop-blur-sm border border-red-300/30 text-white px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-white mb-2">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaEnvelope className="text-white/60" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-12 pr-4 py-3.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                    placeholder="email@example.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-white mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaLock className="text-white/60" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-12 pr-12 py-3.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-white/50 focus:border-transparent transition-all"
                    placeholder="••••••••"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/60 hover:text-white transition-colors"
                    disabled={isLoading}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-white text-purple-600 py-3.5 px-4 rounded-xl hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent transition-all font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {isLoading ? 'Memproses...' : 'Login Sekarang'}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 pt-6 border-t border-white/20">
              <p className="text-xs text-white/80 text-center mb-3 font-medium">Demo Credentials:</p>
              <div className="space-y-2 text-xs">
                <div className="bg-white/10 backdrop-blur-sm p-2.5 rounded-lg text-white/90">
                  <span className="font-semibold text-yellow-300">Admin:</span> admin@pos.com / admin123
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-2.5 rounded-lg text-white/90">
                  <span className="font-semibold text-yellow-300">Operator:</span> operator@pos.com / operator123
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-2.5 rounded-lg text-white/90">
                  <span className="font-semibold text-yellow-300">Kasir:</span> kasir@pos.com / kasir123
                </div>
              </div>
            </div>

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/95 via-purple-900/95 to-pink-900/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center z-50">
                <div className="text-center space-y-6 px-8">
                  {/* Spinner Icon */}
                  <div className="flex justify-center">
                    <FaSpinner className="text-6xl text-white animate-spin" />
                  </div>

                  {/* Loading Text */}
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">Sedang membuka aplikasi POS</h3>
                    <p className="text-white/80 text-sm">Mohon tunggu sebentar...</p>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full max-w-xs mx-auto space-y-2">
                    <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-500 h-full rounded-full transition-all duration-300 ease-out shadow-lg"
                        style={{ width: `${loadingProgress}%` }}
                      />
                    </div>
                    <p className="text-center text-white/70 text-xs font-medium">{loadingProgress}%</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <p className="text-center text-sm text-white/90 mt-6 font-medium">
            © 2025 POS App by <span className="font-bold text-yellow-300">TeknoWiz Indonesia</span>. All Rights Reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
