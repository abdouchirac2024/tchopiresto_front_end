import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

async function getOrCreateRestaurant() {
  let restaurant = await prisma.restaurant.findFirst({ orderBy: { id: 'asc' } });
  if (!restaurant) {
    restaurant = await prisma.restaurant.create({ data: { name: 'TchopiResto' } });
  }
  return restaurant;
}

// GET /api/settings — Paramètres du restaurant
export async function GET() {
  try {
    const restaurant = await getOrCreateRestaurant();
    return NextResponse.json(restaurant);
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// PATCH /api/settings — Mise à jour des paramètres
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const restaurant = await getOrCreateRestaurant();

    const data: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (body.address !== undefined) data.address = body.address || null;
    if (body.phone !== undefined) data.phone = body.phone || null;
    if (body.email !== undefined) data.email = body.email || null;
    if (typeof body.currency === 'string' && body.currency.trim()) data.currency = body.currency.trim();
    if (typeof body.locale === 'string' && body.locale.trim()) data.locale = body.locale.trim();
    if (body.taxRate !== undefined && !Number.isNaN(Number(body.taxRate))) {
      data.taxRate = Number(body.taxRate);
    }
    if (typeof body.taxLabel === 'string' && body.taxLabel.trim()) data.taxLabel = body.taxLabel.trim();

    const updated = await prisma.restaurant.update({ where: { id: restaurant.id }, data });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Settings PATCH error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
