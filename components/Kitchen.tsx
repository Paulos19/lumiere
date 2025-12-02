
import React, { useState, useEffect } from 'react';
import { ModuleConfig, Recipe, RecipeSummary, OnboardingPreferences } from '../types';
import { generateMenuCatalog, generateFullRecipe, generateImage } from '../services/geminiService';
import RecipeCard from './RecipeCard';

interface KitchenProps {
  module: ModuleConfig;
  onBack: () => void;
  userPreferences?: OnboardingPreferences;
}

const CATEGORIES = [
  'Entrada',
  'Petisco',
  'Prato Principal',
  'Sobremesa',
  'Bebida Não Alcoólica'
];

type KitchenView = 'CATEGORIES' | 'MENU_LIST' | 'RECIPE_DETAIL';
type ComplexityFilter = 'Simples' | 'Elaborada';

const Kitchen: React.FC<KitchenProps> = ({ module, onBack, userPreferences }) => {
  const [view, setView] = useState<KitchenView>('CATEGORIES');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [menuList, setMenuList] = useState<RecipeSummary[]>([]);
  const [activeTab, setActiveTab] = useState<ComplexityFilter>('Simples');
  
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  // Error Handling State
  const [error, setError] = useState<string | null>(null);
  
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);

  // Scroll to top whenever view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  // 1. Load the Menu (50 items)
  const handleCategorySelect = async (category: string) => {
    setSelectedCategory(category);
    setLoading(true);
    setError(null);
    setLoadingText(`O Chef está elaborando 50 opções exclusivas de ${category}...`);
    
    try {
      const list = await generateMenuCatalog(module.promptModifier, category, userPreferences);
      if (!list || list.length === 0) {
        throw new Error("A lista de receitas retornou vazia.");
      }
      setMenuList(list);
      setView('MENU_LIST');
      // Reset tab to Simple by default or keep previous preference? Let's default to Simple (Popular)
      setActiveTab('Simples');
    } catch (e) {
      console.error(e);
      setError("Houve uma falha de comunicação com nossa cozinha experimental ao criar o menu. Por favor, verifique sua conexão ou tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Load Specific Recipe details
  const handleRecipeSelect = async (summary: RecipeSummary) => {
    setLoading(true);
    setError(null);
    setLoadingText(`Preparando mise en place para "${summary.title}"...`);
    
    try {
      // Step A: Text content
      const recipe = await generateFullRecipe(summary.title, module.promptModifier, selectedCategory, userPreferences);
      if (!recipe) throw new Error("Falha ao gerar detalhes da receita.");

      const recipeWithId = { ...recipe, id: summary.id }; // Attach ID
      setCurrentRecipe(recipeWithId); 
      
      // Step B: Main Image
      setLoadingText(`Fotografando o prato finalizado...`);
      try {
        const imageUrl = await generateImage(recipe.visualDescription, false);
        setCurrentRecipe({ ...recipeWithId, imageUrl });
      } catch (imgError) {
        console.warn("Imagem falhou, carregando receita sem imagem.", imgError);
        // Não bloqueia o fluxo se apenas a imagem falhar, mas mantém a receita
      }
      
      setView('RECIPE_DETAIL');
    } catch (e) {
      console.error(e);
      setError("Não foi possível finalizar a criação desta receita com o nível de detalhe exigido. Por favor, tente escolher outro prato ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER HELPERS ---

  const renderCategories = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 animate-slide-up">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => handleCategorySelect(cat)}
          disabled={loading}
          className="relative h-64 group border border-stone-800 rounded-sm overflow-hidden transition-all duration-500 hover:border-gold-500/50 hover:-translate-y-2"
        >
          <div className="absolute inset-0 bg-stone-900 group-hover:bg-stone-800 transition-colors"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            <span className="font-serif text-4xl text-stone-600 group-hover:text-gold-300 transition-colors mb-4 block scale-110">
                {cat === 'Entrada' && '🥗'}
                {cat === 'Petisco' && '🍢'}
                {cat === 'Prato Principal' && '🥘'}
                {cat === 'Sobremesa' && '🍰'}
                {cat === 'Bebida Não Alcoólica' && '🍹'}
            </span>
            <span className="font-sans uppercase tracking-widest text-sm font-bold text-stone-300 group-hover:text-white text-center border-b border-transparent group-hover:border-gold-500 pb-1 transition-all">
              {cat}
            </span>
            <span className="mt-6 text-[10px] text-stone-500 group-hover:text-gold-400 opacity-0 group-hover:opacity-100 transition-all uppercase tracking-widest">
              Ver Coleção
            </span>
          </div>
        </button>
      ))}
    </div>
  );

  const renderMenuList = () => {
    const filteredList = menuList.filter(item => item.complexityLevel === activeTab);

    return (
        <div className="animate-fade-in w-full max-w-5xl mx-auto">
          {/* Header & Back */}
          <div className="flex flex-col md:flex-row justify-between items-end mb-8 border-b border-gold-500/30 pb-4 gap-4">
            <div>
               <button onClick={() => setView('CATEGORIES')} className="text-gold-500 text-xs uppercase tracking-widest mb-2 hover:underline">← Escolher outra categoria</button>
               <h2 className="font-display text-3xl md:text-4xl text-white">Menu: <span className="text-gold-200">{selectedCategory}</span></h2>
            </div>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex justify-center mb-12">
            <div className="bg-stone-900 p-1 rounded-full border border-stone-800 flex relative">
                <button 
                    onClick={() => setActiveTab('Simples')}
                    className={`px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 relative z-10 ${
                        activeTab === 'Simples' 
                        ? 'text-deep-900 bg-gold-500 shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                        : 'text-stone-500 hover:text-gold-400'
                    }`}
                >
                    Clássicos & Populares
                </button>
                <button 
                    onClick={() => setActiveTab('Elaborada')}
                    className={`px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 relative z-10 ${
                        activeTab === 'Elaborada' 
                        ? 'text-deep-900 bg-gold-500 shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                        : 'text-stone-500 hover:text-gold-400'
                    }`}
                >
                    Alta Gastronomia
                </button>
            </div>
          </div>

          <div className="mb-4 text-center">
             <p className="font-serif italic text-stone-400 text-lg animate-fade-in">
                {activeTab === 'Simples' 
                    ? "Receitas afetivas, tradicionais e amadas por todos, com um toque especial." 
                    : "Criações sofisticadas, complexas e exclusivas para impressionar os paladares mais exigentes."}
             </p>
          </div>

          {/* LIST */}
          <div className="grid grid-cols-1 gap-4 animate-slide-up">
            {filteredList.map((item) => (
                <div 
                    key={item.id}
                    onClick={() => handleRecipeSelect(item)}
                    className="group flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-stone-900/50 border border-stone-800 hover:border-gold-500/40 hover:bg-stone-800 transition-all duration-300 cursor-pointer rounded-sm"
                >
                    <div className="flex-1 pr-4">
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-display text-xl text-stone-200 group-hover:text-gold-300 transition-colors">{item.title}</h3>
                            {item.complexityLevel === 'Elaborada' && (
                                 <span className="px-2 py-0.5 bg-gold-900/30 border border-gold-500/30 text-gold-400 text-[10px] uppercase tracking-wider rounded">Gourmet</span>
                            )}
                            {item.complexityLevel === 'Simples' && (
                                 <span className="px-2 py-0.5 bg-stone-800 border border-stone-700 text-stone-400 text-[10px] uppercase tracking-wider rounded">Popular</span>
                            )}
                        </div>
                        <p className="font-serif text-stone-400 text-sm italic group-hover:text-stone-300">{item.description}</p>
                    </div>
                    
                    <div className="mt-4 md:mt-0 flex items-center gap-6 border-t md:border-t-0 md:border-l border-stone-800 md:pl-6 pt-4 md:pt-0 w-full md:w-auto justify-between md:justify-end">
                         <div className="text-center">
                            <span className="block text-[10px] text-stone-600 uppercase tracking-widest">Execução</span>
                            <span className="text-stone-300 text-sm">{item.difficulty}</span>
                         </div>
                         <button className="w-8 h-8 rounded-full border border-stone-700 text-stone-500 flex items-center justify-center group-hover:bg-gold-500 group-hover:text-deep-900 group-hover:border-gold-500 transition-all">
                            →
                         </button>
                    </div>
                </div>
            ))}
            
            {filteredList.length === 0 && (
                 <div className="text-center py-20 bg-stone-900/30 border border-stone-800 border-dashed rounded">
                    <p className="text-stone-500 italic">O Chef está reorganizando esta seção...</p>
                 </div>
            )}
          </div>
        </div>
      );
  } 

  return (
    <div className="min-h-screen bg-deep-900 text-stone-100 flex flex-col items-center pt-8 px-4 pb-20 relative">
       {/* Background */}
       <div className={`fixed inset-0 bg-gradient-to-br ${module.color} opacity-10 pointer-events-none`}></div>
       
       {/* Error Modal */}
       {error && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-stone-900 border border-stone-700 shadow-[0_0_30px_rgba(0,0,0,0.8)] p-8 max-w-md w-full text-center relative rounded-sm">
                <div className="text-4xl mb-4 text-gold-500">⚠️</div>
                <h3 className="font-display text-2xl text-stone-200 mb-2">Pardon, Chef</h3>
                <p className="font-serif text-stone-400 italic mb-8 leading-relaxed">{error}</p>
                <button 
                    onClick={() => setError(null)}
                    className="px-8 py-3 bg-stone-800 hover:bg-gold-500 hover:text-deep-900 text-gold-400 border border-gold-500/30 hover:border-gold-500 transition-colors uppercase tracking-widest text-xs font-bold"
                >
                    Entendido
                </button>
            </div>
        </div>
       )}

       {/* Full Screen Loading Overlay */}
       {loading && (
             <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-deep-900/95 backdrop-blur-md transition-all duration-500">
                <div className="relative mb-8">
                     {/* Outer Ring */}
                     <div className="w-24 h-24 border-4 border-stone-800 rounded-full"></div>
                     {/* Inner Spinning Ring */}
                     <div className="absolute top-0 left-0 w-24 h-24 border-4 border-t-gold-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                     {/* Inner Counter-Spinning Ring */}
                     <div className="absolute top-2 left-2 w-20 h-20 border-4 border-b-gold-300 border-t-transparent border-r-transparent border-l-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
                </div>
                <p className="font-display text-3xl text-gold-100 animate-pulse text-center px-4 max-w-3xl drop-shadow-lg">{loadingText}</p>
                <p className="font-serif text-stone-400 italic mt-4 text-lg">Aguarde enquanto preparamos sua experiência...</p>
             </div>
        )}
      
      {/* Header */}
      <div className="z-10 w-full max-w-7xl mb-12 flex justify-between items-center border-b border-white/5 pb-6">
          <button 
            onClick={onBack}
            className="text-stone-500 hover:text-gold-400 transition-colors uppercase text-xs tracking-widest flex items-center gap-2"
          >
            ← Voltar ao Hall
          </button>
          <div className="text-center">
            <h1 className="font-display text-2xl text-gold-500 tracking-widest uppercase">{module.title}</h1>
            <span className="font-serif italic text-stone-500 text-sm">{module.subtitle}</span>
          </div>
          <div className="w-24"></div> {/* Balance Spacer */}
      </div>

      {/* Main Content Area */}
      <div className="z-10 w-full max-w-7xl min-h-[500px]">
        {view === 'CATEGORIES' && (
            <div className="text-center">
                 <h2 className="font-display text-4xl text-white mb-2">O que deseja servir?</h2>
                 <p className="text-stone-400 mb-12 font-serif italic">Selecione uma categoria para ver as sugestões do Chef</p>
                 {renderCategories()}
            </div>
        )}

        {view === 'MENU_LIST' && renderMenuList()}

        {view === 'RECIPE_DETAIL' && currentRecipe && (
            <RecipeCard 
                recipe={currentRecipe} 
                onClose={() => setView('MENU_LIST')} 
            />
        )}
      </div>
    </div>
  );
};

export default Kitchen;
