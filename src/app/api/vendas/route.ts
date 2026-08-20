import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: Busca os pedidos que estão na cozinha (para entregar) e os já concluídos (histórico)
export async function GET() {
  try {
    const vendas = await prisma.order.findMany({
      where: {
        status: {
          in: ['IN_PRODUCTION', 'COMPLETED']
        }
      },
      include: { items: true },
      orderBy: { updatedAt: 'desc' } // Os mais recentes primeiro
    });
    return NextResponse.json(vendas || []);
  } catch (error) {
    console.error("Erro ao buscar vendas:", error);
    return NextResponse.json({ error: 'Erro interno ao carregar vendas' }, { status: 500 });
  }
}