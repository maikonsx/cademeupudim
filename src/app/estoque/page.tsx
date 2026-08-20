'use client';

import { useState, useEffect, FormEvent } from 'react';
import { PackageSearch, Plus, Loader2, Trash2 } from 'lucide-react';

type Item = {
  id: string;
  name: string;
  type: string;
  quantity: number;
  unit: string;
  currentCost: number;
};

export default function EstoquePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados do Formulário
  const [name, setName] = useState('');
  const [type, setType] = useState('ALIMENTO');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('g');
  const [currentCost, setCurrentCost] = useState('');

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/estoque');
      if (!res.ok) throw new Error("Falha na resposta");
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao buscar estoque", err);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name,
      type,
      quantity: parseFloat(quantity),
      unit,
      currentCost: parseFloat(currentCost),
    };

    try {
      const res = await fetch('/api/estoque', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        // Limpa o form e atualiza a tabela
        setName('');
        setQuantity('');
        setCurrentCost('');
        await fetchItems();
      } else {
        const err = await res.json();
        alert("Erro: " + (err.error || "Falha ao salvar item"));
      }
    } catch (err) {
      alert("Erro de conexão com o servidor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este item removerá todo o histórico de compras dele. Continuar?')) return;
    
    try {
      const res = await fetch(`/api/estoque/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchItems();
      } else {
        alert("Erro ao excluir item.");
      }
    } catch (err) {
      console.error("Erro na exclusão:", err);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
          <PackageSearch className="w-6 h-6 text-pudim-massa" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Gestão de Estoque</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Formulário de Entrada (Nota Fiscal) */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda h-fit shadow-lg xl:col-span-1">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pudim-caramelo"></span> Entrada de Insumos
          </h2>
          <p className="text-xs text-gray-500 mb-6 -mt-3">Se o item já existir, a quantidade será somada automaticamente.</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Nome do Item</label>
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} 
                className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa transition-all" 
                placeholder="Ex: Leite Condensado" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Tipo</label>
                <select value={type} onChange={(e) => setType(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa">
                  <option value="ALIMENTO">Alimento</option>
                  <option value="EMBALAGEM">Embalagem</option>
                  <option value="DIVERSO">Diverso</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Medida</label>
                <select value={unit} onChange={(e) => setUnit(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa">
                  <option value="g">Gramas (g)</option>
                  <option value="ml">Mililitros (ml)</option>
                  <option value="un">Unidade (un)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Qtd. Comprada</label>
                <input required type="number" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa" 
                  placeholder="Ex: 3950" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Custo Total (R$)</label>
                <input required type="number" step="0.01" value={currentCost} onChange={(e) => setCurrentCost(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa" 
                  placeholder="Ex: 54.90" />
              </div>
            </div>

            <button disabled={isSubmitting} type="submit" 
              className="w-full bg-pudim-caramelo hover:bg-[#8e451e] text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-pudim-caramelo/20 border border-[#c36a39] disabled:opacity-50">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus size={20} /> Registrar Entrada</>}
            </button>
          </form>
        </div>

        {/* Listagem de Estoque */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg xl:col-span-2 overflow-hidden flex flex-col h-full max-h-[80vh]">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-pudim-creme"></span> Posição de Estoque
          </h2>
          
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                  <th className="pb-4 font-semibold">Nome</th>
                  <th className="pb-4 font-semibold">Tipo</th>
                  <th className="pb-4 font-semibold text-right">Saldo Atual</th>
                  <th className="pb-4 font-semibold text-right">Último Custo</th>
                  <th className="pb-4 font-semibold text-center w-16">Ação</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-pudim-massa mx-auto" />
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500">
                      Estoque vazio. Registre a primeira entrada.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-800/50 hover:bg-gray-900/30 transition-colors">
                      <td className="py-4 text-gray-200 font-medium">{item.name}</td>
                      <td className="py-4">
                        <span className="text-[10px] uppercase font-bold bg-gray-800 text-gray-400 px-2 py-1 rounded">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <span className={`font-mono font-bold ${item.quantity < 1000 && item.unit !== 'un' ? 'text-red-400' : 'text-pudim-massa'}`}>
                          {item.quantity} {item.unit}
                        </span>
                      </td>
                      <td className="py-4 text-right text-gray-400 font-mono">
                        R$ {item.currentCost.toFixed(2).replace('.', ',')}
                      </td>
                      <td className="py-4 text-center">
                        <button onClick={() => handleDelete(item.id)} className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10" title="Excluir item">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}