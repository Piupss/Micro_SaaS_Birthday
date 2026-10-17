import React from 'react';
import { Heart, Sparkles, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-[#FCE7F3] py-12 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-6">
        
        {/* Monograma */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#FF1493] to-[#FF69B4] mx-auto flex items-center justify-center text-white font-serif-luxury text-xl font-bold shadow-md shadow-[#FF1493]/20">
          P
        </div>

        <div>
          <h3 className="font-serif-luxury text-2xl font-bold text-slate-900 mb-1">
            Pietra Leticia Berlanda Barreto
          </h3>
          <p className="text-xs uppercase tracking-widest text-[#FF1493] font-semibold">
            15 Anos Inesquecíveis
          </p>
        </div>

        <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
          "Agradecemos de todo o coração por fazer parte deste dia mágico e celebrar conosco o início desta nova fase."
        </p>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>
            © {new Date().getFullYear()} Pietra Leticia. Todos os direitos reservados.
          </p>

          <div className="flex items-center gap-4">
            <span className="text-slate-300">·</span>
            {/* Link sutil para administração direta */}
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors"
              title="Acesso dos organizadores"
            >
              <Lock className="w-3 h-3" />
              <span>Painel</span>
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
