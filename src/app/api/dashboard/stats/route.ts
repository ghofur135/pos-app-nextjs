import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalProducts, todayTransactions, todayRevenue, lowStockProducts] = await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.transaction.count({
        where: {
          createdAt: { gte: today },
          status: 'COMPLETED',
        },
      }),
      prisma.transaction.aggregate({
        where: {
          createdAt: { gte: today },
          status: 'COMPLETED',
        },
        _sum: { totalAmount: true },
      }),
      prisma.product.count({
        where: {
          stock: { lte: prisma.product.fields.minStock },
          isActive: true,
        },
      }),
    ]);

    return NextResponse.json({
      totalProducts,
      todayTransactions,
      todayRevenue: todayRevenue._sum.totalAmount || 0,
      lowStockProducts,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
