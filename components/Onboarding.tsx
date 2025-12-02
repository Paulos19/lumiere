
import React, { useState } from 'react';
import { OnboardingPreferences } from '../types';

interface OnboardingProps {
  onComplete: (prefs: OnboardingPreferences) => void;
}

const STEPS = [
  { id: 'guests', question: 'Para quantas pessoas será servido o banquete?' },
  { id: 'budget', question: 'Qual a sua preferência de investimento para esta celebração?' },
  { id: 'time', question: 'Quanto tempo você deseja dedicar à cozinha?' },
  { id: 'difficulty', question: 'Qual o seu nível de experiência culinária?' },
  { id: 'restrictions', question: 'Existem preferências ou restrições alimentares específicas?' },
  { id: 'functional', question: 'Deseja aplicar filtros de Saúde Funcional ou Clínica?' }, // New Step
];

const FUNCTIONAL_FILTERS = [
    { id: 'Anti-Inflamatório', icon: '🌿', desc: 'Reduz inflamação (Sem glúten/lactose/açúcar)' },
    { id: 'Renal', icon: '💧', desc: 'Controle de Potássio, Fósforo e Sal' },
    { id: 'Fígado Gorduroso', icon: 'liver', customIcon: true, desc: 'Zero gordura ruim, zero álcool, detox' },
    { id: 'Estômago Sensível', icon: '🍵', desc: 'Gastrite/Refluxo (Baixa acidez)' },
    { id: 'Baixa Gordura', icon: '🥑', desc: 'Máx 3% gordura, zero fritura' },
    { id: 'Zero Lactose', icon: '🥛', desc: 'Substituições vegetais premium' },
    { id: 'Zero Glúten', icon: '🌾', desc: 'Seguro para celíacos' },
    { id: 'Baixa Acidez', icon: '🍋', desc: 'Sem cítricos, tomate ou vinagre' },
    { id: 'Fitness', icon: '💪', desc: 'Alta proteína, macros calculados' },
    { id: 'Bariátricos', icon: 'bariatric', customIcon: true, desc: 'Porções reduzidas e digestibilidade' },
];

const BARIATRIC_PHASES = ['Líquida', 'Pastosa', 'Sólida'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [prefs, setPrefs] = useState<OnboardingPreferences>({
    guestCount: 4,
    budget: 'Médio',
    availableTime: '3-4 horas',
    difficulty: 'Intermediário',
    restrictions: [],
    functionalFilters: []
  });

  const [bariatricPhase, setBariatricPhase] = useState<string | null>(null);

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Finalize preferences
      let finalFilters = [...prefs.functionalFilters];
      if (finalFilters.includes('Bariátricos') && bariatricPhase) {
          // Remove generic tag and add specific phase
          finalFilters = finalFilters.filter(f => f !== 'Bariátricos');
          finalFilters.push(`Bariátricos (${bariatricPhase})`);
      }
      onComplete({ ...prefs, functionalFilters: finalFilters });
    }
  };

  const toggleFunctionalFilter = (filter: string) => {
      setPrefs(prev => {
          const exists = prev.functionalFilters.includes(filter);
          let newFilters = exists 
            ? prev.functionalFilters.filter(f => f !== filter)
            : [...prev.functionalFilters, filter];
          return { ...prev, functionalFilters: newFilters };
      });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Guests
        return (
          <div className="flex flex-col items-center gap-8 animate-fade-in">
             <div className="text-6xl text-gold-500 font-display">{prefs.guestCount}</div>
             <input 
               type="range" 
               min="2" 
               max="50" 
               value={prefs.guestCount} 
               onChange={(e) => setPrefs({...prefs, guestCount: parseInt(e.target.value)})}
               className="w-full max-w-md accent-gold-500 h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer"
             />
             <p className="text-stone-400 font-serif italic">Convidados de Honra</p>
          </div>
        );
      case 1: // Budget
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full animate-fade-in">
             {['Baixo', 'Médio', 'Luxo'].map(opt => (
               <button
                 key={opt}
                 onClick={() => setPrefs({...prefs, budget: opt as any})}
                 className={`p-6 border rounded-sm transition-all ${prefs.budget === opt ? 'bg-gold-500 text-deep-900 border-gold-500 shadow-lg scale-105' : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-gold-500'}`}
               >
                 <div className="text-2xl mb-2">{opt === 'Baixo' ? '💰' : opt === 'Médio' ? '💰💰' : '💎💎💎'}</div>
                 <div className="uppercase font-bold tracking-widest">{opt}</div>
               </button>
             ))}
          </div>
        );
      case 2: // Time
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full animate-fade-in">
             {['< 2 horas', '3-4 horas', 'O dia todo'].map(opt => (
               <button
                 key={opt}
                 onClick={() => setPrefs({...prefs, availableTime: opt})}
                 className={`p-6 border rounded-sm transition-all ${prefs.availableTime === opt ? 'bg-gold-500 text-deep-900 border-gold-500 shadow-lg scale-105' : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-gold-500'}`}
               >
                 <div className="text-2xl mb-2">{opt.includes('<') ? '⚡' : opt.includes('dia') ? '🕰️' : '⏳'}</div>
                 <div className="uppercase font-bold tracking-widest">{opt}</div>
               </button>
             ))}
          </div>
        );
      case 3: // Difficulty
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full animate-fade-in">
             {['Iniciante', 'Intermediário', 'Chef'].map(opt => (
               <button
                 key={opt}
                 onClick={() => setPrefs({...prefs, difficulty: opt as any})}
                 className={`p-6 border rounded-sm transition-all ${prefs.difficulty === opt ? 'bg-gold-500 text-deep-900 border-gold-500 shadow-lg scale-105' : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-gold-500'}`}
               >
                 <div className="text-2xl mb-2">{opt === 'Iniciante' ? '🐣' : opt === 'Intermediário' ? '🔪' : '👨‍🍳'}</div>
                 <div className="uppercase font-bold tracking-widest">{opt}</div>
               </button>
             ))}
          </div>
        );
      case 4: // Restrictions
        const opts = [
            'Brasileiro Festivo', 'Alta Gastronomia', 'Tradicional',
            'Sem Glúten', 'Sem Lactose', 'Low Carb / Keto', 
            'Zero Açúcar', 'Baixo Sódio', 'Vegano', 
            'Vegetariano', 'Kids Friendly', 
            'Sem Frutos do Mar', 'Sem Nozes/Castanhas'
        ];
        return (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full animate-fade-in">
             {opts.map(opt => {
               const isSelected = prefs.restrictions.includes(opt);
               return (
               <button
                 key={opt}
                 onClick={() => {
                   if (isSelected) setPrefs({...prefs, restrictions: prefs.restrictions.filter(r => r !== opt)});
                   else setPrefs({...prefs, restrictions: [...prefs.restrictions, opt]});
                 }}
                 className={`p-4 border rounded-sm transition-all flex flex-col items-center justify-center text-center h-28 ${isSelected ? 'bg-gold-500 text-deep-900 border-gold-500' : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-gold-500'}`}
               >
                 <div className="text-2xl mb-1">
                    {opt.includes('Brasileiro') && '🇧🇷'}
                    {opt.includes('Alta') && '💎'}
                    {opt.includes('Tradicional') && '👑'}
                    {opt.includes('Glúten') && '🌾'}
                    {opt.includes('Lactose') && '🥛'}
                    {opt.includes('Keto') && '🥑'}
                    {opt.includes('Açúcar') && '🍯'}
                    {opt.includes('Sódio') && '❤️'}
                    {opt.includes('Vegano') && '🌱'}
                    {opt.includes('Vegetariano') && '🧀'}
                    {opt.includes('Kids') && '🧸'}
                    {opt.includes('Mar') && '🦐'}
                    {opt.includes('Nozes') && '🥜'}
                 </div>
                 <div className="uppercase font-bold tracking-widest text-[9px] md:text-xs leading-tight">{opt}</div>
               </button>
             )})}
             <button
                 onClick={() => setPrefs({...prefs, restrictions: []})}
                 className={`p-4 border rounded-sm transition-all flex flex-col items-center justify-center h-28 ${prefs.restrictions.length === 0 ? 'bg-white text-deep-900 border-white' : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-white'}`}
               >
                 <span className="text-2xl mb-1">✨</span>
                 <div className="uppercase font-bold tracking-widest text-[9px] md:text-xs">Sem Restrições</div>
               </button>
          </div>
        );
      case 5: // Functional Filters
          return (
             <div className="animate-fade-in w-full">
                 <p className="text-center text-stone-400 mb-6 italic text-sm">
                    Selecione condições clínicas para adaptar as receitas (opcional).
                 </p>
                 <div className="grid grid-cols-2 md:grid-cols-5 gap-3 w-full mb-6">
                    {FUNCTIONAL_FILTERS.map(filter => {
                        const isSelected = prefs.functionalFilters.includes(filter.id);
                        return (
                            <button
                                key={filter.id}
                                onClick={() => toggleFunctionalFilter(filter.id)}
                                className={`relative p-3 border rounded-sm transition-all flex flex-col items-center justify-start text-center h-32 hover:border-gold-500/50 ${isSelected ? 'bg-stone-800 border-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.2)]' : 'bg-stone-900/50 border-stone-800 text-stone-500'}`}
                            >
                                <div className={`text-2xl mb-2 ${isSelected ? 'text-gold-500' : 'grayscale opacity-50'}`}>
                                    {filter.customIcon ? (filter.id === 'Fígado Gorduroso' ? '🩺' : '⚖️') : filter.icon}
                                </div>
                                <div className={`uppercase font-bold tracking-widest text-[9px] mb-1 leading-tight ${isSelected ? 'text-gold-100' : 'text-stone-400'}`}>
                                    {filter.id}
                                </div>
                                <div className="text-[8px] text-stone-500 leading-tight">
                                    {filter.desc}
                                </div>
                                {isSelected && <div className="absolute top-1 right-1 w-2 h-2 bg-gold-500 rounded-full"></div>}
                            </button>
                        )
                    })}
                 </div>
                 
                 {/* Bariatric Phase Selector */}
                 {prefs.functionalFilters.includes('Bariátricos') && (
                     <div className="bg-stone-800 p-4 rounded border border-gold-500/30 animate-slide-up">
                         <p className="text-gold-400 text-xs uppercase tracking-widest mb-3 text-center">Selecione a Fase Bariátrica:</p>
                         <div className="flex justify-center gap-4">
                             {BARIATRIC_PHASES.map(phase => (
                                 <button
                                    key={phase}
                                    onClick={() => setBariatricPhase(phase)}
                                    className={`px-4 py-2 rounded text-xs uppercase tracking-wider transition-colors border ${bariatricPhase === phase ? 'bg-gold-500 text-deep-900 border-gold-500 font-bold' : 'bg-stone-900 text-stone-400 border-stone-700 hover:border-gold-500'}`}
                                 >
                                     {phase}
                                 </button>
                             ))}
                         </div>
                     </div>
                 )}
             </div>
          );
      default: return null;
    }
  }

  return (
    <div className="min-h-screen bg-deep-900 text-stone-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold-500/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-deep-800/50 rounded-full blur-[100px]"></div>
        </div>

        <div className="z-10 max-w-5xl w-full">
            <div className="mb-8 text-center">
                <span className="text-gold-500 text-xs uppercase tracking-[0.3em] block mb-4">Concierge Lumière</span>
                <h2 className="font-display text-2xl md:text-4xl text-white mb-6 leading-tight">
                    {STEPS[currentStep].question}
                </h2>
                <div className="flex justify-center gap-1 max-w-md mx-auto">
                    {STEPS.map((_, idx) => (
                        <div key={idx} className={`h-1 flex-1 rounded-full transition-all duration-500 ${idx <= currentStep ? 'bg-gold-500' : 'bg-stone-800'}`}></div>
                    ))}
                </div>
            </div>

            <div className="min-h-[350px] flex items-center justify-center mb-8">
                {renderStepContent()}
            </div>

            <div className="flex justify-between items-center border-t border-white/5 pt-8">
                <button 
                  onClick={() => currentStep > 0 && setCurrentStep(prev => prev - 1)}
                  disabled={currentStep === 0}
                  className={`text-stone-500 uppercase text-xs tracking-widest hover:text-white transition-colors ${currentStep === 0 ? 'opacity-0 cursor-default' : 'opacity-100'}`}
                >
                    ← Anterior
                </button>
                <button 
                  onClick={handleNext}
                  disabled={currentStep === 5 && prefs.functionalFilters.includes('Bariátricos') && !bariatricPhase}
                  className={`bg-gold-500 text-deep-900 px-8 py-4 font-bold uppercase tracking-widest hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] rounded-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {currentStep === STEPS.length - 1 ? 'Finalizar Concierge' : 'Próximo Passo'}
                </button>
            </div>
        </div>
    </div>
  );
};

export default Onboarding;
