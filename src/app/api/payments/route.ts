import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/payments
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get('orderId');
  const today = searchParams.get('today');

  const where: any = {};
  if (orderId) where.orderId = Number(orderId);
  if (today === 'true') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    where.createdAt = { gte: start };
  }

  try {
    const payments = await prisma.payment.findMany({
      where,
      include: {
        order: {
          select: { id: true, orderNo: true, tableId: true, total: true },
        },
        paymentMethod: true,
        cashier: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(payments);
  } catch (error) {
    console.error('Payments list error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/payments — Create payment (encaissement)
export async function POST(req: NextRequest) {
  try {
    const { orderId, paymentMethodId, amount, received, cashierId } = await req.json();

    if (!orderId || !paymentMethodId || !amount || !cashierId) {
      return NextResponse.json(
        { error: 'orderId, paymentMethodId, amount et cashierId requis' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } });
    if (!order) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    // Calculate change
    const change = received ? Math.max(0, received - amount) : 0;

    const payment = await prisma.payment.create({
      data: {
        orderId: Number(orderId),
        paymentMethodId: Number(paymentMethodId),
        amount: Number(amount),
        received: received ? Number(received) : null,
        change,
        cashierId: Number(cashierId),
        status: 'paid',
      },
      include: {
        paymentMethod: true,
        cashier: { select: { id: true, name: true } },
      },
    });

    // Update order status to 'paid'
    await prisma.order.update({
      where: { id: Number(orderId) },
      data: {
        status: 'paid',
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: 'paid',
            changedById: Number(cashierId),
          },
        },
      },
    });

    // Update table to billing
    await prisma.table.update({
      where: { id: order.tableId },
      data: { status: 'billing' },
    });

    return NextResponse.json(payment, { status: 201 });
  } catch (error) {
    console.error('Payment error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
