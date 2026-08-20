import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' } // Traz os mais recentes primeiro
    });
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar pedidos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerName, items } = body;

    if (!customerName || !items || items.length === 0) {
      return NextResponse.json({ error: 'Cliente e itens são obrigatórios' }, { status: 400 });
    }

    // Calcula o valor total no backend (boa prática de segurança para evitar manipulação no frontend)
    const totalAmount = items.reduce((acc: number, item: any) => acc + (parseFloat(item.quantity) * parseFloat(item.unitPrice)), 0);

    // Salva o Pedido e os Itens aninhados em uma transação ACID
    const newOrder = await prisma.order.create({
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
      }
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar pedido' }, { status: 500 });
  }
}