import React, { useState } from 'react';
import { Gift, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { GiftItem } from '../types';

interface GiftsSectionProps {
  gifts: GiftItem[];
  onSelectGiftForRSVP: (gift: GiftItem) => void;
}

export const GiftsSection: React.FC<GiftsSectionProps> = ({ gifts, onSelectGiftForRSVP }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  // Esconde presentes já reservados da vitrine pública
  const availableGifts = gifts.filter((g) => !g.reservado_por_celular);

  const categories = ['Todas', ...Array.from(new Set(availableGifts.map((g) => g.categoria)))];

  const categoryFiltered = selectedCategory === 'Todas'
    ? availableGifts
    : availableGifts.filter((g) => g.categoria === selectedCategory);

  // Limita a exibição a 6 presentes por vez
  const filteredGifts = categoryFiltered.slice(0, 6);

  return (
    <section id="presentes" className="py-16 md:py-24 bg-[#FFF8FA] relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
            <Gift className="w-3.5 h-3.5 text-[#FF1493]" />
            <span>Carinho & Lembranças</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-slate-900 font-bold mb-4">
            Sugestões de Presentes
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Sua presença é o nosso presente mais precioso! Caso deseje nos homenagear com uma lembrança, preparamos algumas sugestões com muito carinho que você pode indicar diretamente na sua confirmação de presença.
          </p>
        </div>

        {/* Filtro por Categorias (Segmented buttons) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-medium rounded-full transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white shadow-sm shadow-[#FF1493]/20'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-[#FCE7F3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grade de Presentes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {filteredGifts.map((gift) => {
            const isReserved = Boolean(gift.reservado_por_celular);

            return (
              <div
                key={gift.id}
                className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  isReserved
                    ? 'bg-slate-50/70 border-slate-200 opacity-75'
                    : 'bg-white border-[#FCE7F3] shadow-xs hover:border-[#FBCFE8] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {gift.categoria}
                    </span>
                    {isReserved ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                        <CheckCircle2 className="w-3 h-3" />
                        Já escolhido
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#FF1493]">
                        Disponível
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-luxury text-lg font-bold text-slate-800 leading-snug mb-1">
                    {gift.titulo}
                  </h3>
                  {gift.descricao && (
                    <p className="text-xs text-slate-500 mb-3">{gift.descricao}</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {isReserved ? 'Presente reservado' : 'Sugestão especial'}
                  </span>

                  {!isReserved && (
                    <button
                      onClick={() => onSelectGiftForRSVP(gift)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF1493] hover:text-[#E0115F] transition-colors cursor-pointer group"
                    >
                      <span>Escolher no RSVP</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Rodapé da seção de presentes com call to action */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#FFF0F5] to-[#FCE7F3] border border-[#FBCFE8] text-center max-w-xl mx-auto shadow-xs">
          <p className="text-sm text-slate-700 mb-3">
            Você pode vincular sua escolha de presente diretamente no formulário de confirmação abaixo.
          </p>
          <a
            href="#rsvp"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF1493] hover:text-[#E0115F] uppercase tracking-wider"
          >
            <span>Ir para o formulário de presença</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
};
