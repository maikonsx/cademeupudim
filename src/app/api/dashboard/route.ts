import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Receita Bruta (Soma de todas as Vendas Concluídas)
    const vendas = await prisma.order.findMany({
      where: { status: 'COMPLETED' }
    });
    const receitaTotal = vendas.reduce((acc, v) => acc + v.totalAmount, 0);

    // 2. Custo da Mercadoria Vendida (CMV - Consumido na produção)
    const saidasDeEstoque = await prisma.stockMovement.findMany({
      where: { type: 'OUT' }
    });
    const custoTotal = saidasDeEstoque.reduce((acc, s) => acc + s.totalCost, 0);

    // 3. Total Investido (Todo o dinheiro gasto comprando insumos - Cash Out)
    const entradasDeEstoque = await prisma.stockMovement.findMany({
      where: { type: 'IN' }
    });
    const totalInvestido = entradasDeEstoque.reduce((acc, s) => acc + s.totalCost, 0);

    // 4. Lucro Bruto e Margem de Lucro Real
    const lucroBruto = receitaTotal - custoTotal;
    const margem = receitaTotal > 0 ? (lucroBruto / receitaTotal) * 100 : 0;

    // 5. Inteligência Operacional: Alertas de Ruptura de Estoque
    // Alerta se tiver menos de 1kg/1L ou menos de 10 unidades de algo
    const estoqueBaixo = await prisma.item.findMany({
      where: {
        OR: [
          { unit: { in: ['g', 'ml'] }, quantity: { lt: 1000 } },
          { unit: 'un', quantity: { lt: 10 } }
        ]
      },
      select: { id: true, name: true, quantity: true, unit: true },
      orderBy: { quantity: 'asc' }
    });

    // 6. Volume e Fluxo Operacional
    const totalPedidos = await prisma.order.count();
    const pedidosPendentes = await prisma.order.count({ where: { status: 'PENDING' } });
    const emProducao = await prisma.order.count({ where: { status: 'IN_PRODUCTION' } });

    return NextResponse.json({
      financeiro: { receitaTotal, custoTotal, totalInvestido, lucroBruto, margem },
      operacional: { totalPedidos, pedidosPendentes, emProducao },
      estoqueBaixo
    });
  } catch (error) {
    console.error("Erro Crítico no Motor de BI:", error);
    return NextResponse.json({ error: 'Falha ao processar métricas do ERP' }, { status: 500 });
  }
}