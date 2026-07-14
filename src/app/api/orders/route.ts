import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateOrderNo } from '@/lib/utils';

// GET /api/orders — List orders (with optional filters)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const tableId = searchParams.get('tableId');

  const where: any = {};
  if (status) where.status = status;
  if (tableId) where.tableId = Number(tableId);

  try {
    const orders = await prisma.order.findMany({
      where,
      include: {
        table: { select: { id: true, number: true, label: true } },
        waiter: { select: { id: true, name: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, image: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Orders list error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/orders — Create a new order
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tableId, items, note, waiterId } = body;

    if (!tableId || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'tableId et items sont requis' },
        { status: 400 }
      );
    }

    // Fetch products to lock prices (RG-10)
    const productIds = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    // Calculate totals
    let subtotal = 0;
    const orderItems = items.map((item: any) => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Produit ${item.productId} introuvable`);

      const optionsPrice = item.options
        ? item.options.reduce((s: number, o: any) => s + (o.price || 0), 0)
        : 0;
      const unitPrice = product.price + optionsPrice;
      subtotal += unitPrice * item.quantity;

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        note: item.note || null,
        options: item.options ? JSON.stringify(item.options) : null,
        status: 'pending',
      };
    });

    // Get tax rate
    const restaurant = await prisma.restaurant.findFirst();
    const taxRate = restaurant?.taxRate || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNo: generateOrderNo(),
        tableId: Number(tableId),
        waiterId: waiterId ? Number(waiterId) : null,
        status: 'pending',
        subtotal,
        taxAmount,
        total,
        note: note || null,
        items: {
          create: orderItems,
        },
        statusHistory: {
          create: {
            fromStatus: 'draft',
            toStatus: 'pending',
            changedById: waiterId || 1, // fallback to admin
          },
        },
      },
      include: {
        table: { select: { id: true, number: true, label: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, image: true } },
          },
        },
      },
    });

    // Update table status
    await prisma.table.update({
      where: { id: Number(tableId) },
      data: { status: 'occupied' },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Order create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
