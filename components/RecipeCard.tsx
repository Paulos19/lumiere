

import React, { useState, useEffect, useRef } from 'react';
import { Recipe, ShoppingList } from '../types';
import { generateImage, generateCookingVideo, generateShoppingList } from '../services/geminiService';

interface RecipeCardProps {
  recipe: Recipe;
  onClose: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClose }) => {
  const [showSteps, setShowSteps] = useState(false);
  const [stepImages, setStepImages] = useState<Record<number, string>>({});
  const [loadingStep, setLoadingStep] = useState<number | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  
  // Shopping List State
  const [showShoppingModal, setShowShoppingModal] = useState(false);
  const [shoppingList, setShoppingList] = useState<ShoppingList | null>(null);
  const [loadingShopping, setLoadingShopping] = useState(false);

  // Video State
  const [videoUrl, setVideoUrl] = useState<string | undefined>(recipe.videoUrl);
  const [loadingVideo, setLoadingVideo] = useState(false);

  // Reference for scrolling to top
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Force scroll to top when component mounts
    if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
    }

    // Check if recipe is already saved
    if (recipe.id) {
        const savedRecipes = JSON.parse(localStorage.getItem('lumiere_saved_recipes') || '[]');
        const exists = savedRecipes.some((r: Recipe) => r.id === recipe.id);
        setIsSaved(exists);
    }
  }, [recipe.id]);

  const toggleSaveRecipe = () => {
    if (!recipe.id) return;

    const savedRecipes = JSON.parse(localStorage.getItem('lumiere_saved_recipes') || '[]');
    
    if (isSaved) {
        // Remove
        const filtered = savedRecipes.filter((r: Recipe) => r.id !== recipe.id);
        localStorage.setItem('lumiere_saved_recipes', JSON.stringify(filtered));
        setIsSaved(false);
    } else {
        // Add
        savedRecipes.push(recipe);
        localStorage.setItem('lumiere_saved_recipes', JSON.stringify(savedRecipes));
        setIsSaved(true);
    }
  };

  const handleGenerateStepImage = async (index: number, prompt: string) => {
    if (stepImages[index]) return;
    
    setLoadingStep(index);
    try {
      const url = await generateImage(prompt, true);
      setStepImages(prev => ({ ...prev, [index]: url }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStep(null);
    }
  };

  const handleGenerateVideo = async () => {
    if (videoUrl) return;
    setLoadingVideo(true);
    try {
      // Summarize steps for the video prompt
      const stepsSummary = recipe.instructions.slice(0, 5).join('; ');
      const url = await generateCookingVideo(recipe.title, recipe.visualDescription, stepsSummary);
      setVideoUrl(url);
    } catch (e: any) {
      console.error("Video failed", e);
      if (e.message && (e.message.includes("API Key") || e.message.includes("Requested entity"))) {
          alert("Configuração Necessária: " + e.message);
      } else {
          alert("O estúdio de filmagem está ocupado no momento. Tente novamente em alguns segundos.");
      }
    } finally {
      setLoadingVideo(false);
    }
  };
  
  const handlePrint = () => {
      window.print();
  };
  
  const handleGenerateShoppingList = async () => {
      setShowShoppingModal(true);
      if(shoppingList) return;
      
      setLoadingShopping(true);
      try {
          const list = await generateShoppingList(recipe.ingredients, recipe.portions);
          setShoppingList(list);
      } catch (e) {
          console.error(e);
      } finally {
          setLoadingShopping(false);
      }
  }
  
  const shareWhatsApp = () => {
      if(!shoppingList) return;
      
      let text = `*Lista de Compras - Lumière Festin*\n\n`;
      text += `🍽️ *Receita:* ${recipe.title}\n`;
      text += `👥 *Serve:* ${recipe.portions}\n\n`;
      text += `*Ingredientes Necessários:*\n`;
      shoppingList.items.forEach(item => {
          text += `- ${item.quantity} ${item.name}\n`;
      });
      text += `\n💰 *Total Estimado:* ${shoppingList.totalEstimated}\n`;
      text += `\n_Gerado por Lumière Festin AI_`;
      
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <div className="print-container fixed inset-0 z-[60] flex items-center justify-center p-0 md:p-4 bg-black/95 backdrop-blur-md animate-fade-in">
      <div 
        ref={scrollRef}
        className="print-container relative bg-stone-900 w-full max-w-6xl md:rounded-sm border border-gold-500/20 shadow-2xl overflow-y-auto h-full md:h-[95vh] md:my-4 animate-slide-up scroll-smooth"
      >
        
        {/* Close Button - Hidden on Print */}
        <button 
          onClick={onClose}
          className="no-print fixed md:absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-black/60 backdrop-blur text-white flex items-center justify-center hover:bg-gold-500 hover:text-black transition-colors border border-white/20"
        >
          ✕
        </button>

        {/* Hero Image */}
        <div className="print-hero w-full h-[55vh] relative group">
          {recipe.imageUrl ? (
            <img 
              src={recipe.imageUrl} 
              alt={recipe.title} 
              className="w-full h-full object-cover transition-transform duration-[20s] group-hover:scale-105"
            />
          ) : (
             <div className="w-full h-full bg-stone-800 flex flex-col items-center justify-center gap-4 animate-pulse">
               <span className="text-gold-500 text-5xl">📸</span>
               <span className="text-stone-500 font-serif tracking-widest uppercase text-sm">Revelando fotografia...</span>
             </div>
          )}
          <div className="no-print absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/20 to-transparent"></div>
          
          <div className="absolute bottom-0 left-0 p-6 md:p-12 w-full flex flex-col md:flex-row items-end justify-between">
            <div className="max-w-4xl">
                <div className="no-print flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-gold-500 text-deep-900 text-[10px] font-bold uppercase tracking-widest">{recipe.category}</span>
                <span className="px-3 py-1 bg-stone-900/80 backdrop-blur text-gold-200 border border-gold-500/30 text-[10px] font-bold uppercase tracking-widest">
                    {recipe.complexityRating}
                </span>
                </div>
                <h2 className="font-display text-4xl md:text-6xl text-gold-100 mb-4 drop-shadow-xl leading-none">{recipe.title}</h2>
                <div className="flex items-center gap-4 text-stone-300 font-serif italic text-lg md:text-xl border-l-4 border-gold-500 pl-4 bg-gradient-to-r from-black/50 to-transparent p-2 rounded-r">
                   {recipe.description}
                </div>
            </div>
            
            {/* Generate Video Button Floating on Hero */}
            <div className="no-print mt-6 md:mt-0 relative z-20">
                 {!videoUrl && !loadingVideo && (
                    <button 
                        onClick={handleGenerateVideo}
                        className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-white hover:to-stone-200 text-deep-900 font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(212,175,55,0.5)] rounded-sm transition-all hover:scale-105 animate-pulse"
                    >
                        <span className="text-2xl">🎬</span>
                        <div className="text-left">
                            <span className="block text-[10px] opacity-80">Cinema Mode</span>
                            <span className="block text-sm">Assistir Preparo (IA)</span>
                        </div>
                    </button>
                 )}
            </div>
          </div>
        </div>

        {/* VIDEO PLAYER SECTION */}
        {(loadingVideo || videoUrl) && (
            <div className="no-print w-full bg-black border-y border-gold-500/30 relative">
                <div className="max-w-4xl mx-auto py-8 px-4">
                    <h3 className="font-display text-gold-400 text-center mb-4 flex items-center justify-center gap-2">
                        <span>✨</span> Experiência Cinematográfica <span>✨</span>
                    </h3>
                    
                    {loadingVideo ? (
                        <div className="aspect-video w-full bg-stone-900 rounded border border-stone-800 flex flex-col items-center justify-center">
                            <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-gold-200 font-display animate-pulse">Luz, Câmera, Ação...</p>
                            <p className="text-stone-500 text-sm font-serif italic mt-2">Renderizando vídeo ultra-realista com Veo...</p>
                        </div>
                    ) : (
                        <div className="aspect-video w-full bg-black rounded shadow-2xl relative group">
                            <video 
                                src={videoUrl} 
                                controls 
                                autoPlay 
                                playsInline
                                loop 
                                className="w-full h-full object-cover rounded border border-stone-800"
                            />
                            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-[10px] text-stone-300 flex items-center gap-2">
                                <span>🎵</span> Som Ambiente Suave
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Info Bar */}
        <div className="no-print grid grid-cols-2 md:grid-cols-4 border-b border-stone-800 bg-stone-900 sticky top-0 z-40 shadow-xl">
             <div className="p-4 md:p-6 text-center border-r border-stone-800 border-b md:border-b-0">
                <span className="block text-[9px] text-gold-500 uppercase tracking-widest mb-1">Tempo de Preparo</span>
                <span className="text-white font-sans text-lg">{recipe.prepTime}</span>
             </div>
             <div className="p-4 md:p-6 text-center border-r md:border-r border-stone-800 border-b md:border-b-0 bg-stone-800/30">
                <span className="block text-[9px] text-gold-500 uppercase tracking-widest mb-1">Rendimento</span>
                <span className="text-white font-sans text-lg font-bold text-gold-100">{recipe.portions}</span>
             </div>
             <div className="p-4 md:p-6 text-center border-r border-stone-800">
                <span className="block text-[9px] text-gold-500 uppercase tracking-widest mb-1">Dificuldade</span>
                <span className="text-white font-sans text-lg">{recipe.difficulty}</span>
             </div>
             <div className="p-4 md:p-6 flex items-center justify-center">
                <button 
                    onClick={toggleSaveRecipe}
                    className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all duration-300 font-bold uppercase tracking-widest text-[10px] w-full justify-center
                        ${isSaved 
                            ? 'bg-gold-500 text-deep-900 border-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.4)]' 
                            : 'bg-transparent text-gold-400 border-gold-500/30 hover:border-gold-500'}`}
                >
                    <span className="text-base">{isSaved ? '★' : '☆'}</span>
                    {isSaved ? 'Salvo' : 'Salvar'}
                </button>
             </div>
        </div>

        {/* Content Body */}
        <div className="print-grid p-6 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-12 bg-stone-900">
          
          {/* Left: Ingredients & Nutrition */}
          <div className="md:col-span-4 space-y-10">
            <div>
                <h3 className="font-display text-2xl text-gold-400 mb-6 flex items-center gap-3">
                    <span className="text-3xl">📜</span>
                    <span>Ingredientes</span>
                </h3>
                <ul className="space-y-4 font-sans text-stone-300 font-light text-sm md:text-base">
                {recipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-4 p-4 bg-stone-800/30 rounded-sm border border-transparent hover:border-gold-500/20 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-600 mt-2 flex-shrink-0"></span>
                    <span className="leading-relaxed">{ing}</span>
                    </li>
                ))}
                </ul>
                
                {/* NEW: Shopping List Button */}
                <button 
                  onClick={handleGenerateShoppingList}
                  className="no-print mt-8 w-full py-4 border border-gold-500/50 text-gold-400 uppercase tracking-widest text-xs font-bold hover:bg-gold-500 hover:text-deep-900 transition-colors flex items-center justify-center gap-2"
                >
                    <span>🛒</span> Gerar Lista de Compras
                </button>
                
                 {/* NEW: Print Button */}
                <button 
                  onClick={handlePrint}
                  className="no-print mt-4 w-full py-4 bg-white/5 text-stone-300 uppercase tracking-widest text-xs hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                >
                    <span>🖨️</span> Imprimir PDF Premium
                </button>
            </div>

            <div className="print-section p-6 bg-gradient-to-br from-stone-800 to-stone-900 border border-gold-500/20 rounded-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 text-6xl opacity-5 text-gold-500">👨‍🍳</div>
              <h4 className="font-display text-gold-300 mb-3 text-lg relative z-10">Toque do Chef (Empratamento)</h4>
              <p className="font-serif italic text-stone-400 leading-relaxed text-sm relative z-10">"{recipe.platingTips}"</p>
            </div>
            
            {/* Functional & Health Notes */}
            {(recipe.functionalNotes || recipe.macros) && (
                <div className="print-section p-6 bg-stone-900 border-l-2 border-green-700/50 rounded-r-sm">
                    {recipe.functionalNotes && (
                        <div className="mb-4">
                            <h4 className="text-xs uppercase tracking-widest text-green-500 mb-2">Nota Clínica</h4>
                            <p className="text-stone-400 text-xs italic">{recipe.functionalNotes}</p>
                        </div>
                    )}
                    {recipe.macros && (
                        <div>
                             <h4 className="text-xs uppercase tracking-widest text-green-500 mb-2">Nutrição (Por Porção)</h4>
                             <div className="grid grid-cols-2 gap-2 text-xs text-stone-300">
                                 <div>Calorias: <span className="text-white">{recipe.macros.calories}</span></div>
                                 <div>Proteína: <span className="text-white">{recipe.macros.protein}</span></div>
                                 <div>Carbo: <span className="text-white">{recipe.macros.carbs}</span></div>
                                 <div>Gordura: <span className="text-white">{recipe.macros.fat}</span></div>
                             </div>
                        </div>
                    )}
                </div>
            )}

            <div className="no-print flex flex-wrap gap-2">
                {recipe.dietTags.map(tag => (
                    <span key={tag} className="px-2 py-1 text-[10px] uppercase tracking-widest border border-stone-800 text-stone-500 rounded bg-stone-900">
                        {tag}
                    </span>
                ))}
            </div>
          </div>

          {/* Right: Instructions */}
          <div className="md:col-span-8">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-stone-800 pb-6 gap-4">
                <h3 className="font-display text-3xl text-gold-400">Modo de Preparo</h3>
                <div className="no-print text-stone-500 text-xs italic">
                    <span className="text-gold-500 mr-2">💡</span>
                    Dica: Visualize cada passo com IA.
                </div>
             </div>

            <div className="space-y-12">
              {recipe.instructions.map((step, i) => (
                <div key={i} className="print-section relative pl-6 md:pl-0">
                  <div className="flex flex-col md:flex-row gap-6">
                      {/* Step Number Column */}
                      <div className="flex-shrink-0 hidden md:flex flex-col items-center">
                          <span className="w-12 h-12 rounded-full bg-stone-900 border border-gold-500 text-gold-400 flex items-center justify-center font-display text-xl shadow-[0_0_10px_rgba(212,175,55,0.2)]">
                            {i + 1}
                          </span>
                          {i !== recipe.instructions.length - 1 && <div className="no-print w-px h-full bg-stone-800 my-2"></div>}
                      </div>

                      {/* Content Column */}
                      <div className="flex-1 pb-8 border-b border-stone-800/50 last:border-0 last:pb-0">
                          <span className="md:hidden inline-block mb-2 w-8 h-8 rounded-full bg-stone-800 border border-gold-500/50 text-gold-400 text-center leading-8 font-display text-sm mr-2">
                            {i + 1}
                          </span>
                          
                          <p className="font-sans text-lg md:text-xl text-stone-200 leading-relaxed font-light mb-6">
                            {step}
                          </p>

                          {/* Individual Step Action Area */}
                          {recipe.stepPrompts && recipe.stepPrompts[i] && (
                            <div className="no-print mt-4">
                                {stepImages[i] ? (
                                    <div className="relative rounded-sm overflow-hidden border border-stone-700 shadow-2xl group animate-fade-in">
                                        <img 
                                            src={stepImages[i]} 
                                            alt={`Passo ${i+1}`} 
                                            className="w-full object-cover max-h-[400px] transition-transform duration-700 group-hover:scale-105" 
                                        />
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur p-2 text-center text-xs text-gold-200 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                            Imagem do Passo {i+1}
                                        </div>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => recipe.stepPrompts && handleGenerateStepImage(i, recipe.stepPrompts[i])}
                                        disabled={loadingStep === i}
                                        className="w-full md:w-auto flex items-center justify-center gap-3 px-6 py-3 bg-stone-800/30 border border-stone-700 hover:border-gold-500 hover:bg-stone-800/50 text-stone-400 hover:text-gold-400 transition-all rounded-sm"
                                    >
                                        {loadingStep === i ? (
                                            <div className="w-4 h-4 border-2 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <span className="text-lg">🎨</span>
                                        )}
                                        <span className="uppercase tracking-widest text-[10px] font-bold">
                                            {loadingStep === i ? 'Renderizando...' : 'Gerar Foto IA'}
                                        </span>
                                    </button>
                                )}
                            </div>
                          )}
                      </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
        
        {/* SHOPPING LIST MODAL */}
        {showShoppingModal && (
            <div className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur p-4">
                <div className="bg-white text-stone-900 w-full max-w-md rounded-sm p-8 relative animate-fade-in shadow-2xl">
                    <button onClick={() => setShowShoppingModal(false)} className="absolute top-4 right-4 text-stone-400 hover:text-black">✕</button>
                    
                    <h3 className="font-display text-2xl text-center mb-2">Lista de Compras</h3>
                    <p className="text-center text-stone-500 text-sm font-serif italic mb-6">Concierge Lumière</p>
                    
                    {loadingShopping ? (
                         <div className="py-12 flex flex-col items-center">
                            <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <p className="text-xs uppercase tracking-widest text-stone-400">Calculando quantidades e preços...</p>
                         </div>
                    ) : shoppingList ? (
                        <>
                            <div className="max-h-[50vh] overflow-y-auto mb-6 pr-2">
                                <ul className="space-y-3">
                                    {shoppingList.items.map((item, idx) => (
                                        <li key={idx} className="flex justify-between items-center text-sm border-b border-stone-100 pb-2">
                                            <div>
                                                <span className="font-bold">{item.quantity}</span> <span>{item.name}</span>
                                            </div>
                                            <span className="text-stone-400 text-xs">{item.estimatedPrice}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-stone-100 p-4 rounded mb-6 flex justify-between items-center font-bold">
                                <span>Total Estimado:</span>
                                <span className="text-gold-600 text-xl">{shoppingList.totalEstimated}</span>
                            </div>
                            <button 
                                onClick={shareWhatsApp}
                                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold uppercase tracking-widest flex items-center justify-center gap-2 rounded-sm shadow-lg transition-colors"
                            >
                                <span>📱</span> Enviar para WhatsApp
                            </button>
                            <p className="text-[10px] text-center text-stone-400 mt-4">*Preços são estimativas baseadas em médias de mercado e podem variar.</p>
                        </>
                    ) : (
                        <div className="text-center text-red-500">Erro ao gerar lista.</div>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default RecipeCard;