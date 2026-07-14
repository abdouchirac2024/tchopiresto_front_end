import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/orders/:id
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        table: true,
        waiter: { select: { id: true, name: true } },
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true, price: true },
            },
          },
        },
        payments: true,
        statusHistory: {
          include: {
            changedBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Order get error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/orders/:id — Update order (note, waiter, etc.)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await req.json();
    const { note, waiterId } = body;

    const order = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        ...(note !== undefined && { note }),
        ...(waiterId !== undefined && { waiterId: Number(waiterId) }),
      },
      include: {
        table: true,
        items: {
          include: {
            product: { select: { id: true, name: true, image: true } },
          },
        },
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error('Order update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
