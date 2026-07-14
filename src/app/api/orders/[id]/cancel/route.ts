import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canRoleCancel } from '@/lib/order-rules';

// POST /api/orders/:id/cancel
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const { reason, reasonCode, cancelledById, role } = await req.json();

    if (!reason && !reasonCode) {
      return NextResponse.json(
        { error: 'Un motif d\'annulation est obligatoire (RG-06)' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 });
    }

    // Check cancellation permission (RG-02 to RG-05)
    const userRole = role || 'client';
    if (!canRoleCancel(userRole, order.status)) {
      return NextResponse.json(
        {
          error: `Le rôle "${userRole}" ne peut pas annuler une commande à l'état "${order.status}"`,
          hint: order.status === 'paid'
            ? 'Une commande payée ne peut pas être annulée. Veuillez effectuer un remboursement.'
            : 'Seul un manager ou administrateur peut annuler à ce stade.',
        },
        { status: 403 }
      );
    }

    // Cancel the order
    const cancelled = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        status: 'cancelled',
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: 'cancelled',
            changedById: cancelledById || 1,
            reason: reason || reasonCode,
          },
        },
      },
    });

    // Audit log (RG-07)
    await prisma.auditLog.create({
      data: {
        userId: cancelledById || 1,
        action: 'order.cancel',
        entity: 'Order',
        entityId: Number(id),
        details: JSON.stringify({
          previousStatus: order.status,
          reason: reason || reasonCode,
          total: order.total,
        }),
      },
    });

    // Free the table if no other active orders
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

    return NextResponse.json(cancelled);
  } catch (error) {
    console.error('Cancel error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
