import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/coupons/[id]
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const couponId = Number(id);
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (typeof body.code === 'string' && body.code.trim()) {
      const code = body.code.trim().toUpperCase();
      const clash = await prisma.coupon.findUnique({ where: { code } });
      if (clash && clash.id !== couponId) {
        return NextResponse.json({ error: 'Ce code existe déjà' }, { status: 409 });
      }
      data.code = code;
    }
    if (body.type === 'percentage' || body.type === 'fixed') data.type = body.type;
    if (body.value !== undefined && !Number.isNaN(Number(body.value))) data.value = Number(body.value);
    if (body.minOrder !== undefined) data.minOrder = body.minOrder ? Number(body.minOrder) : null;
    if (body.maxUses !== undefined) data.maxUses = body.maxUses ? Number(body.maxUses) : null;
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
    if (body.startsAt !== undefined) data.startsAt = body.startsAt ? new Date(body.startsAt) : null;
    if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    const coupon = await prisma.coupon.update({ where: { id: couponId }, data });
    return NextResponse.json(coupon);
  } catch (error) {
    console.error('Coupon update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/coupons/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    await prisma.coupon.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Coupon delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
