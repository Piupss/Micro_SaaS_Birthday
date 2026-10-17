import React from 'react';
import { Heart, Sparkles, Quote } from 'lucide-react';
import { EventSettings } from '../types';

// Fallback caso ainda não haja imagem configurada no painel admin
import aboutImageFallback from '../assets/images/pietra_about_photo_1792245706509.jpg';

interface AboutSectionProps {
  settings: EventSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  const aboutImage = settings.about_image_url || aboutImageFallback;
  return (
    <section id="sobre" className="py-16 md:py-24 bg-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
            <Heart className="w-3.5 h-3.5 fill-[#FF1493]" />
            <span>Nossa Debutante</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-slate-900 font-bold mb-4">
            Sobre a Pietra
          </h2>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#FF1493] to-transparent mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Foto decorativa da Pietra */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -top-3 -left-3 w-full h-full rounded-3xl border border-[#D4AF37]/50 pointer-events-none" />
              <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[4/3] bg-slate-100">
                <img
                  src={aboutImage}
                  alt="Pietra Leticia em seu ensaio de 15 anos"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* Texto e citação */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="space-y-5 text-slate-600 text-base sm:text-lg leading-relaxed">
              <p>
                Os 15 anos marcam um capítulo extraordinário: a despedida doce da infância e o florescer de uma jovem determinada, carismática e cheia de luz. A <strong className="text-slate-900 font-semibold">Pietra Leticia</strong> sempre encantou a todos ao seu redor com seu sorriso radiante, sensibilidade e energia contagiante.
              </p>
              <p>
                Para os pais e familiares, acompanhar cada passo dessa jornada é um dos maiores presentes da vida. E para ela, celebrar este momento rodeada das pessoas mais queridas é a realização de um verdadeiro sonho planejado com todo o amor do mundo.
              </p>

              {/* Box de Citação Especial */}
              <div className="mt-6 p-6 rounded-2xl bg-[#FFF5F8] border border-[#FCE7F3] relative">
                <Quote className="w-8 h-8 text-[#FF1493]/30 absolute top-4 right-4" />
                <p className="font-serif-luxury text-lg sm:text-xl text-slate-800 italic leading-snug mb-2">
                  "Quinze primaveras de pura graça e alegria. Que a vida continue sendo um jardim onde cada sonho encontra o seu momento perfeito para florescer."
                </p>
                <span className="text-xs uppercase tracking-widest font-semibold text-[#FF1493]">
                  — Com amor, Família Berlanda Barreto
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
