import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

// PUT: Finaliza a venda (Muda o status para COMPLETED)
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({ where: { id } });
    
    if (!order) {
      return NextResponse.json({ error: 'Venda não encontrada' }, { status: 404 });
    }

    if (order.status !== 'IN_PRODUCTION') {
      return NextResponse.json({ error: 'Apenas pedidos na cozinha podem ser finalizados.' }, { status: 400 });
    }

    // Consolida a venda
    const vendaConcluida = await prisma.order.update({
      where: { id },
      data: { status: 'COMPLETED' }
    });

    return NextResponse.json(vendaConcluida);
  } catch (error) {
    console.error("Erro ao finalizar venda:", error);
    return NextResponse.json({ error: 'Erro interno ao concluir a venda' }, { status: 500 });
  }
}