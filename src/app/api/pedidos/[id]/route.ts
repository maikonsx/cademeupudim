import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

// DELETAR PEDIDO
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Proteção de Integridade: Verifica se o pedido existe e qual o status
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });

    if (order.status !== 'PENDING') {
      return NextResponse.json({ error: 'Pedidos já em produção ou finalizados não podem ser excluídos diretamente.' }, { status: 400 });
    }

    // Graças ao onDelete: Cascade no schema, os OrderItems são apagados junto
    await prisma.order.delete({ where: { id } });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao deletar pedido:", error);
    return NextResponse.json({ error: 'Erro ao deletar pedido' }, { status: 500 });
  }
}

// ATUALIZAR PEDIDO (Editar)
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { customerName, items } = body;

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order || order.status !== 'PENDING') {
      return NextResponse.json({ error: 'Apenas pedidos pendentes podem ser editados.' }, { status: 400 });
    }

    const totalAmount = items.reduce((acc: number, item: any) => acc + (parseFloat(item.quantity) * parseFloat(item.unitPrice)), 0);

    // Transação: Apaga os itens antigos do pedido e insere os novos atualizados
    const updatedOrder = await prisma.$transaction(async (tx) => {
      await tx.orderItem.deleteMany({ where: { orderId: id } });
      
      return await tx.order.update({
        where: { id },
        data: {
          customerName,
          totalAmount,
          items: {
            create: items.map((i: any) => ({
              productName: i.productName,
              quantity: parseInt(i.quantity, 10),
              unitPrice: parseFloat(i.unitPrice)
            }))
          }
        },
        include: { items: true }
      });
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Erro ao atualizar pedido:", error);
    return NextResponse.json({ error: 'Erro ao atualizar pedido' }, { status: 500 });
  }
}