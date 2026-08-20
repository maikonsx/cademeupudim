import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const recipes = await prisma.recipe.findMany({
      include: { items: true },
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(recipes || []);
  } catch (error) {
    console.error("Erro GET /api/receitas:", error);
    return NextResponse.json({ error: 'Erro ao buscar' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, yieldMl, items } = body;

    const newRecipe = await prisma.recipe.create({
      data: {
        name,
        yieldMl: parseFloat(yieldMl),
        items: {
          create: items.map((i: any) => ({
            ingredient: i.ingredient,
            quantity: parseFloat(i.quantity),
            unit: i.unit
          }))
        }
      }
    });

    return NextResponse.json(newRecipe, { status: 201 });
  } catch (error) {
    console.error("Erro POST /api/receitas:", error);
    return NextResponse.json({ error: 'Erro ao salvar' }, { status: 500 });
  }
}