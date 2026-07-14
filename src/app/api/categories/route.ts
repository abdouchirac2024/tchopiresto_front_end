import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/** Génère un slug URL-safe à partir d'un nom. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // retire les accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// GET /api/categories — Liste des catégories avec le nombre de produits
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Categories GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/categories — Créer une catégorie
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name: string = (body.name ?? '').trim();

    if (!name) {
      return NextResponse.json({ error: 'Le nom est obligatoire' }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(name);

    // Unicité du slug
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: 'Une catégorie avec ce nom existe déjà' },
        { status: 409 }
      );
    }

    // Place la nouvelle catégorie en fin de liste si aucun ordre fourni
    let sortOrder = Number(body.sortOrder);
    if (Number.isNaN(sortOrder)) {
      const last = await prisma.category.findFirst({ orderBy: { sortOrder: 'desc' } });
      sortOrder = (last?.sortOrder ?? 0) + 1;
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        icon: body.icon ? String(body.icon).trim() : null,
        sortOrder,
        isActive: body.isActive ?? true,
      },
      include: { _count: { select: { products: true } } },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Category create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
