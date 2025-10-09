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
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        include: {
          user: { select: { name: true, email: true } },
          items: { include: { product: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count(),
    ]);

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    // Basic payload validation
    if (!Array.isArray(data.items) || data.items.length === 0) {
      return NextResponse.json({ error: 'Items tidak boleh kosong' }, { status: 400 });
    }

    const paymentMethod: 'CASH' | 'CARD' = (data.paymentMethod || 'CASH').toUpperCase();
    const normalizedItems = data.items.map((item: any) => {
      const quantity = Number.parseInt(item.quantity as any, 10) || 0;
      const price = Number(item.price) || 0;
      const discount = Number(item.discount) || 0;
      const subtotal = Number.isFinite(item.subtotal) ? Number(item.subtotal) : price * quantity - discount;
      return {
        productId: String(item.productId),
        quantity,
        price,
        discount,
        subtotal,
      };
    });

    const totalAmount = normalizedItems.reduce((sum: number, it: any) => sum + (Number(it.subtotal) || 0), 0);

    // Derive payment values on the server to avoid client mismatch
    let paymentAmount = 0;
    let changeAmount = 0;

    if (paymentMethod === 'CARD') {
      // For card, full amount is charged and no change is expected
      paymentAmount = totalAmount;
      changeAmount = 0;

      if (!data.cardHolderName || !data.cardNumber || !data.cardIssuingBank) {
        return NextResponse.json({ error: 'Detail kartu wajib diisi' }, { status: 400 });
      }
    } else {
      paymentAmount = Number(data.paymentAmount) || 0;
      changeAmount = paymentAmount - totalAmount;
      if (paymentAmount < totalAmount) {
        return NextResponse.json({ error: 'Pembayaran tunai kurang' }, { status: 400 });
      }
    }

    // Generate invoice number
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await prisma.transaction.count({
      where: {
        createdAt: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
        },
      },
    });
    const invoiceNumber = `INV-${dateStr}-${String(count + 1).padStart(4, '0')}`;

    // Create transaction with items in a database transaction
    const transaction = await prisma.$transaction(async (tx) => {
      // Create transaction
      const newTransaction = await tx.transaction.create({
        data: {
          invoiceNumber,
          userId: session.user.id,
          totalAmount,
          paymentAmount,
          changeAmount,
          paymentMethod,
          cardHolderName: paymentMethod === 'CARD' ? (data.cardHolderName || null) : null,
          cardNumber: paymentMethod === 'CARD' ? (data.cardNumber || null) : null,
          cardIssuingBank: paymentMethod === 'CARD' ? (data.cardIssuingBank || null) : null,
          discount: Number(data.discount) || 0,
          tax: Number(data.tax) || 0,
          status: 'COMPLETED',
          notes: data.notes || null,
          items: {
            create: normalizedItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              discount: item.discount,
              subtotal: item.subtotal,
            })),
          },
        },
        include: {
          items: { include: { product: true } },
        },
      });

      // Update product stocks
      for (const item of normalizedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return newTransaction;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
