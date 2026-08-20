'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, AlertTriangle, DollarSign, Package, ShoppingCart, Loader2, Wallet } from 'lucide-react';

type DashboardData = {
  financeiro: { receitaTotal: number; custoTotal: number; totalInvestido: number; lucroBruto: number; margem: number };
  operacional: { totalPedidos: number; pedidosPendentes: number; emProducao: number };
  estoqueBaixo: { id: string; name: string; quantity: number; unit: string }[];
};

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) setData(await res.json());
      } catch (err) {
        console.error("Falha ao carregar BI", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) {
    return <div className="h-[80vh] flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-pudim-massa" /></div>;
  }

  if (!data) return <div className="text-white text-center mt-20">Erro ao carregar o cérebro financeiro.</div>;

  const { financeiro, operacional, estoqueBaixo } = data;
  const lucroPositivo = financeiro.lucroBruto >= 0;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
          <Activity className="w-6 h-6 text-pudim-massa" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Cérebro Financeiro</h1>
      </div>

      {/* KPIs Financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        
        <div className="bg-pudim-superficie p-5 rounded-2xl border border-pudim-borda shadow-lg">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs text-gray-400 font-medium uppercase tracking-wider">Receita Total</h3>
            <DollarSign className="w-4 h-4 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-white">R$ {financeiro.receitaTotal.toFixed(2).replace('.', ',')}</p>
        </div>

        <div className="bg-pudim-superficie p-5 rounded-2xl border border-pudim-borda shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 w-1 h-full bg-red-500/50"></div>
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Gasto (Compras)</h3>
            <Wallet className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-2xl font-bold text-white">R$ {financeiro.totalInvestido.toFixed(2).replace('.', ',')}</p>
        </div>

        <div className="bg-pudim-superficie p-5 rounded-2xl border border-pudim-borda shadow-lg">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs text-gray-400 font-medium uppercase tracking-wider">Custo Prod. (CMV)</h3>
            <TrendingDown className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-2xl font-bold text-white">R$ {financeiro.custoTotal.toFixed(2).replace('.', ',')}</p>
        </div>

        <div className="bg-pudim-superficie p-5 rounded-2xl border border-pudim-borda shadow-lg">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs text-gray-400 font-medium uppercase tracking-wider">Lucro Bruto</h3>
            {lucroPositivo ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
          </div>
          <p className={`text-2xl font-bold ${lucroPositivo ? 'text-green-500' : 'text-red-500'}`}>
            R$ {financeiro.lucroBruto.toFixed(2).replace('.', ',')}
          </p>
        </div>

        <div className="bg-pudim-superficie p-5 rounded-2xl border border-pudim-borda shadow-lg relative overflow-hidden">
          <div className={`absolute right-0 top-0 w-1 h-full ${lucroPositivo ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xs text-gray-400 font-medium uppercase tracking-wider">Margem (Custo/Venda)</h3>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">{financeiro.margem.toFixed(1)}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Painel Operacional */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Fluxo Operacional
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-black border border-pudim-borda rounded-xl">
              <div className="flex items-center gap-3"><ShoppingCart className="text-gray-400" /><span className="text-gray-200">Total de Pedidos Gerados</span></div>
              <span className="text-xl font-bold text-white">{operacional.totalPedidos}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-black border border-yellow-500/20 rounded-xl">
              <div className="flex items-center gap-3"><AlertTriangle className="text-yellow-500" /><span className="text-gray-200">Aguardando na Fila</span></div>
              <span className="text-xl font-bold text-yellow-500">{operacional.pedidosPendentes}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-black border border-blue-500/20 rounded-xl">
              <div className="flex items-center gap-3"><Package className="text-blue-400" /><span className="text-gray-200">Em Produção / Entrega</span></div>
              <span className="text-xl font-bold text-blue-400">{operacional.emProducao}</span>
            </div>
          </div>
        </div>

        {/* Alertas de Ruptura de Estoque */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-red-500/30 shadow-lg shadow-red-500/5">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Alertas de Estoque Crítico
          </h2>
          
          {estoqueBaixo.length === 0 ? (
            <div className="h-[200px] flex flex-col items-center justify-center border border-dashed border-gray-700 rounded-xl">
              <Package className="w-10 h-10 text-green-500/50 mb-3" />
              <p className="text-gray-400 font-medium">Estoque saudável. Sem risco de ruptura.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[250px] pr-2">
              {estoqueBaixo.map(item => (
                <div key={item.id} className="flex justify-between items-center p-4 bg-black border border-red-500/20 rounded-xl">
                  <span className="font-semibold text-gray-200">{item.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400">Restam apenas:</span>
                    <span className="text-lg font-bold text-red-500 bg-red-500/10 px-3 py-1 rounded-lg">
                      {item.quantity} {item.unit}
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