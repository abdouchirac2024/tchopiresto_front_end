import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/printers/[id]
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (body.type === 'kitchen' || body.type === 'receipt') data.type = body.type;
    if (body.ip !== undefined) data.ip = body.ip ? String(body.ip).trim() : null;
    if (body.port !== undefined) data.port = body.port ? Number(body.port) : null;
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;

    const printer = await prisma.printer.update({ where: { id: Number(id) }, data });
    return NextResponse.json(printer);
  } catch (error) {
    console.error('Printer update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/printers/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    await prisma.printer.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Printer delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
