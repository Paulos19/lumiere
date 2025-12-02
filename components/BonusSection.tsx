import React from 'react';

const BonusSection: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const bonuses = [
    {
      title: "Masterclass: Harmonização de Vinhos",
      desc: "Guia completo de vinhos e espumantes para cada tipo de prato festivo.",
      icon: "🍷"
    },
    {
      title: "Decoração de Mesas Imperiais",
      desc: "Como montar uma mesa posta de luxo com itens que você tem em casa.",
      icon: "✨"
    },
    {
      title: "Playlist: Jazz & Lounge Festivo",
      desc: "Curadoria musical para criar a atmosfera perfeita na sua recepção.",
      icon: "🎵"
    }
  ];

  return (
    <div className="min-h-screen bg-deep-900 text-stone-200 p-8 pt-24 animate-fade-in">
       <button 
        onClick={onBack}
        className="mb-8 text-gold-400 hover:text-gold-200 flex items-center gap-2 transition-colors uppercase tracking-widest text-sm"
      >
        ← Voltar ao Dashboard
      </button>

      <div className="max-w-6xl mx-auto">
        <h2 className="font-display text-4xl md:text-5xl text-gold-500 mb-4 text-center">Le Cadeau (Bônus Exclusivos)</h2>
        <p className="text-center text-stone-400 mb-12 max-w-2xl mx-auto font-sans font-light">
          Como membro do Lumière Festin, você tem acesso a conteúdos complementares para tornar sua celebração inesquecível.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {bonuses.map((bonus, idx) => (
            <div key={idx} className="bg-stone-900/50 border border-gold-500/20 p-8 rounded-sm hover:border-gold-500/50 transition-all duration-500 group cursor-pointer hover:bg-stone-900">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">{bonus.icon}</div>
              <h3 className="font-serif text-2xl text-gold-300 mb-3">{bonus.title}</h3>
              <p className="font-sans text-stone-400 font-light leading-relaxed">{bonus.desc}</p>
              <div className="mt-6 h-px w-12 bg-gold-500/30 group-hover:w-full transition-all duration-700"></div>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 border border-gold-500/10 rounded text-center">
            <h3 className="font-serif text-2xl text-white mb-2">E-book Exclusivo: O Segredo dos Molhos</h3>
            <p className="text-stone-400 mb-6">Disponível para download imediato.</p>
            <button className="px-8 py-3 bg-gold-500 text-deep-900 font-bold uppercase tracking-widest hover:bg-white transition-colors">
                Baixar Agora
            </button>
        </div>
      </div>
    </div>
  );
};

export default BonusSection;
