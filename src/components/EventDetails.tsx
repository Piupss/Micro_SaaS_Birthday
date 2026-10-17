import React from 'react';
import { Calendar, Clock, MapPin, Sparkles, Navigation, Car, Shirt } from 'lucide-react';
import { EventSettings } from '../types';

interface EventDetailsProps {
  settings: EventSettings;
}

export const EventDetails: React.FC<EventDetailsProps> = ({ settings }) => {
  const eventDateObj = new Date(settings.data_evento);
  const formattedDate = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    : 'Sábado, 15 de Novembro de 2026';

  const formattedTime = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '20:00';

  return (
    <section id="detalhes" className="py-16 md:py-24 bg-white relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Guia do Convidado</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-slate-900 font-bold mb-4">
            Detalhes da Celebração
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Tudo o que você precisa saber para aproveitar esta noite mágica com tranquilidade e elegância.
          </p>
        </div>

        {/* Grid de Informações Chave */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          {/* Card Data & Hora */}
          <div className="p-6 rounded-2xl bg-[#FFF8FA] border border-[#FCE7F3] shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white border border-[#FBCFE8] flex items-center justify-center text-[#FF1493] mb-4 shadow-xs">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-serif-luxury text-xl font-bold text-slate-900 mb-2">
                Data & Horário
              </h3>
              <p className="text-slate-700 font-semibold capitalize mb-1">
                {formattedDate}
              </p>
              <p className="text-slate-500 text-sm">
                Recepção às {formattedTime}h
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-[#FCE7F3] text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FF1493]" />
              <span>{settings.horario_chegada}</span>
            </div>
          </div>

          {/* Card Localização & Endereço */}
          <div className="p-6 rounded-2xl bg-[#FFF8FA] border border-[#FCE7F3] shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white border border-[#FBCFE8] flex items-center justify-center text-[#FF1493] mb-4 shadow-xs">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-serif-luxury text-xl font-bold text-slate-900 mb-2">
                Local do Evento
              </h3>
              <p className="text-slate-700 font-semibold mb-1">
                {settings.local_nome}
              </p>
              <p className="text-slate-500 text-sm">
                {settings.endereco}
              </p>
              <p className="text-slate-500 text-xs mt-0.5">
                {settings.cidade_estado}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-[#FCE7F3] flex items-center gap-2">
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF1493] hover:text-[#E0115F] transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Abrir no Google Maps</span>
              </a>
            </div>
          </div>

          {/* Card Dress Code (Traje) */}
          <div className="p-6 rounded-2xl bg-[#FFF8FA] border border-[#FCE7F3] shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white border border-[#FBCFE8] flex items-center justify-center text-[#FF1493] mb-4 shadow-xs">
                <Shirt className="w-5 h-5" />
              </div>
              <h3 className="font-serif-luxury text-xl font-bold text-slate-900 mb-2">
                Dress Code
              </h3>
              <p className="text-[#FF1493] font-semibold text-sm mb-1">
                {settings.dress_code}
              </p>
              <p className="text-slate-600 text-xs leading-relaxed">
                {settings.dress_code_descricao}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-[#FCE7F3] text-xs text-slate-500 flex items-center gap-1.5">
              <Car className="w-4 h-4 text-[#D4AF37]" />
              <span>Estacionamento em via Pública</span>
            </div>
          </div>

        </div>

        {/* Mapa Incorporado */}
        <div className="rounded-3xl overflow-hidden border border-[#FCE7F3] shadow-md bg-white">
          <div className="p-4 sm:p-5 bg-white border-b border-[#FCE7F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-serif-luxury text-lg font-bold text-slate-900">
                Como Chegar
              </h4>
              <p className="text-xs text-slate-500">
                {settings.local_nome} — {settings.endereco}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Navegar via GPS</span>
              </a>
            </div>
          </div>

          <div className="aspect-[16/9] md:aspect-[21/9] w-full">
            <iframe
              title="Localização do Evento"
              src={settings.google_maps_embed}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

      </div>
    </section>
  );
};
