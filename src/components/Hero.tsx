import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, MapPin, Clock, ArrowDown } from 'lucide-react';
import { EventSettings } from '../types';

// Fallback caso ainda não haja imagem configurada no painel admin
import heroImageFallback from '../assets/images/pietra_debutante_hero_1792245705036.jpg';

interface HeroProps {
  settings: EventSettings;
  onRSVPClick: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const Hero: React.FC<HeroProps> = ({ settings, onRSVPClick }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const heroImage = settings.hero_image_url || heroImageFallback;

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(settings.data_evento).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [settings.data_evento]);

  // Formatação amigável da data
  const eventDateObj = new Date(settings.data_evento);
  const formattedDate = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : '15 de Novembro de 2026';

  const formattedTime = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '20:00';

  return (
<section id="inicio" className="relative min-h-[calc(100vh-4.5rem)] lg:h-[calc(100vh-4.5rem)] flex items-center py-8 md:py-6 overflow-hidden bg-pearl-gradient">
      {/* Elementos sutis decorativos de fundo */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-[#FF1493]/10 via-[#FFD1E8]/20 to-transparent blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Coluna de Texto & Contagem (7 colunas no desktop) */}
          <div className="lg:col-span-7 text-center lg:text-left">
            
            {/* Monograma & Kicker editorial */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-[#FBCFE8] shadow-xs text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-3 sm:mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Celebração de 15 Anos</span>
            </div>

            <h1 className="font-serif-luxury text-3xl sm:text-4xl lg:text-5xl text-slate-900 leading-[1.12] tracking-tight mb-3 text-balance">
              Pietra Leticia <br />
              <span className="text-pink-gradient italic font-normal">Berlanda Barreto</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed mb-5">
              Uma noite inesquecível de conto de fadas, amor e celebração para marcar a transição mais mágica da minha vida. Você é parte fundamental desta história!
            </p>

            {/* Informações rápidas do evento */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 text-xs sm:text-sm text-slate-700 mb-5">
              <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-[#FCE7F3] shadow-xs">
                <Calendar className="w-4 h-4 text-[#FF1493]" />
                <span className="font-medium capitalize">{formattedDate}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-[#FCE7F3] shadow-xs">
                <Clock className="w-4 h-4 text-[#FF1493]" />
                <span className="font-medium">{formattedTime}h</span>
              </div>
              <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xs px-3.5 py-2 rounded-xl border border-[#FCE7F3] shadow-xs">
                <MapPin className="w-4 h-4 text-[#FF1493]" />
                <span className="font-medium">{settings.local_nome}</span>
              </div>
            </div>

            {/* Contagem regressiva */}
            <div className="bg-white/85 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-[#FCE7F3] shadow-sm max-w-lg mx-auto lg:mx-0 mb-6">
              <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase text-center mb-4">
                Contagem regressiva para a valsa
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                <div className="p-2 sm:p-3 bg-[#FFF5F8] rounded-xl border border-[#FCE7F3]">
                  <span className="block text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                    {String(timeLeft.days).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 uppercase">Dias</span>
                </div>
                <div className="p-2 sm:p-3 bg-[#FFF5F8] rounded-xl border border-[#FCE7F3]">
                  <span className="block text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 uppercase">Horas</span>
                </div>
                <div className="p-2 sm:p-3 bg-[#FFF5F8] rounded-xl border border-[#FCE7F3]">
                  <span className="block text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 uppercase">Min</span>
                </div>
                <div className="p-2 sm:p-3 bg-[#FFF5F8] rounded-xl border border-[#FCE7F3]">
                  <span className="block text-2xl sm:text-3xl font-bold text-[#FF1493] font-mono tabular-nums">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 uppercase">Seg</span>
                </div>
              </div>
            </div>

            {/* Botão de Chamada Principal para Ação (CTA) */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onRSVPClick}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white font-semibold text-base rounded-full shadow-lg shadow-[#FF1493]/30 hover:shadow-xl hover:shadow-[#FF1493]/40 hover:-translate-y-0.5 transition-all duration-200 active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Confirmar Presença (RSVP)</span>
                <ArrowDown className="w-4 h-4 animate-bounce" />
              </button>

              <a
                href="#detalhes"
                className="w-full sm:w-auto px-6 py-4 bg-white/80 hover:bg-white text-slate-700 font-medium text-base rounded-full border border-slate-200 transition-colors flex items-center justify-center"
              >
                Ver Detalhes da Festa
              </a>
            </div>

          </div>

          {/* Coluna da Foto da Debutante (5 colunas no desktop) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group max-w-sm sm:max-w-md w-full">
              {/* Auréola de gradiente dourado e rosa */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#FF1493] via-[#D4AF37] to-[#FF69B4] rounded-[2.5rem] blur-md opacity-70 group-hover:opacity-90 transition duration-500" />
              
              <div className="relative bg-white p-2.5 sm:p-3 rounded-[2.25rem] shadow-xl overflow-hidden border border-[#FCE7F3]">
                <div className="relative aspect-[3/4] w-full rounded-[1.75rem] overflow-hidden bg-slate-100">
                  <img
                    src={heroImage}
                    alt="Pietra Leticia Berlanda Barreto"
                    className="w-full h-full object-cover object-center transform group-hover:scale-102 transition duration-700 ease-out"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Scrim gradiente suave na base da foto */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none" />

                  <div className="absolute bottom-4 left-4 right-4 text-white text-center">
                    <p className="font-serif-luxury text-xl sm:text-2xl font-semibold tracking-wide drop-shadow-md">
                      Pietra Leticia
                    </p>
                    <p className="text-xs uppercase tracking-widest text-[#FFD1E8] font-medium drop-shadow-sm">
                      Debutante • 15 Anos
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
