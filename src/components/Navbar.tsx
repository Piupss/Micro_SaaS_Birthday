import React from 'react';
import { Sparkles, CalendarCheck } from 'lucide-react';

interface NavbarProps {
  onRSVPClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onRSVPClick }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FFF8FA]/90 backdrop-blur-md border-b border-[#FCE7F3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-8">
        {/* Zona 1: Monograma e Nome (Linha única) */}
        <a href="#inicio" className="flex items-center gap-2.5 text-slate-900 group shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF1493] to-[#FF69B4] flex items-center justify-center text-white font-serif-luxury text-lg font-bold shadow-sm shadow-[#FF1493]/20">
            P
          </div>
          <span className="font-serif-luxury text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Pietra Leticia
          </span>
        </a>

        {/* Zona 2: Links de navegação (Linha única, sem quebras) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#sobre" className="hover:text-[#FF1493] transition-colors whitespace-nowrap">
            Sobre
          </a>
          <a href="#galeria" className="hover:text-[#FF1493] transition-colors whitespace-nowrap">
            Galeria
          </a>
          <a href="#detalhes" className="hover:text-[#FF1493] transition-colors whitespace-nowrap">
            O Evento
          </a>
          <a href="#presentes" className="hover:text-[#FF1493] transition-colors whitespace-nowrap">
            Presentes
          </a>
          <a href="#fotos-drive" className="hover:text-[#FF1493] transition-colors whitespace-nowrap">
            Fotos no Drive
          </a>
        </nav>

        {/* Zona 3: Ação Primária Única */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onRSVPClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#FF1493] to-[#E0115F] rounded-full hover:shadow-lg hover:shadow-[#FF1493]/25 transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Confirmar Presença</span>
          </button>
        </div>
      </div>
    </header>
  );
};
