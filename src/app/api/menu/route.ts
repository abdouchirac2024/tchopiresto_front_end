import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    const products = await prisma.product.findMany({
      where: { isActive: true, isAvailable: true },
      include: {
        category: { select: { id: true, name: true, slug: true, icon: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        options: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    // Parse JSON fields
    const parsed = products.map((p) => ({
      ...p,
      tags: p.tags ? JSON.parse(p.tags) : [],
      allergens: p.allergens ? JSON.parse(p.allergens) : [],
      options: p.options.map((o) => ({
        ...o,
        choices: JSON.parse(o.choices),
      })),
    }));

    return NextResponse.json({ categories, products: parsed });
  } catch (error) {
    console.error('Menu error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
