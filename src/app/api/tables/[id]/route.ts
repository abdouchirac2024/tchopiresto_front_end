import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/tables/[id]
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const tableId = Number(id);
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (body.number !== undefined && !Number.isNaN(Number(body.number))) {
      const num = Number(body.number);
      const clash = await prisma.table.findUnique({ where: { number: num } });
      if (clash && clash.id !== tableId) {
        return NextResponse.json(
          { error: `La table n°${num} existe déjà` },
          { status: 409 }
        );
      }
      data.number = num;
    }
    if (body.label !== undefined) data.label = body.label?.trim() || null;
    if (body.seats !== undefined && !Number.isNaN(Number(body.seats))) {
      data.seats = Number(body.seats);
    }
    if (typeof body.status === 'string') data.status = body.status;
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;

    const table = await prisma.table.update({ where: { id: tableId }, data });
    return NextResponse.json(table);
  } catch (error) {
    console.error('Table update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/tables/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const tableId = Number(id);

    const orderCount = await prisma.order.count({ where: { tableId } });
    if (orderCount > 0) {
      // On préserve l'historique : désactivation plutôt que suppression
      await prisma.table.update({ where: { id: tableId }, data: { isActive: false } });
      return NextResponse.json({ success: true, softDeleted: true });
    }

    await prisma.table.delete({ where: { id: tableId } });
    return NextResponse.json({ success: true, softDeleted: false });
  } catch (error) {
    console.error('Table delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
