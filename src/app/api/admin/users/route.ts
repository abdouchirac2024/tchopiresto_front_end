import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

// GET /api/admin/users — Liste du personnel (sans le hash du mot de passe)
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        username: true,
        pin: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, name: true, label: true } },
      },
    });
    return NextResponse.json(users);
  } catch (error) {
    console.error('Users GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/admin/users — Créer un membre du personnel
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name: string = (body.name ?? '').trim();
    const username: string = (body.username ?? '').trim().toLowerCase();
    const password: string = body.password ?? '';
    const roleId = Number(body.roleId);

    if (!name || !username || !password || !roleId) {
      return NextResponse.json(
        { error: 'Nom, identifiant, mot de passe et rôle sont obligatoires' },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 4 caractères' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: 'Cet identifiant est déjà utilisé' }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name,
        username,
        passwordHash: await hashPassword(password),
        roleId,
        pin: body.pin ? String(body.pin).trim() : null,
        isActive: body.isActive ?? true,
      },
      select: {
        id: true,
        name: true,
        username: true,
        pin: true,
        isActive: true,
        createdAt: true,
        role: { select: { id: true, name: true, label: true } },
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error('User create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
