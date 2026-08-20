'use client';

import { useState, useEffect, FormEvent } from 'react';
import { ShoppingCart, Plus, Loader2, Trash2, Receipt, Pencil, X } from 'lucide-react';

type OrderItemForm = { productName: string; quantity: string; unitPrice: string };
type Order = {
  id: string;
  customerName: string;
  status: 'PENDING' | 'IN_PRODUCTION' | 'COMPLETED' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  items: { productName: string; quantity: number; unitPrice: number }[];
};

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState<OrderItemForm[]>([
    { productName: '', quantity: '1', unitPrice: '' }
  ]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/pedidos');
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  // Funções do Formulário Dinâmico
  const addItem = () => setItems([...items, { productName: '', quantity: '1', unitPrice: '' }]);
  const removeItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };
  const updateItem = (index: number, field: keyof OrderItemForm, value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };
  const calculateTotal = () => items.reduce((acc, item) => acc + (parseFloat(item.quantity || '0') * parseFloat(item.unitPrice || '0')), 0);

  // MODO EDIÇÃO
  const handleEdit = (order: Order) => {
    setEditingId(order.id);
    setCustomerName(order.customerName);
    setItems(order.items.map(i => ({
      productName: i.productName,
      quantity: i.quantity.toString(),
      unitPrice: i.unitPrice.toString()
    })));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setCustomerName('');
    setItems([{ productName: '', quantity: '1', unitPrice: '' }]);
  };

  // EXCLUSÃO
  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja cancelar e excluir este pedido?')) return;
    
    try {
      const res = await fetch(`/api/pedidos/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Erro ao excluir');
        return;
      }
      await fetchOrders();
      if (editingId === id) cancelEdit();
    } catch (err) {
      alert('Falha na comunicação com o servidor.');
    }
  };

  // PERSISTÊNCIA (Criar ou Atualizar)
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      customerName,
      items: items.filter(i => i.productName.trim() !== '' && i.quantity !== '' && i.unitPrice !== '')
    };

    const url = editingId ? `/api/pedidos/${editingId}` : '/api/pedidos';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        cancelEdit();
        await fetchOrders();
      } else {
        const err = await res.json();
        alert("Erro: " + err.error);
      }
    } catch (err) {
      alert("Erro ao salvar pedido.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      IN_PRODUCTION: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      COMPLETED: 'bg-green-500/10 text-green-500 border-green-500/20',
      CANCELLED: 'bg-red-500/10 text-red-500 border-red-500/20',
    }[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';

    const labels = {
      PENDING: 'Pendente', IN_PRODUCTION: 'Na Cozinha', COMPLETED: 'Entregue', CANCELLED: 'Cancelado'
    }[status] || status;

    return <span className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${styles}`}>{labels}</span>;
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
          <ShoppingCart className="w-6 h-6 text-pudim-massa" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Gestão de Pedidos</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Formulário PDV */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda h-fit shadow-lg xl:col-span-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${editingId ? 'bg-blue-500' : 'bg-pudim-caramelo'}`}></span> 
              {editingId ? 'Editar Pedido' : 'Novo Pedido'}
            </h2>
            {editingId && (
              <button onClick={cancelEdit} className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                <X size={16} /> Cancelar
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Nome do Cliente</label>
              <input required type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} 
                className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa transition-all" 
                placeholder="Ex: João Silva" />
            </div>

            <div className="border-t border-pudim-borda pt-4 space-y-3">
              <label className="block text-sm font-medium text-pudim-massa">Produtos</label>
              
              {items.map((item, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <input required type="text" value={item.productName} onChange={(e) => updateItem(index, 'productName', e.target.value)}
                      className="w-full p-2 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm" placeholder="Produto" />
                  </div>
                  <div className="w-16">
                    <input required type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      className="w-full p-2 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm text-center" />
                  </div>
                  <div className="w-24 relative">
                    <input required type="number" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                      className="w-full p-2 pl-7 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm" placeholder="0.00" />
                    <span className="absolute left-2.5 top-2.5 text-xs text-gray-500">R$</span>
                  </div>
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(index)} className="p-2.5 text-gray-500 hover:text-red-500 transition-colors bg-black border border-pudim-borda rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}

              <button type="button" onClick={addItem} className="text-sm text-gray-400 hover:text-pudim-massa flex items-center gap-1 py-2 font-medium transition-colors">
                <Plus size={16} /> Adicionar produto
              </button>
            </div>

            <div className="border-t border-pudim-borda pt-4 flex justify-between items-center">
              <span className="text-gray-400 font-medium">Total Estimado:</span>
              <span className="text-2xl font-bold text-green-500">R$ {calculateTotal().toFixed(2).replace('.', ',')}</span>
            </div>

            <button disabled={isSubmitting} type="submit" 
              className={`w-full text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 mt-2 shadow-lg border ${
                editingId 
                ? 'bg-blue-600 hover:bg-blue-700 border-blue-500 shadow-blue-500/20' 
                : 'bg-pudim-caramelo hover:bg-[#8e451e] border-[#c36a39] shadow-pudim-caramelo/20'
              }`}>
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                editingId ? <><Pencil className="w-5 h-5" /> Salvar Alterações</> : <><Receipt size={20} /> Lançar Pedido</>
              )}
            </button>
          </form>
        </div>

        {/* Fila de Pedidos */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg xl:col-span-2">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pudim-creme"></span> Fila de Produção
          </h2>
          
          {isLoading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-10 h-10 animate-spin text-pudim-massa" /></div>
          ) : orders.length === 0 ? (
            <div className="text-center p-8 text-gray-600 border border-dashed border-pudim-borda rounded-xl">
              Nenhum pedido na fila.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-black border border-pudim-borda rounded-xl p-5 flex flex-col justify-between group">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-200">{order.customerName}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(order.createdAt).toLocaleDateString('pt-BR')} às {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {getStatusBadge(order.status)}
                        
                        {/* Ações só aparecem se o pedido estiver PENDENTE */}
                        {order.status === 'PENDING' && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(order)} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors" title="Editar">
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleDelete(order.id)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors" title="Cancelar Pedido">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4 bg-pudim-superficie p-3 rounded-lg border border-pudim-borda/50">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-800 pb-1.5 last:border-0 last:pb-0">
                          <span className="text-gray-300">
                            <span className="font-bold text-pudim-massa mr-2">{item.quantity}x</span>
                            {item.productName}
                          </span>
                          <span className="text-gray-500">R$ {(item.quantity * item.unitPrice).toFixed(2).replace('.', ',')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-3 border-t border-pudim-borda">
                    <span className="text-sm font-medium text-gray-400">Total do Pedido</span>
                    <span className="text-lg font-bold text-green-500">R$ {order.totalAmount.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}