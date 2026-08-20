'use client';

import { useState, useEffect } from 'react';
import { TestTube, Play, Loader2, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

type Order = {
  id: string;
  customerName: string;
  status: string;
  items: { productName: string; quantity: number }[];
};

type Recipe = {
  id: string;
  name: string;
};

export default function FabricacaoPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [resOrders, resRecipes] = await Promise.all([
        fetch('/api/pedidos'),
        fetch('/api/receitas')
      ]);

      if (resOrders.ok && resRecipes.ok) {
        const dataOrders = await resOrders.json();
        const dataRecipes = await resRecipes.json();
        
        // Filtra apenas pedidos pendentes para a fila de produção
        setOrders(dataOrders.filter((o: Order) => o.status === 'PENDING'));
        setRecipes(dataRecipes);
      }
    } catch (err) {
      console.error("Erro ao carregar dados de fabricação", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProduce = async () => {
    if (!selectedOrderId || !selectedRecipeId) {
      setErrorMsg('Selecione um pedido e uma receita para iniciar a produção.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/fabricacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: selectedOrderId, recipeId: selectedRecipeId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Falha ao processar produção');
      }

      // Sucesso: Limpa a seleção e recarrega a fila
      setSelectedOrderId('');
      setSelectedRecipeId('');
      await fetchData();
      
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
          <TestTube className="w-6 h-6 text-pudim-massa" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Painel de Fabricação</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Fila de Pedidos Pendentes */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg flex flex-col h-full">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></span> Fila de Espera
          </h2>
          
          {isLoading ? (
            <div className="flex-1 flex justify-center items-center p-12"><Loader2 className="w-10 h-10 animate-spin text-pudim-massa" /></div>
          ) : orders.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-pudim-borda rounded-xl">
              <CheckCircle2 className="w-12 h-12 text-green-500/50 mb-4" />
              <p className="text-gray-400 font-medium">Nenhum pedido pendente.</p>
              <p className="text-sm text-gray-500">A cozinha está livre!</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto pr-2">
              {orders.map((order) => (
                <div 
                  key={order.id} 
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedOrderId === order.id 
                    ? 'bg-pudim-caramelo/10 border-pudim-caramelo' 
                    : 'bg-black border-pudim-borda hover:border-gray-500'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-gray-200">{order.customerName}</span>
                    <span className="text-xs bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-1 rounded">Pendente</span>
                  </div>
                  <div className="text-sm text-gray-400">
                    {order.items.map((item, idx) => (
                      <div key={idx}><span className="text-pudim-massa font-bold mr-1">{item.quantity}x</span>{item.productName}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ordem de Produção (Ação) */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Execução e Baixa de Estoque
          </h2>

          {!selectedOrder ? (
            <div className="h-[300px] flex flex-col items-center justify-center text-center border border-dashed border-pudim-borda rounded-xl bg-black/50">
              <ArrowRight className="w-8 h-8 text-gray-600 mb-3" />
              <p className="text-gray-500 font-medium">Selecione um pedido na fila ao lado<br/>para iniciar a produção.</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              
              <div className="bg-black p-5 rounded-xl border border-pudim-borda">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Detalhes do Pedido</h3>
                <p className="text-xl font-bold text-white mb-2">{selectedOrder.customerName}</p>
                <div className="space-y-1 border-t border-gray-800 pt-3 mt-3">
                  {selectedOrder.items.map((item, idx) => (
                    <p key={idx} className="text-gray-300 font-medium">
                      <span className="text-pudim-caramelo">{item.quantity}x</span> {item.productName}
                    </p>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Vincular Ficha Técnica (Receita)</label>
                <select 
                  value={selectedRecipeId} 
                  onChange={(e) => setSelectedRecipeId(e.target.value)}
                  className="w-full p-3 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa"
                >
                  <option value="">Selecione a receita para abater do estoque...</option>
                  {recipes.map(recipe => (
                    <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-2">
                  Aviso: O sistema calculará automaticamente o desconto dos ingredientes no estoque com base nesta ficha técnica.
                </p>
              </div>

              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex gap-3 items-start">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400 font-medium">{errorMsg}</p>
                </div>
              )}

              <button 
                onClick={handleProduce}
                disabled={isProcessing || !selectedRecipeId}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Play className="w-6 h-6 fill-current" /> Abater Estoque e Iniciar Produção</>}
              </button>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}