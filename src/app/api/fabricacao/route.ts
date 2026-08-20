import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { orderId, recipeId } = await request.json();

    // 1. Busca os dados necessários
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    const recipe = await prisma.recipe.findUnique({ 
      where: { id: recipeId },
      include: { items: true }
    });

    if (!order || !recipe) return NextResponse.json({ error: 'Pedido ou Receita não encontrados' }, { status: 404 });

    // 2. Transação Atômica: O coração da nossa fabricação
    const result = await prisma.$transaction(async (tx) => {
      
      // A. Baixa de estoque e registro de movimentação
      for (const ing of recipe.items) {
        const item = await tx.item.findFirst({ where: { name: { equals: ing.ingredient, mode: 'insensitive' } } });
        
        if (!item || item.quantity < ing.quantity) {
          throw new Error(`Estoque insuficiente para: ${ing.ingredient}`);
        }

        // Subtrai do estoque
        await tx.item.update({
          where: { id: item.id },
          data: { quantity: { decrement: ing.quantity } }
        });

        // Registra a saída no histórico
        await tx.stockMovement.create({
          data: {
            itemId: item.id,
            type: 'OUT',
            quantity: ing.quantity,
            totalCost: ing.quantity * item.currentCost
          }
        });
      }

      // B. Atualiza o status do pedido
      return await tx.order.update({
        where: { id: orderId },
        data: { status: 'IN_PRODUCTION' }
      });
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Erro na fabricação:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}