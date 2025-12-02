
import React, { useState, useEffect } from 'react';
import { ModuleConfig, AppSection, UserState, Recipe, OnboardingPreferences } from './types';
import ModuleCard from './components/ModuleCard';
import Kitchen from './components/Kitchen';
import BonusSection from './components/BonusSection';
import RecipeCard from './components/RecipeCard';
import Onboarding from './components/Onboarding';

// The Expanded Micro-SaaS Definitions
const MODULES: ModuleConfig[] = [
  // --- GRUPO 1: ESTILOS CULINÁRIOS ---
  {
    id: 'tradicao',
    title: 'Festin Royal',
    subtitle: 'A Tradição Clássica Mundial',
    description: 'Receitas opulentas de Natal e Ano Novo ao estilo europeu e americano. Perus, Assados, e acompanhamentos tradicionais globais.',
    icon: '👑',
    color: 'from-amber-900 to-yellow-900',
    promptModifier: 'Cozinha tradicional festiva clássica mundial. Opulenta, rica, uso de carnes nobres, frutas secas, castanhas. Estilo banquete real.'
  },
  {
    id: 'brasileiro',
    title: 'Héritage Tropical',
    subtitle: 'Clássicos Brasileiros',
    description: 'A alma do Natal brasileiro (Farofa, Salpicão, Chester, Rabanada) elevada ao nível de estrela Michelin. O simples feito com perfeição.',
    icon: '🇧🇷',
    color: 'from-green-900 to-yellow-900',
    promptModifier: 'Reinterpretação Gourmet dos clássicos brasileiros de Natal (Farofa rica, Salpicão, Maionese, Tender, Bacalhoada, Rabanada). Mantenha a identidade do prato mas com apresentação e técnicas da alta gastronomia.'
  },
  {
    id: 'gourmet',
    title: 'L\'Or Noir',
    subtitle: 'Alta Gastronomia Refinada',
    description: 'Para quem busca o extraordinário. Ingredientes raros, técnicas moleculares e empratamentos artísticos.',
    icon: '💎',
    color: 'from-slate-900 to-black',
    promptModifier: 'Alta gastronomia extrema. Ingredientes premium (trufas, caviar, açafrão, vieiras, wagyu). Técnicas avançadas (sous-vide, espumas, esferificação). Foco total em sofisticação e exclusividade.'
  },

  // --- GRUPO 2: DIETAS & SAÚDE ---
  {
    id: 'gluten_free',
    title: 'Liberté (Sem Glúten)',
    subtitle: 'Celíacos & Gluten Free',
    description: 'Segurança total para celíacos. Panificação e massas festivas sem trigo, usando farinhas nobres (amêndoas, arroz, coco).',
    icon: '🌾',
    color: 'from-orange-900 to-amber-800',
    promptModifier: 'Cozinha estritamente SEM GLÚTEN (Gluten-Free). Substitua farinha de trigo por mix de farinhas sem glúten de alta qualidade. Seguro para celíacos. Foco em texturas que imitam perfeitamente as originais.'
  },
  {
    id: 'lactose_free',
    title: 'Légèreté (Sem Lactose)',
    subtitle: 'Intolerantes à Lactose',
    description: 'Cremes, molhos e sobremesas ricas usando leites vegetais premium e queijos curados zero lactose.',
    icon: '🥛',
    color: 'from-blue-900 to-sky-900',
    promptModifier: 'Cozinha estritamente SEM LACTOSE (Dairy-Free ou Lac-Free). Use leites vegetais gordos (castanha, coco) ou produtos enzimados. Garanta a cremosidade e o sabor de queijo/leite sem causar desconforto.'
  },
  {
    id: 'keto',
    title: 'Cétogène Chic',
    subtitle: 'Low Carb & Keto',
    description: 'Baixo carboidrato, gorduras boas e proteínas nobres. Festas sem culpa e sem inchaço.',
    icon: '🥑',
    color: 'from-emerald-900 to-teal-900',
    promptModifier: 'Dieta Cetogênica (Keto) e Low Carb. Altíssimo foco em proteínas e gorduras boas. Zero farinhas brancas, zero açúcar. Use farinha de amêndoas, eritritol, carnes gordas, queijos. Sofisticação sem carboidratos.'
  },
  {
    id: 'sugar_free',
    title: 'Douceur Absolue',
    subtitle: 'Zero Açúcar',
    description: 'Doçura vinda da natureza. Sobremesas e pratos incríveis para quem cortou o açúcar refinado da dieta.',
    icon: '🍯',
    color: 'from-pink-900 to-rose-900',
    promptModifier: 'Cozinha ZERO AÇÚCAR (Sugar-Free). Use adoçantes naturais de baixo índice glicêmico (Xilitol, Eritritol, Stevia, Frutas). Foco em sobremesas que não parecem dietéticas. Apresentação luxuriante.'
  },
  {
    id: 'hipertensos',
    title: 'Coeur Sain',
    subtitle: 'Hipertensos (Baixo Sódio)',
    description: 'Explosão de sabor através de especiarias, ervas frescas e marinadas, sem depender do sal.',
    icon: '❤️',
    color: 'from-red-900 to-red-950',
    promptModifier: 'Cozinha para HIPERTENSOS (Baixo Sódio). Substitua o sal por ervas frescas, especiarias, limão, alho e marinadas complexas. O sabor deve vir dos temperos naturais, não do sal.'
  },

  // --- GRUPO 3: VEGETAL ---
  {
    id: 'vegano',
    title: 'Jardin Pur',
    subtitle: 'Vegano Estrito',
    description: '100% Plant-Based. A celebração dos vegetais sem nenhum derivado animal, com texturas surpreendentes.',
    icon: '🌱',
    color: 'from-green-900 to-emerald-950',
    promptModifier: 'Cozinha VEGANA (Plant-Based). Zero produtos de origem animal (nem mel, nem ovos). Foco em cogumelos, grãos, leguminosas, vegetais assados. Nada de "carne de soja" processada barata, use vegetais inteiros de forma nobre.'
  },
  {
    id: 'vegetariano',
    title: 'Harmonie',
    subtitle: 'Ovolacto-Vegetariano',
    description: 'O melhor dos queijos, ovos e vegetais. Pratos ricos e gratinados que dispensam a carne.',
    icon: '🧀',
    color: 'from-lime-900 to-green-900',
    promptModifier: 'Cozinha OVOLACTO-VEGETARIANA. Sem carnes, mas com uso livre de ovos de qualidade, queijos nobres, manteiga e creme de leite. Pratos ricos, gratinados e suflês.'
  },

  // --- GRUPO 4: PÚBLICOS ESPECIAIS ---
  {
    id: 'kids',
    title: 'Petit Gourmet',
    subtitle: 'Linha Kids',
    description: 'Pratos lúdicos, coloridos e saudáveis que as crianças vão amar comer na noite de festa.',
    icon: '🧸',
    color: 'from-indigo-900 to-purple-900',
    promptModifier: 'Culinária INFANTIL (Kids) Festiva. Pratos coloridos, lúdicos, fáceis de comer (finger food), saudáveis mas atrativos visualmente. Formatos divertidos, sabores suaves que agradam o paladar infantil.'
  },
  {
    id: 'budget',
    title: 'Trésor Économique',
    subtitle: 'Receitas Budget',
    description: 'Luxo acessível. Como transformar ingredientes baratos em banquetes inesquecíveis através da técnica.',
    icon: '💰',
    color: 'from-stone-800 to-stone-900',
    promptModifier: 'Receitas ECONÔMICAS (Budget Friendly). Ingredientes acessíveis e baratos (frango, porco, batata, frutas da estação) transformados em pratos de luxo através de técnicas de chef e apresentação impecável.'
  },
  {
    id: 'express',
    title: 'Temps Précieux',
    subtitle: 'Receitas Express (20min)',
    description: 'Sofisticação instantânea. Pratos impressionantes que ficam prontos em até 20 minutos para salvar sua noite.',
    icon: '⚡',
    color: 'from-cyan-900 to-blue-900',
    promptModifier: 'Receitas EXPRESS (Rápidas). Tempo de preparo total abaixo de 20-30 minutos. Foco em praticidade, pouca louça, mas resultado visualmente impactante e saboroso.'
  }
];

// Helper to parse time strings like "1h 30min", "45 min", "2 horas" into minutes for sorting
const parsePrepTime = (timeStr: string): number => {
  const normalized = timeStr.toLowerCase();
  let minutes = 0;
  
  // Try to find hours
  const hoursMatch = normalized.match(/(\d+)\s*(?:h|hora)/);
  if (hoursMatch) minutes += parseInt(hoursMatch[1]) * 60;
  
  // Try to find minutes
  const minMatch = normalized.match(/(\d+)\s*(?:m|min)/);
  if (minMatch) minutes += parseInt(minMatch[1]);
  
  // Fallback: if just a number is present (unlikely but possible), assume minutes
  if (!hoursMatch && !minMatch) {
     const num = normalized.match(/(\d+)/);
     if (num) minutes += parseInt(num[1]);
  }
  
  return minutes === 0 ? 999 : minutes; // Push unparseable times to end
};

const App: React.FC = () => {
  const [userState, setUserState] = useState<UserState>('guest');
  const [currentSection, setCurrentSection] = useState<AppSection>(AppSection.LANDING);
  const [activeModule, setActiveModule] = useState<ModuleConfig | null>(null);
  const [onboardingPrefs, setOnboardingPrefs] = useState<OnboardingPreferences | null>(null);
  
  // Saved Recipes State
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [viewSavedRecipe, setViewSavedRecipe] = useState<Recipe | null>(null);
  
  // Advanced Filter State
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<'recent' | 'time' | 'alpha'>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Time Filter State
  const [timeFilter, setTimeFilter] = useState<'all' | 'under30' | '30to60' | 'over60'>('all');

  // Scroll to top when section changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentSection]);

  useEffect(() => {
    // Load saved recipes when entering dashboard
    if (currentSection === AppSection.DASHBOARD) {
        const saved = JSON.parse(localStorage.getItem('lumiere_saved_recipes') || '[]') as Recipe[];
        setSavedRecipes(saved);
    }
  }, [currentSection]);

  // Derived state for filtering
  const availableTags = Array.from(new Set(savedRecipes.flatMap(r => r.dietTags || []))).sort();

  // Toggle Tag Selection
  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };

  const processedRecipes = savedRecipes
    .filter(r => {
      // 1. Tag Filter (AND logic)
      const matchesTags = selectedTags.length === 0 || selectedTags.every(tag => r.dietTags?.includes(tag));
      
      // 2. Search Query (Title)
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase());
      
      // 3. Time Filter
      const timeMinutes = parsePrepTime(r.prepTime);
      let matchesTime = true;
      if (timeFilter === 'under30') matchesTime = timeMinutes <= 30;
      else if (timeFilter === '30to60') matchesTime = timeMinutes > 30 && timeMinutes <= 60;
      else if (timeFilter === 'over60') matchesTime = timeMinutes > 60;
      
      return matchesTags && matchesSearch && matchesTime;
    })
    .sort((a, b) => {
      if (sortOption === 'time') {
        return parsePrepTime(a.prepTime) - parsePrepTime(b.prepTime);
      }
      if (sortOption === 'alpha') {
        return a.title.localeCompare(b.title);
      }
      return 0; // 'recent' relies on the array order (last added usually at end, but let's assume array order is insert order)
    });
    
  // Reverse array for 'recent' if we assume push() was used for adding (newest last). 
  // If we want newest first visually, we reverse map.
  const displayRecipes = sortOption === 'recent' ? [...processedRecipes].reverse() : processedRecipes;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setUserState('authenticated');
    // Start Onboarding
    setCurrentSection(AppSection.ONBOARDING);
  };

  const handleOnboardingComplete = (prefs: OnboardingPreferences) => {
      setOnboardingPrefs(prefs);
      setCurrentSection(AppSection.DASHBOARD);
  }

  const handleModuleSelect = (module: ModuleConfig) => {
    setActiveModule(module);
    setCurrentSection(AppSection.KITCHEN);
  };

  // --- RENDERING ---

  if (currentSection === AppSection.LANDING) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden font-sans">
        {/* Hero Background with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center z-0 scale-105 animate-[pulse_10s_ease-in-out_infinite]"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1544025162-d76690b67f11?q=80&w=2960&auto=format&fit=crop")' }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40 z-10"></div>

        {/* Content */}
        <div className="relative z-20 flex flex-col items-center justify-center min-h-screen px-4 text-center">
          <div className="mb-8 border-b-2 border-gold-500 pb-2">
            <h1 className="font-display text-5xl md:text-7xl text-white tracking-widest uppercase shadow-black drop-shadow-lg">
              Lumière Festin
            </h1>
          </div>
          <p className="font-serif text-xl md:text-2xl text-stone-300 italic mb-12 max-w-2xl font-light">
            Onde a inteligência artificial encontra a alta gastronomia para suas celebrações de fim de ano.
          </p>

          <div className="bg-black/40 backdrop-blur-md p-8 border border-white/10 rounded-sm w-full max-w-md shadow-2xl">
            <form onSubmit={handleLogin} className="flex flex-col gap-6">
              <div>
                <label className="block text-left text-xs uppercase tracking-widest text-gold-500 mb-2">Seu convite exclusivo (Email)</label>
                <input 
                  type="email" 
                  required 
                  className="w-full bg-stone-900/80 border border-stone-700 text-white px-4 py-3 focus:border-gold-500 outline-none transition-colors rounded-sm"
                  placeholder="chef@exemplo.com"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-gold-500 text-deep-900 font-bold uppercase tracking-widest py-4 hover:bg-white transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.4)]"
              >
                Entrar no Atelier
              </button>
            </form>
          </div>
          
          <p className="mt-8 text-stone-500 text-xs tracking-widest uppercase">Experiência Digital Premium</p>
        </div>
      </div>
    );
  }

  if (currentSection === AppSection.ONBOARDING) {
      return <Onboarding onComplete={handleOnboardingComplete} />
  }

  if (currentSection === AppSection.KITCHEN && activeModule) {
    return <Kitchen 
        module={activeModule} 
        onBack={() => setCurrentSection(AppSection.DASHBOARD)} 
        userPreferences={activeModule.isPersonalized ? onboardingPrefs || undefined : undefined}
    />;
  }

  if (currentSection === AppSection.BONUS) {
    return <BonusSection onBack={() => setCurrentSection(AppSection.DASHBOARD)} />;
  }

  // Dashboard View
  return (
    <div className="min-h-screen bg-deep-900 text-stone-100 p-8 font-sans">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-16 pt-8 border-b border-white/5 pb-8 gap-4">
        <div>
           <h2 className="font-display text-2xl text-white tracking-widest text-center md:text-left">Lumière Festin</h2>
           <p className="text-stone-500 text-xs uppercase tracking-widest mt-1 text-center md:text-left">Dashboard do Chef</p>
        </div>
        <button 
          onClick={() => setCurrentSection(AppSection.BONUS)}
          className="px-6 py-2 border border-gold-500/50 text-gold-400 hover:bg-gold-500 hover:text-deep-900 transition-colors uppercase text-xs tracking-widest"
        >
          🎁 Acessar Bônus Exclusive
        </button>
      </header>

      <main className="max-w-7xl mx-auto">
        <h3 className="font-serif text-3xl md:text-4xl text-center mb-4 text-stone-200">Escolha seu Atelier Gastronômico</h3>
        <p className="text-center text-stone-500 mb-16 max-w-2xl mx-auto">
          Selecione o perfil de menu desejado para iniciar a criação de sua experiência festiva.
        </p>

        {/* PERSONALIZED MODULE (Sur Mesure) */}
        {onboardingPrefs && (
             <div className="mb-12 animate-fade-in">
                 <div className="text-center mb-4">
                     <span className="text-gold-500 text-xs uppercase tracking-widest">Recomendação do Concierge</span>
                 </div>
                 <div className="max-w-md mx-auto">
                    <ModuleCard 
                        module={{
                            id: 'personalizado',
                            title: 'Le Menu Sur Mesure',
                            subtitle: 'Criado Especialmente para Você',
                            description: `Menu ajustado para ${onboardingPrefs.guestCount} convidados, nível ${onboardingPrefs.difficulty} e orçamento ${onboardingPrefs.budget}.`,
                            icon: '👨‍🍳',
                            color: 'from-gold-700 to-yellow-800',
                            promptModifier: '', // Handled dynamically in Kitchen via userPreferences
                            isPersonalized: true
                        }}
                        onClick={() => handleModuleSelect({
                            id: 'personalizado',
                            title: 'Le Menu Sur Mesure',
                            subtitle: 'Personalizado',
                            description: '',
                            icon: '👨‍🍳',
                            color: 'from-gold-700 to-yellow-800',
                            promptModifier: '',
                            isPersonalized: true
                        })}
                    />
                 </div>
             </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
          {MODULES.map((module) => (
            <ModuleCard 
              key={module.id} 
              module={module} 
              onClick={() => handleModuleSelect(module)} 
            />
          ))}
        </div>

        {/* Saved Recipes Section */}
        {savedRecipes.length > 0 && (
            <div className="animate-fade-in border-t border-white/5 pt-16">
                 <div className="flex flex-col items-center mb-8">
                     <h3 className="font-serif text-3xl md:text-4xl text-stone-200 mb-2">Minha Coleção Privada</h3>
                     <p className="text-stone-500 text-center max-w-2xl">Suas receitas selecionadas e salvas.</p>
                 </div>
                 
                 {/* Toolbar: Search, Filters & Sort */}
                 <div className="flex flex-col xl:flex-row justify-between items-center gap-6 mb-10 bg-stone-900/50 p-4 border border-white/5 rounded-sm">
                    
                    <div className="flex flex-col md:flex-row items-center gap-6 w-full xl:w-auto">
                        {/* Search Bar */}
                        <div className="relative w-full md:w-64">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 text-xs">🔍</span>
                            <input 
                                type="text" 
                                placeholder="Buscar pelo nome..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-stone-900 border border-stone-800 text-stone-300 text-xs px-4 py-2 pl-9 rounded focus:border-gold-500 outline-none transition-colors uppercase tracking-wider placeholder-stone-600"
                            />
                        </div>

                        {/* Filters */}
                        <div className="flex flex-wrap gap-2 items-center justify-center">
                            <span className="text-[10px] uppercase text-stone-500 tracking-widest mr-2 hidden md:inline">Dietas:</span>
                            {availableTags.map((tag: string) => (
                                <button 
                                key={tag}
                                onClick={() => toggleTag(tag)}
                                className={`px-3 py-1 text-[10px] uppercase tracking-widest rounded transition-all duration-300 border ${
                                    selectedTags.includes(tag)
                                    ? 'bg-gold-500 text-deep-900 border-gold-500' 
                                    : 'border-stone-700 text-stone-400 hover:border-gold-500 hover:text-gold-500'
                                }`}
                                >
                                {tag}
                                </button>
                            ))}
                            {selectedTags.length > 0 && (
                                <button onClick={() => setSelectedTags([])} className="text-[10px] text-red-400 hover:text-red-300 ml-2 border-b border-red-900/50">Limpar</button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-6 w-full xl:w-auto justify-center xl:justify-end">
                        {/* Time Filter */}
                        <div className="flex items-center gap-2">
                             <span className="text-[10px] uppercase text-stone-500 tracking-widest mr-1">Tempo:</span>
                             <div className="flex bg-stone-900 rounded p-1 border border-stone-800">
                                 <button 
                                    onClick={() => setTimeFilter('all')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${timeFilter === 'all' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    Todos
                                 </button>
                                 <button 
                                    onClick={() => setTimeFilter('under30')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${timeFilter === 'under30' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    &le;30m
                                 </button>
                                 <button 
                                    onClick={() => setTimeFilter('30to60')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${timeFilter === '30to60' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    30-60m
                                 </button>
                                 <button 
                                    onClick={() => setTimeFilter('over60')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${timeFilter === 'over60' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    &gt;60m
                                 </button>
                             </div>
                        </div>

                        {/* Sort */}
                        <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 pl-0 md:pl-6">
                             <span className="text-[10px] uppercase text-stone-500 tracking-widest mr-1">Ordem:</span>
                             <div className="flex bg-stone-900 rounded p-1 border border-stone-800">
                                 <button 
                                    onClick={() => setSortOption('recent')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${sortOption === 'recent' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    Recentes
                                 </button>
                                 <button 
                                    onClick={() => setSortOption('alpha')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${sortOption === 'alpha' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    A-Z
                                 </button>
                                 <button 
                                    onClick={() => setSortOption('time')}
                                    className={`px-3 py-1 rounded text-[10px] uppercase tracking-widest transition-colors ${sortOption === 'time' ? 'bg-stone-800 text-gold-400' : 'text-stone-500 hover:text-stone-300'}`}
                                 >
                                    Tempo
                                 </button>
                             </div>
                        </div>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {displayRecipes.length > 0 ? (
                        displayRecipes.map((recipe) => (
                            <div 
                                key={recipe.id}
                                onClick={() => setViewSavedRecipe(recipe)}
                                className="bg-stone-900/50 border border-stone-800 p-0 rounded-sm hover:border-gold-500/40 cursor-pointer group overflow-hidden transition-all duration-500"
                            >
                                <div className="h-40 overflow-hidden relative">
                                    {recipe.imageUrl ? (
                                        <img src={recipe.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={recipe.title} />
                                    ) : (
                                        <div className="w-full h-full bg-stone-800 flex items-center justify-center text-stone-600">Sem Foto</div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors"></div>
                                    {/* Quick Badge */}
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur px-2 py-1 text-[9px] uppercase tracking-widest text-gold-500 border border-gold-500/20">
                                        {recipe.category}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h4 className="font-display text-xl text-stone-200 mt-0 mb-2 group-hover:text-gold-300 transition-colors line-clamp-1">{recipe.title}</h4>
                                    <div className="flex justify-between items-center text-stone-500 text-sm font-serif italic border-b border-stone-800 pb-3 mb-3">
                                        <span>{recipe.complexityRating}</span>
                                        <span>{recipe.prepTime}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {recipe.dietTags.slice(0, 3).map(tag => (
                                          <span key={tag} className="text-[9px] px-1.5 py-0.5 border border-stone-800 bg-stone-800/50 rounded text-stone-400">{tag}</span>
                                      ))}
                                      {(recipe.dietTags.length > 3) && <span className="text-[9px] text-stone-600 self-center">+{recipe.dietTags.length - 3}</span>}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-3 text-center py-20 text-stone-500 italic font-serif bg-stone-900/20 rounded border border-stone-800/50 border-dashed">
                            Nenhuma receita encontrada para os filtros ou busca atual.
                        </div>
                    )}
                 </div>
            </div>
        )}
      </main>

      {/* Overlay for Saved Recipe View */}
      {viewSavedRecipe && (
        <RecipeCard 
            recipe={viewSavedRecipe} 
            onClose={() => setViewSavedRecipe(null)}
        />
      )}

      <footer className="max-w-7xl mx-auto mt-24 text-center text-stone-600 text-xs uppercase tracking-widest border-t border-white/5 pt-8">
        <p>&copy; 2024 Lumière Festin. Todos os direitos reservados. Design by AI.</p>
      </footer>
    </div>
  );
};

export default App;
