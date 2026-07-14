import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/permissions — Liste de toutes les permissions
export async function GET() {
  try {
    const permissions = await prisma.permission.findMany({ orderBy: { id: 'asc' } });
    return NextResponse.json(permissions);
  } catch (error) {
    console.error('Permissions GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
