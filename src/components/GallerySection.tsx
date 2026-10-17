import React, { useState } from 'react';
import { Sparkles, X, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { GalleryImage } from '../types';

// Fallback caso ainda não haja fotos cadastradas no painel admin
import heroImg from '../assets/images/pietra_debutante_hero_1792245705036.jpg';
import aboutImg from '../assets/images/pietra_about_photo_1792245706509.jpg';
import venueImg from '../assets/images/party_venue_decor_1792245705218.jpg';

interface PhotoItem {
  id: string;
  url: string;
  titulo: string;
  subtitulo: string;
}

const FALLBACK_PHOTOS: PhotoItem[] = [
  {
    id: '1',
    url: heroImg,
    titulo: 'O Vestido dos Sonhos',
    subtitulo: 'Ensaio fotográfico no salão nobre'
  },
  {
    id: '2',
    url: aboutImg,
    titulo: 'Jardim Encantado',
    subtitulo: 'A doçura e leveza dos 15 anos'
  },
  {
    id: '3',
    url: venueImg,
    titulo: 'Cenário da Celebração',
    subtitulo: 'Cada detalhe preparado para receber você'
  },
  {
    id: '4',
    url: heroImg,
    titulo: 'A Magia da Valsa',
    subtitulo: 'O momento mais aguardado da noite'
  }
];

interface GallerySectionProps {
  images: GalleryImage[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ images }) => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // Usa as imagens do banco se existirem; senão, cai no fallback estático
  const GALLERY_PHOTOS: PhotoItem[] = images.length > 0
    ? images.map((img) => ({
        id: img.id,
        url: img.url,
        titulo: img.titulo || 'Momento Especial',
        subtitulo: img.subtitulo || ''
      }))
    : FALLBACK_PHOTOS;

  const openLightbox = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const closeLightbox = () => {
    setSelectedPhotoIndex(null);
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex((selectedPhotoIndex + 1) % GALLERY_PHOTOS.length);
    }
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex(
        (selectedPhotoIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length
      );
    }
  };

  return (
    <section id="galeria" className="scroll-mt-18 py-16 md:py-24 bg-[#FFF8FA] relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FF1493] uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Recordações Especiais</span>
          </div>
          <h2 className="font-serif-luxury text-3xl sm:text-4xl text-slate-900 font-bold mb-4">
            Galeria de Momentos
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Um vislumbre dos preparativos e da magia que nos espera nesta data tão sonhada.
          </p>
        </div>

        {/* Grade de Fotos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GALLERY_PHOTOS.map((photo, index) => (
            <div
              key={photo.id}
              onClick={() => openLightbox(index)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm border border-[#FCE7F3] hover:shadow-xl transition-all duration-300"
            >
              <div className="aspect-[3/4] overflow-hidden bg-slate-100">
                <img
                  src={photo.url}
                  alt={photo.titulo}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Overlay suave ao passar o mouse */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                <div className="flex items-center gap-2 mb-1 text-[#FFD1E8] text-xs font-semibold uppercase tracking-wider">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Clique para ampliar</span>
                </div>
                <h3 className="font-serif-luxury text-lg font-bold leading-tight">
                  {photo.titulo}
                </h3>
                <p className="text-xs text-slate-200 mt-0.5 line-clamp-1">
                  {photo.subtitulo}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Modal Lightbox */}
      {selectedPhotoIndex !== null && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          {/* Botão fechar */}
          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer z-20"
            aria-label="Fechar visualizador"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Botão anterior */}
          <button
            onClick={prevPhoto}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer z-20"
            aria-label="Foto anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Imagem ampliada */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl flex flex-col"
          >
            <img
              src={GALLERY_PHOTOS[selectedPhotoIndex].url}
              alt={GALLERY_PHOTOS[selectedPhotoIndex].titulo}
              className="max-h-[75vh] w-auto object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
            <div className="p-4 bg-slate-900/90 border-t border-white/10 text-white text-center">
              <h4 className="font-serif-luxury text-lg font-bold text-[#FFD1E8]">
                {GALLERY_PHOTOS[selectedPhotoIndex].titulo}
              </h4>
              <p className="text-xs text-slate-300">
                {GALLERY_PHOTOS[selectedPhotoIndex].subtitulo}
              </p>
            </div>
          </div>

          {/* Botão próximo */}
          <button
            onClick={nextPhoto}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer z-20"
            aria-label="Próxima foto"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
};
