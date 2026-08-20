import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Graças ao onDelete: Cascade, apagar a receita apaga os ingredientes dela magicamente
    await prisma.recipe.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao deletar receita' }, { status: 500 });
  }
}