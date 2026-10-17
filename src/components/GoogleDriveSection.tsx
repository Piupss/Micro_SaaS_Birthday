import React, { useState } from 'react';
import { Camera, ExternalLink, QrCode, Sparkles, Check, Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface GoogleDriveSectionProps {
  driveUrl: string;
}

export const GoogleDriveSection: React.FC<GoogleDriveSectionProps> = ({ driveUrl }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(driveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="fotos-drive" className="scroll-mt-18 py-16 md:py-24 bg-gradient-to-b from-[#FFF8FA] to-[#FFF0F5] relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
            <Camera className="w-3.5 h-3.5 text-[#FF1493]" />
            <span>Álbum Colaborativo</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-slate-900 font-bold mb-4">
            Compartilhe as Fotos da Festa
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Tire fotos da festa e nos ajude a guardar cada momento! Aponte a câmera para o QR Code ou clique no botão abaixo para enviar suas fotos diretamente para a pasta compartilhada da debutante.
          </p>
        </div>

        {/* Card do QR Code & Ação */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#FCE7F3] shadow-lg max-w-xl mx-auto text-center relative">
          
          {/* Decoração sutil de cantos dourados */}
          <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]/50 rounded-tl-lg" />
          <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]/50 rounded-tr-lg" />
          <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]/50 rounded-bl-lg" />
          <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]/50 rounded-br-lg" />

          {/* Container do QR Code */}
          <div className="inline-block p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#FCE7F3] shadow-sm mb-6">
            <QRCodeSVG
              value={driveUrl}
              size={200}
              level="H"
              fgColor="#1E293B"
              bgColor="#FFFFFF"
              className="mx-auto"
            />
          </div>

          <p className="text-xs text-slate-500 mb-6 flex items-center justify-center gap-1.5 font-medium">
            <QrCode className="w-3.5 h-3.5 text-[#FF1493]" />
            <span>Aponte a câmera do seu celular para escanear</span>
          </p>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-[#FF1493] to-[#E0115F] text-white text-sm font-semibold rounded-full shadow-md hover:shadow-lg hover:shadow-[#FF1493]/25 transition-all inline-flex items-center justify-center gap-2 active:scale-98"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Abrir Pasta do Google Drive</span>
            </a>

            <button
              onClick={handleCopyLink}
              type="button"
              className="w-full sm:w-auto px-5 py-3.5 bg-[#FFF0F5] hover:bg-[#FCE7F3] text-slate-700 text-sm font-medium rounded-full border border-[#FBCFE8] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Link Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Copiar Link</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mt-5">
            Pasta configurada para envio livre. Não precisa de login complexo se o link for público.
          </p>
        </div>

      </div>
    </section>
  );
};
