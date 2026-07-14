import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canTransition } from '@/lib/order-rules';

// PATCH /api/orders/:id/status
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const { status, changedById, reason } = await req.json();

    if (!status) {
      return NextResponse.json({ error: 'Statut requis' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    // Validate transition (RG-01)
    if (!canTransition(order.status, status)) {
      return NextResponse.json(
        { error: `Transition invalide : ${order.status} → ${status}` },
        { status: 400 }
      );
    }

    // Update order
    const updated = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        status,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: status,
            changedById: changedById || 1,
            reason: reason || null,
          },
        },
      },
      include: {
        table: true,
        items: {
          include: {
            product: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Update table status based on order state
    if (status === 'served') {
      await prisma.table.update({
        where: { id: order.tableId },
        data: { status: 'billing' },
      });
    } else if (status === 'completed' || status === 'cancelled') {
      // Check if other active orders on this table
      const activeOrders = await prisma.order.count({
        where: {
          tableId: order.tableId,
          id: { not: Number(id) },
          status: { notIn: ['completed', 'cancelled', 'refunded'] },
        },
      });
      if (activeOrders === 0) {
        await prisma.table.update({
          where: { id: order.tableId },
          data: { status: 'free' },
        });
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
