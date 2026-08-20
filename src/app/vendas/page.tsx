'use client';

import { useState, useEffect } from 'react';
import { DollarSign, CheckCircle2, Loader2, TrendingUp, PackageCheck, Receipt } from 'lucide-react';

type OrderItem = { productName: string; quantity: number; unitPrice: number };
type Venda = {
  id: string;
  customerName: string;
  status: 'IN_PRODUCTION' | 'COMPLETED';
  totalAmount: number;
  updatedAt: string;
  items: OrderItem[];
};

export default function VendasPage() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  const fetchVendas = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/vendas');
      if (res.ok) {
        const data = await res.json();
        setVendas(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Erro ao carregar vendas", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVendas();
  }, []);

  const handleFinalizarVenda = async (id: string) => {
    setIsProcessingId(id);
    try {
      const res = await fetch(`/api/vendas/${id}`, { method: 'PUT' });
      if (res.ok) {
        await fetchVendas();
      } else {
        const err = await res.json();
        alert(err.error || 'Erro ao finalizar venda.');
      }
    } catch (err) {
      alert('Falha na comunicação com o servidor.');
    } finally {
      setIsProcessingId(null);
    }
  };

  const prontasParaEntrega = vendas.filter(v => v.status === 'IN_PRODUCTION');
  const historicoVendas = vendas.filter(v => v.status === 'COMPLETED');
  const faturamentoTotal = historicoVendas.reduce((acc, venda) => acc + venda.totalAmount, 0);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8 flex-wrap justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
            <DollarSign className="w-6 h-6 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Vendas & Faturamento</h1>
        </div>
        
        {/* KPI Isolado de Faturamento */}
        <div className="bg-green-500/10 border border-green-500/20 px-6 py-3 rounded-xl flex items-center gap-4">
          <div className="bg-green-500/20 p-2 rounded-lg">
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-green-500/70 uppercase tracking-wider">Receita Consolidada</p>
            <p className="text-2xl font-black text-green-400">R$ {faturamentoTotal.toFixed(2).replace('.', ',')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Coluna 1: Prontos para Entrega */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg flex flex-col h-full max-h-[75vh]">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Aguardando Retirada / Pagamento
          </h2>
          
          {isLoading ? (
            <div className="flex-1 flex justify-center items-center"><Loader2 className="w-10 h-10 animate-spin text-blue-500" /></div>
          ) : prontasParaEntrega.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-pudim-borda rounded-xl">
              <PackageCheck className="w-12 h-12 text-gray-600 mb-4" />
              <p className="text-gray-400 font-medium">Nenhum pedido aguardando finalização.</p>
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto pr-2">
              {prontasParaEntrega.map((venda) => (
                <div key={venda.id} className="bg-black border border-blue-500/30 p-5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-200">{venda.customerName}</h3>
                      <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mt-1">Na Cozinha / Pronto</p>
                    </div>
                    <span className="text-xl font-black text-white">R$ {venda.totalAmount.toFixed(2).replace('.', ',')}</span>
                  </div>
                  
                  <div className="mb-4">
                    {venda.items.map((item, idx) => (
                      <p key={idx} className="text-sm text-gray-400">
                        <span className="font-bold text-pudim-massa">{item.quantity}x</span> {item.productName}
                      </p>
                    ))}
                  </div>

                  <button 
                    onClick={() => handleFinalizarVenda(venda.id)}
                    disabled={isProcessingId === venda.id}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 disabled:opacity-50"
                  >
                    {isProcessingId === venda.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Confirmar Pagamento & Entrega</>}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coluna 2: Histórico */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg flex flex-col h-full max-h-[75vh]">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> Extrato de Vendas Concluídas
          </h2>

          {isLoading ? (
            <div className="flex-1 flex justify-center items-center"><Loader2 className="w-10 h-10 animate-spin text-green-500" /></div>
          ) : historicoVendas.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-pudim-borda rounded-xl">
              <Receipt className="w-12 h-12 text-gray-600 mb-4" />
              <p className="text-gray-400 font-medium">Nenhuma venda consolidada ainda.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto pr-2">
              {historicoVendas.map((venda) => (
                <div key={venda.id} className="p-4 bg-black border border-pudim-borda rounded-xl flex items-center justify-between group hover:border-green-500/30 transition-colors">
                  <div>
                    <h3 className="font-bold text-gray-200">{venda.customerName}</h3>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-xs bg-green-500/10 text-green-500 border border-green-500/20 px-2 py-0.5 rounded font-semibold">Concluído</span>
                      <span className="text-xs text-gray-500">
                        {new Date(venda.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="block text-lg font-bold text-green-500">R$ {venda.totalAmount.toFixed(2).replace('.', ',')}</span>
                    <span className="text-xs text-gray-500">
                      {venda.items.reduce((acc, item) => acc + item.quantity, 0)} itens
                    </span>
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