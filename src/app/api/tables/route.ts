import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/tables
export async function GET() {
  try {
    const tables = await prisma.table.findMany({
      where: { isActive: true },
      include: {
        orders: {
          where: { status: { notIn: ['completed', 'cancelled', 'refunded'] } },
          select: { id: true, orderNo: true, status: true, total: true },
        },
      },
      orderBy: { number: 'asc' },
    });

    return NextResponse.json(tables);
  } catch (error) {
    console.error('Tables error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/tables — Create table
export async function POST(req: NextRequest) {
  try {
    const { number, label, seats } = await req.json();
    const num = Number(number);

    if (Number.isNaN(num) || num < 1) {
      return NextResponse.json({ error: 'Numéro de table invalide' }, { status: 400 });
    }

    const existing = await prisma.table.findUnique({ where: { number: num } });
    if (existing) {
      return NextResponse.json({ error: `La table n°${num} existe déjà` }, { status: 409 });
    }

    const table = await prisma.table.create({
      data: {
        number: num,
        label: label || null,
        seats: seats || 4,
      },
    });

    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    console.error('Table create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
