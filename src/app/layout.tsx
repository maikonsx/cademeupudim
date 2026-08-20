import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LayoutDashboard, Package, ChefHat, ShoppingCart, TestTube, DollarSign } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cadê meu Pudim?",
  description: "Sistema de Gestão Premium",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-pudim-fundo text-gray-200 flex h-screen overflow-hidden antialiased`}>
        {/* Menu Lateral Preto Absoluto */}
        <aside className="w-64 bg-black border-r border-pudim-borda flex flex-col h-full shadow-2xl z-10">
          <div className="p-6 border-b border-pudim-borda">
            <h1 className="text-2xl font-black text-pudim-massa tracking-tighter">
              CADÊ MEU <br/><span className="text-pudim-caramelo">PUDIM?</span>
            </h1>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <NavItem href="/" icon={<LayoutDashboard size={20}/>} label="Dashboard" />
            <NavItem href="/estoque" icon={<Package size={20}/>} label="Estoque" />
            <NavItem href="/receitas" icon={<ChefHat size={20}/>} label="Receitas" />
            <NavItem href="/pedidos" icon={<ShoppingCart size={20}/>} label="Pedidos" />
            <NavItem href="/fabricacao" icon={<TestTube size={20}/>} label="Fabricação" />
            <NavItem href="/vendas" icon={<DollarSign size={20}/>} label="Vendas" />
          </nav>
        </aside>

        {/* Conteúdo Principal */}
        <main className="flex-1 flex flex-col h-full overflow-y-auto p-8 relative">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}

// Componente para padronizar os botões do menu
function NavItem({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 py-3 px-4 rounded-lg text-gray-400 hover:bg-pudim-superficie hover:text-pudim-massa transition-all border border-transparent hover:border-pudim-borda group">
      <span className="text-gray-500 group-hover:text-pudim-caramelo transition-colors">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  );
}