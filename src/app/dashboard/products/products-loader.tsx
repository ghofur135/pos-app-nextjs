'use client';

import dynamic from 'next/dynamic';

const ProductsClientPage = dynamic(
  () => import('./products-client'),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="h-9 w-64 bg-gray-200 rounded-md animate-pulse"></div>
            <div className="h-5 w-48 bg-gray-200 rounded-md mt-2 animate-pulse"></div>
          </div>
          <div className="h-12 w-40 bg-gray-200 rounded-xl animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
          <div className="h-20 bg-gray-200 rounded-2xl animate-pulse"></div>
        </div>
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 h-96 animate-pulse"></div>
      </div>
    ),
  }
);

export default function ProductsPageLoader() {
  return <ProductsClientPage />;
}
