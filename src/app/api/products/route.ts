import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/products
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get('categoryId');

  const where: any = { isActive: true };
  if (categoryId) where.categoryId = Number(categoryId);

  try {
    const products = await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        options: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST /api/products — Create product
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, slug, categoryId, price, description, prepTime, tags, allergens } = body;

    const product = await prisma.product.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        categoryId: Number(categoryId),
        price: Number(price),
        description: description || null,
        prepTime: prepTime ? Number(prepTime) : null,
        tags: tags ? JSON.stringify(tags) : null,
        allergens: allergens ? JSON.stringify(allergens) : null,
      },
      include: { category: true },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Product create error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
