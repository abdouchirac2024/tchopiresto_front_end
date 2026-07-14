import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/manager/analytics?days=7
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const days = Math.min(Math.max(Number(searchParams.get('days')) || 7, 1), 90);

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));

    // Paiements encaissés sur la période
    const payments = await prisma.payment.findMany({
      where: { status: 'paid', createdAt: { gte: start } },
      select: { amount: true, createdAt: true, paymentMethodId: true },
    });

    // Commandes sur la période
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: start } },
      select: { id: true, status: true, createdAt: true },
    });

    // Série journalière (revenus + nb commandes)
    const dayKey = (d: Date) => d.toISOString().slice(0, 10);
    const series: { date: string; revenue: number; orders: number }[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      series.push({ date: dayKey(d), revenue: 0, orders: 0 });
    }
    const byDate = new Map(series.map((s) => [s.date, s]));
    for (const p of payments) {
      const s = byDate.get(dayKey(p.createdAt));
      if (s) s.revenue += p.amount;
    }
    for (const o of orders) {
      const s = byDate.get(dayKey(o.createdAt));
      if (s) s.orders += 1;
    }

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const paidOrders = orders.filter((o) => ['paid', 'completed'].includes(o.status)).length;
    const avgOrderValue = paidOrders > 0 ? totalRevenue / paidOrders : 0;
    const bestDay = [...series].sort((a, b) => b.revenue - a.revenue)[0] ?? null;

    // Répartition des statuts de commande
    const statusCounts: Record<string, number> = {};
    for (const o of orders) statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;

    // Top produits sur la période
    const topItems = await prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { createdAt: { gte: start } } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 6,
    });
    const products = await prisma.product.findMany({
      where: { id: { in: topItems.map((t) => t.productId) } },
      select: { id: true, name: true },
    });
    const prodMap = new Map(products.map((p) => [p.id, p.name]));
    const topProducts = topItems.map((t) => ({
      name: prodMap.get(t.productId) || 'Inconnu',
      totalSold: t._sum.quantity || 0,
    }));

    // Revenus par moyen de paiement
    const methods = await prisma.paymentMethod.findMany();
    const methodMap = new Map(methods.map((m) => [m.id, m.label]));
    const methodTotals = new Map<number, number>();
    for (const p of payments) {
      methodTotals.set(p.paymentMethodId, (methodTotals.get(p.paymentMethodId) || 0) + p.amount);
    }
    const revenueBreakdown = [...methodTotals.entries()]
      .map(([mid, amount]) => ({ method: methodMap.get(mid) || 'Autre', amount }))
      .sort((a, b) => b.amount - a.amount);

    return NextResponse.json({
      days,
      series,
      totals: {
        revenue: totalRevenue,
        orders: orders.length,
        paidOrders,
        avgOrderValue,
      },
      bestDay,
      statusCounts,
      topProducts,
      revenueBreakdown,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
