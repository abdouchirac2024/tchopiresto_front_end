import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/roles — Rôles avec nb d'utilisateurs et codes de permissions
export async function GET() {
  try {
    const roles = await prisma.role.findMany({
      orderBy: { id: 'asc' },
      include: {
        _count: { select: { users: true } },
        permissions: { include: { permission: { select: { code: true } } } },
      },
    });

    const shaped = roles.map((r) => ({
      id: r.id,
      name: r.name,
      label: r.label,
      userCount: r._count.users,
      permissions: r.permissions.map((rp) => rp.permission.code),
    }));

    return NextResponse.json(shaped);
  } catch (error) {
    console.error('Roles GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
