'use client';

import { useState, useEffect, FormEvent } from 'react';
import { ChefHat, Plus, Loader2, Trash2 } from 'lucide-react';

// Tipagens do Domínio
type IngredienteForm = { ingredient: string; quantity: string; unit: string };

type RecipeItem = {
  ingredient: string;
  quantity: number;
  unit: string;
};

type Receita = {
  id: string;
  name: string;
  yieldMl: number;
  items: RecipeItem[];
};

export default function ReceitasPage() {
  // Estados de UI
  const [receitas, setReceitas] = useState<Receita[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados do Formulário
  const [name, setName] = useState('');
  const [yieldMl, setYieldMl] = useState('');
  const [ingredientes, setIngredientes] = useState<IngredienteForm[]>([
    { ingredient: '', quantity: '', unit: 'g' }
  ]);

  // Busca dados com tratamento de erro resiliente
  const fetchReceitas = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/receitas');
      if (!res.ok) {
        console.error("Erro na resposta da API:", res.status);
        setReceitas([]);
        return;
      }
      const data = await res.json();
      setReceitas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Falha técnica ao buscar:", err);
      setReceitas([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReceitas();
  }, []);

  // Manipulação do Formulário Dinâmico
  const addIngrediente = () => {
    setIngredientes([...ingredientes, { ingredient: '', quantity: '', unit: 'g' }]);
  };

  const removeIngrediente = (index: number) => {
    if (ingredientes.length === 1) return;
    const novaLista = [...ingredientes];
    novaLista.splice(index, 1);
    setIngredientes(novaLista);
  };

  const updateIngrediente = (index: number, campo: keyof IngredienteForm, valor: string) => {
    const novaLista = [...ingredientes];
    novaLista[index][campo] = valor;
    setIngredientes(novaLista);
  };

  // Exclusão
  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta receita?')) return;
    
    try {
      const res = await fetch(`/api/receitas/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchReceitas();
      } else {
        alert("Erro ao excluir receita.");
      }
    } catch (err) {
      console.error("Erro na exclusão:", err);
    }
  };

  // Persistência
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name,
      yieldMl,
      items: ingredientes.filter(i => i.ingredient.trim() !== '' && i.quantity !== '')
    };

    try {
      const res = await fetch('/api/receitas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setName('');
        setYieldMl('');
        setIngredientes([{ ingredient: '', quantity: '', unit: 'g' }]);
        await fetchReceitas();
      } else {
        const err = await res.json();
        alert("Erro ao salvar: " + (err.error || "Erro desconhecido"));
      }
    } catch (err) {
      alert("Falha de conexão com o servidor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-pudim-superficie border border-pudim-borda rounded-xl">
          <ChefHat className="w-6 h-6 text-pudim-massa" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Fichas Técnicas</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Formulário */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda h-fit shadow-lg xl:col-span-1">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pudim-caramelo"></span> Montar Receita
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Nome da Receita</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa transition-all" 
                  placeholder="Ex: Pudim Tradicional" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Rendimento (ml)</label>
                <input required type="number" value={yieldMl} onChange={(e) => setYieldMl(e.target.value)} 
                  className="w-full p-2.5 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa transition-all" />
              </div>
            </div>

            <div className="border-t border-pudim-borda pt-4 space-y-3">
              <label className="block text-sm font-medium text-pudim-massa">Ingredientes</label>
              
              {ingredientes.map((ing, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <input required type="text" value={ing.ingredient} onChange={(e) => updateIngrediente(index, 'ingredient', e.target.value)}
                      className="w-full p-2 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm" placeholder="Ingrediente" />
                  </div>
                  <div className="w-20">
                    <input required type="number" step="0.01" value={ing.quantity} onChange={(e) => updateIngrediente(index, 'quantity', e.target.value)}
                      className="w-full p-2 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm" placeholder="Qtd" />
                  </div>
                  <div className="w-20">
                    <select value={ing.unit} onChange={(e) => updateIngrediente(index, 'unit', e.target.value)}
                      className="w-full p-2 bg-black border border-pudim-borda text-gray-200 rounded-lg focus:outline-none focus:border-pudim-massa text-sm">
                      <option value="g">g</option>
                      <option value="ml">ml</option>
                      <option value="un">un</option>
                    </select>
                  </div>
                  {ingredientes.length > 1 && (
                    <button type="button" onClick={() => removeIngrediente(index)} className="p-2.5 text-gray-500 hover:text-red-500 transition-colors bg-black border border-pudim-borda rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}

              <button type="button" onClick={addIngrediente} className="text-sm text-gray-400 hover:text-pudim-massa flex items-center gap-1 py-2 font-medium transition-colors">
                <Plus size={16} /> Adicionar ingrediente
              </button>
            </div>

            <button disabled={isSubmitting} type="submit" 
              className="w-full bg-pudim-caramelo hover:bg-[#8e451e] text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-pudim-caramelo/20 border border-[#c36a39] disabled:opacity-50">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Salvar Ficha Técnica'}
            </button>
          </form>
        </div>

        {/* Visualização de Receitas */}
        <div className="bg-pudim-superficie p-6 rounded-2xl border border-pudim-borda shadow-lg xl:col-span-2">
          <h2 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pudim-creme"></span> Catálogo de Receitas
          </h2>
          
          {isLoading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-10 h-10 animate-spin text-pudim-massa" /></div>
          ) : receitas.length === 0 ? (
            <div className="text-center p-8 text-gray-600 border border-dashed border-pudim-borda rounded-xl">
              Nenhuma receita cadastrada.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {receitas.map((receita) => (
                <div key={receita.id} className="bg-black border border-pudim-borda rounded-xl p-5 hover:border-pudim-massa transition-colors group relative overflow-hidden flex flex-col justify-between">
                  <div className="z-10 relative">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-lg font-bold text-gray-200">{receita.name}</h3>
                      <button onClick={() => handleDelete(receita.id)} className="text-gray-500 hover:text-red-500 transition-colors p-1.5 rounded-lg border border-transparent hover:border-red-500/50" title="Excluir">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-pudim-massa mb-4 font-medium">Rendimento: {receita.yieldMl} ml</p>
                    <div className="space-y-1.5">
                      {receita.items.map((req, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-800 pb-1 last:border-0">
                          <span className="text-gray-400 capitalize">{req.ingredient}</span>
                          <span className="font-mono text-gray-300 bg-pudim-borda/50 px-2 py-0.5 rounded text-xs">
                            {req.quantity} {req.unit}
                          </span>
                        </div>
                      ))}
                    </div>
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