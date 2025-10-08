import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {};

    if (type) {
      where.type = type;
    }

    const [mutations, total] = await Promise.all([
      prisma.stockMutation.findMany({
        where,
        include: {
          product: true,
          user: { select: { name: true, email: true } },
          supplier: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.stockMutation.count({ where }),
    ]);

    return NextResponse.json({
      mutations,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Get stock mutations error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !['ADMIN', 'OPERATOR'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    // Create mutation and update product stock in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const mutation = await tx.stockMutation.create({
        data: {
          productId: data.productId,
          type: data.type,
          quantity: parseInt(data.quantity),
          userId: session.user.id,
          supplierId: data.supplierId || null,
          notes: data.notes || null,
          referenceNo: data.referenceNo || null,
        },
        include: {
          product: true,
          supplier: true,
        },
      });

      // Update product stock
      const stockChange = data.type === 'IN' ? parseInt(data.quantity) : -parseInt(data.quantity);
      await tx.product.update({
        where: { id: data.productId },
        data: { stock: { increment: stockChange } },
      });

      return mutation;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Create stock mutation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
