import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

const SELECT = {
  id: true,
  name: true,
  username: true,
  pin: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  role: { select: { id: true, name: true, label: true } },
} as const;

// PATCH /api/admin/users/[id]
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const userId = Number(id);
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (typeof body.username === 'string' && body.username.trim()) {
      const username = body.username.trim().toLowerCase();
      const clash = await prisma.user.findUnique({ where: { username } });
      if (clash && clash.id !== userId) {
        return NextResponse.json({ error: 'Cet identifiant est déjà utilisé' }, { status: 409 });
      }
      data.username = username;
    }
    if (body.roleId !== undefined) data.roleId = Number(body.roleId);
    if (body.pin !== undefined) data.pin = body.pin ? String(body.pin).trim() : null;
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
    if (body.password) {
      if (String(body.password).length < 4) {
        return NextResponse.json(
          { error: 'Le mot de passe doit contenir au moins 4 caractères' },
          { status: 400 }
        );
      }
      data.passwordHash = await hashPassword(body.password);
    }

    const user = await prisma.user.update({ where: { id: userId }, data, select: SELECT });
    return NextResponse.json(user);
  } catch (error) {
    console.error('User update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/admin/users/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const userId = Number(id);

    // Un utilisateur lié à des commandes/paiements est désactivé (préserve l'historique)
    const [orderCount, paymentCount] = await Promise.all([
      prisma.order.count({ where: { waiterId: userId } }),
      prisma.payment.count({ where: { cashierId: userId } }),
    ]);

    if (orderCount > 0 || paymentCount > 0) {
      await prisma.user.update({ where: { id: userId }, data: { isActive: false } });
      return NextResponse.json({ success: true, softDeleted: true });
    }

    await prisma.user.delete({ where: { id: userId } });
    return NextResponse.json({ success: true, softDeleted: false });
  } catch (error) {
    console.error('User delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
