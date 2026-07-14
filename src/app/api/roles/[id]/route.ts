import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/roles/[id] — Remplace l'ensemble des permissions d'un rôle
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const roleId = Number(id);
    const body = await req.json();

    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      return NextResponse.json({ error: 'Rôle introuvable' }, { status: 404 });
    }
    // Sécurité : le rôle admin garde toujours tous les droits (évite le verrouillage)
    if (role.name === 'admin') {
      return NextResponse.json(
        { error: 'Les permissions du rôle Administrateur ne peuvent pas être modifiées.' },
        { status: 403 }
      );
    }

    const codes: string[] = Array.isArray(body.permissions) ? body.permissions : [];
    const perms = await prisma.permission.findMany({ where: { code: { in: codes } } });

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      prisma.rolePermission.createMany({
        data: perms.map((p) => ({ roleId, permissionId: p.id })),
      }),
    ]);

    return NextResponse.json({ success: true, permissions: perms.map((p) => p.code) });
  } catch (error) {
    console.error('Role update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
