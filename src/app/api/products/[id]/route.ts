import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// GET /api/products/[id]
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: { select: { id: true, name: true } },
        options: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Produit introuvable' }, { status: 404 });
    }

    return NextResponse.json({
      ...product,
      tags: product.tags ? JSON.parse(product.tags) : [],
      allergens: product.allergens ? JSON.parse(product.allergens) : [],
    });
  } catch (error) {
    console.error('Product GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/products/[id]
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const productId = Number(id);
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      data.name = body.name.trim();
      data.slug = slugify(body.name);
    }
    if (body.categoryId !== undefined) data.categoryId = Number(body.categoryId);
    if (body.price !== undefined) data.price = Number(body.price);
    if (body.description !== undefined) data.description = body.description || null;
    if (body.image !== undefined) data.image = body.image || null;
    if (body.prepTime !== undefined) {
      data.prepTime = body.prepTime === '' || body.prepTime === null ? null : Number(body.prepTime);
    }
    if (body.tags !== undefined) data.tags = body.tags?.length ? JSON.stringify(body.tags) : null;
    if (body.allergens !== undefined) {
      data.allergens = body.allergens?.length ? JSON.stringify(body.allergens) : null;
    }
    if (typeof body.isAvailable === 'boolean') data.isAvailable = body.isAvailable;
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
    if (body.sortOrder !== undefined && !Number.isNaN(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data,
      include: { category: { select: { id: true, name: true } } },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/products/[id] — suppression réelle si aucun historique, sinon désactivation
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const productId = Number(id);

    const orderItemCount = await prisma.orderItem.count({ where: { productId } });

    if (orderItemCount > 0) {
      // On conserve le produit pour l'historique des commandes : désactivation
      await prisma.product.update({
        where: { id: productId },
        data: { isActive: false, isAvailable: false },
      });
      return NextResponse.json({ success: true, softDeleted: true });
    }

    await prisma.product.delete({ where: { id: productId } });
    return NextResponse.json({ success: true, softDeleted: false });
  } catch (error) {
    console.error('Product delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
