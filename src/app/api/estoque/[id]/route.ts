import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 1. Atualizamos a tipagem para refletir a nova arquitetura do Next.js
type RouteParams = { params: Promise<{ id: string }> };

// Atualizar Item (PUT)
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const body = await request.json();
    
    // 2. Desempacotamos a Promise do params com await
    const { id } = await params;
    
    const updatedItem = await prisma.item.update({
      where: { id },
      data: {
        name: body.name,
        type: body.type,
        unit: body.unit,
        quantity: parseFloat(body.quantity),
        currentCost: parseFloat(body.currentCost),
      }
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar item' }, { status: 500 });
  }
}

// Deletar Item (DELETE)
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    // 2. Desempacotamos a Promise do params com await
    const { id } = await params;

    await prisma.item.delete({
      where: { id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    // Tratamento de chave estrangeira (Impede exclusão de itens em uso)
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Não é possível excluir: este item já faz parte de uma receita ou movimentação.' }, 
        { status: 400 }
      );
    }
    return NextResponse.json({ error: 'Erro ao deletar item' }, { status: 500 });
  }
}