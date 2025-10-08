'use client';

import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TransactionsPage() {
  const { data: transactions } = useSWR('/api/transactions?limit=50', fetcher);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Riwayat Transaksi</h1>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Invoice</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tanggal</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Kasir</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {!transactions ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">Loading...</td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-500">
                    Belum ada transaksi
                  </td>
                </tr>
              ) : (
                transactions.map((transaction: any) => (
                  <tr key={transaction.id} className="border-t hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium">{transaction.invoiceNumber}</td>
                    <td className="py-3 px-4 text-sm">
                      {new Date(transaction.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-sm">{transaction.user.name}</td>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
