import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

type Ctx = { params: Promise<{ id: string }> };

// PATCH /api/categories/[id] — Modifier une catégorie
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const categoryId = Number(id);
    const body = await req.json();

    const current = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!current) {
      return NextResponse.json({ error: 'Catégorie introuvable' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (typeof body.name === 'string' && body.name.trim()) {
      data.name = body.name.trim();
      // Recalcule le slug seulement si le nom change et qu'aucun slug explicite n'est donné
      const newSlug = body.slug ? slugify(body.slug) : slugify(body.name);
      if (newSlug !== current.slug) {
        const clash = await prisma.category.findUnique({ where: { slug: newSlug } });
        if (clash && clash.id !== categoryId) {
          return NextResponse.json(
            { error: 'Une catégorie avec ce nom existe déjà' },
            { status: 409 }
          );
        }
        data.slug = newSlug;
      }
    }

    if (body.icon !== undefined) data.icon = body.icon ? String(body.icon).trim() : null;
    if (body.sortOrder !== undefined && !Number.isNaN(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;

    const category = await prisma.category.update({
      where: { id: categoryId },
      data,
      include: { _count: { select: { products: true } } },
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error('Category update error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// DELETE /api/categories/[id] — Supprimer une catégorie (refusée si elle contient des produits)
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const categoryId = Number(id);

    const productCount = await prisma.product.count({ where: { categoryId } });
    if (productCount > 0) {
      return NextResponse.json(
        {
          error: `Impossible de supprimer : ${productCount} produit(s) rattaché(s). Déplacez-les ou désactivez la catégorie.`,
        },
        { status: 409 }
      );
    }

    await prisma.category.delete({ where: { id: categoryId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Category delete error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
