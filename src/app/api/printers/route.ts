import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/printers
export async function GET() {
  try {
    const printers = await prisma.printer.findMany({ orderBy: { id: 'asc' } });
    return NextResponse.json(printers);
  } catch (error) {
    console.error('Printers GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/printers — Ajouter une imprimante
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name: string = (body.name ?? '').trim();
    const type: string = body.type;

    if (!name) return NextResponse.json({ error: 'Le nom est obligatoire' }, { status: 400 });
    if (type !== 'kitchen' && type !== 'receipt') {
      return NextResponse.json({ error: 'Type invalide' }, { status: 400 });
    }

    const printer = await prisma.printer.create({
      data: {
        name,
        type,
        ip: body.ip ? String(body.ip).trim() : null,
        port: body.port ? Number(body.port) : null,
        isActive: body.isActive ?? true,
      },
    });
    return NextResponse.json(printer, { status: 201 });
  } catch (error) {
    console.error('Printer create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
