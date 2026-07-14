import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/admin/stats
export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Today's orders
    const todayOrders = await prisma.order.count({
      where: { createdAt: { gte: today } },
    });

    // Today's revenue
    const todayPayments = await prisma.payment.aggregate({
      where: {
        createdAt: { gte: today },
        status: 'paid',
      },
      _sum: { amount: true },
    });

    // Active orders right now
    const activeOrders = await prisma.order.count({
      where: {
        status: { in: ['pending', 'confirmed', 'preparing', 'ready'] },
      },
    });

    // Today's cancellations
    const todayCancellations = await prisma.order.count({
      where: {
        status: 'cancelled',
        updatedAt: { gte: today },
      },
    });

    // Top products today
    const topProducts = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: { createdAt: { gte: today } },
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    // Enrich with product names
    const productIds = topProducts.map((t) => t.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true },
    });
    const prodMap = new Map(products.map((p) => [p.id, p.name]));

    const topProductsNamed = topProducts.map((t) => ({
      productId: t.productId,
      name: prodMap.get(t.productId) || 'Inconnu',
      totalSold: t._sum.quantity || 0,
    }));

    // Revenue by payment method
    const revenueByMethod = await prisma.payment.groupBy({
      by: ['paymentMethodId'],
      where: {
        createdAt: { gte: today },
        status: 'paid',
      },
      _sum: { amount: true },
    });

    const methods = await prisma.paymentMethod.findMany();
    const methodMap = new Map(methods.map((m) => [m.id, m.label]));

    const revenueBreakdown = revenueByMethod.map((r) => ({
      method: methodMap.get(r.paymentMethodId) || 'Autre',
      amount: r._sum.amount || 0,
    }));

    // Occupied tables
    const occupiedTables = await prisma.table.count({
      where: { status: { not: 'free' } },
    });

    const totalTables = await prisma.table.count({
      where: { isActive: true },
    });

    return NextResponse.json({
      today: {
        orders: todayOrders,
        revenue: todayPayments._sum.amount || 0,
        cancellations: todayCancellations,
        activeOrders,
      },
      tables: {
        occupied: occupiedTables,
        total: totalTables,
      },
      topProducts: topProductsNamed,
      revenueBreakdown,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
