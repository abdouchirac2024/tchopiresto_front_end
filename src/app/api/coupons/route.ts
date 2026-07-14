import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/coupons — Liste des coupons / promotions
export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(coupons);
  } catch (error) {
    console.error('Coupons GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/coupons — Créer un coupon
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code: string = (body.code ?? '').trim().toUpperCase();
    const type: string = body.type;
    const value = Number(body.value);

    if (!code) return NextResponse.json({ error: 'Le code est obligatoire' }, { status: 400 });
    if (type !== 'percentage' && type !== 'fixed') {
      return NextResponse.json({ error: 'Type invalide' }, { status: 400 });
    }
    if (Number.isNaN(value) || value <= 0) {
      return NextResponse.json({ error: 'La valeur doit être positive' }, { status: 400 });
    }
    if (type === 'percentage' && value > 100) {
      return NextResponse.json({ error: 'Un pourcentage ne peut dépasser 100 %' }, { status: 400 });
    }

    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json({ error: 'Ce code existe déjà' }, { status: 409 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        type,
        value,
        minOrder: body.minOrder ? Number(body.minOrder) : null,
        maxUses: body.maxUses ? Number(body.maxUses) : null,
        isActive: body.isActive ?? true,
        startsAt: body.startsAt ? new Date(body.startsAt) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      },
    });

    return NextResponse.json(coupon, { status: 201 });
  } catch (error) {
    console.error('Coupon create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
