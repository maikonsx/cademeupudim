import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const items = await prisma.item.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(items || []);
  } catch (error) {
    console.error("Erro GET /api/estoque:", error);
    return NextResponse.json({ error: 'Erro ao buscar estoque' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, type, quantity, unit, currentCost } = body;

    // Validação estrita de entrada
    if (!name || !type || quantity === undefined || !unit || currentCost === undefined) {
      return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
    }

    const qty = parseFloat(quantity);
    const cost = parseFloat(currentCost);

    // Transação Atômica: O Item e o Histórico de Compra precisam ser salvos juntos
    const result = await prisma.$transaction(async (tx) => {
      
      // 1. Busca por nome exato (ignorando case) para evitar duplicatas
      const existingItem = await tx.item.findFirst({
        where: { name: { equals: name.trim(), mode: 'insensitive' } }
      });

      let itemRecord;

      if (existingItem) {
        // 2a. O item já existe: Atualiza o saldo e o custo da última compra
        itemRecord = await tx.item.update({
          where: { id: existingItem.id },
          data: {
            quantity: { increment: qty }, // Soma a nova quantidade ao que já tem
            currentCost: cost,            // Atualiza para o valor da nota atual
            type: type,
            unit: unit
          }
        });
      } else {
        // 2b. É um item novo: Cria do zero
        itemRecord = await tx.item.create({
          data: {
            name: name.trim(),
            type,
            quantity: qty,
            unit,
            currentCost: cost
          }
        });
      }

      // 3. Registra a movimentação de ENTRADA (Cash Out - Dinheiro investido)
      await tx.stockMovement.create({
        data: {
          itemId: itemRecord.id,
          type: 'IN',
          quantity: qty,
          totalCost: cost // Valor total pago nesta compra específica
        }
      });

      return itemRecord;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Erro Crítico POST /api/estoque:", error);
    return NextResponse.json({ error: 'Erro ao processar entrada de estoque', details: error.message }, { status: 500 });
  }
}