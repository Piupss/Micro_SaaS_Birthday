import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { AboutSection } from '../components/AboutSection';
import { GallerySection } from '../components/GallerySection';
import { EventDetails } from '../components/EventDetails';
import { GiftsSection } from '../components/GiftsSection';
import { RSVPSection } from '../components/RSVPSection';
import { GoogleDriveSection } from '../components/GoogleDriveSection';
import { Footer } from '../components/Footer';

import { getEventSettings, getGifts, getGalleryImages } from '../services/rsvpService';
import { EventSettings, GiftItem, GalleryImage } from '../types';

export const LandingPage: React.FC = () => {
  const [settings, setSettings] = useState<EventSettings | null>(null);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(null);
  const [isRSVPModalOpen, setIsRSVPModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const [loadedSettings, loadedGifts, loadedGallery] = await Promise.all([
        getEventSettings(),
        getGifts(),
        getGalleryImages()
      ]);
      setSettings(loadedSettings);
      setGifts(loadedGifts);
      setGalleryImages(loadedGallery);
    } catch (err) {
      console.error('Erro ao carregar dados da landing page:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openRSVPModal = () => {
    setIsRSVPModalOpen(true);
  };

  const closeRSVPModal = () => {
    setIsRSVPModalOpen(false);
  };

  const handleSelectGift = (gift: GiftItem) => {
    setSelectedGiftId(gift.id);
    openRSVPModal();
  };

  if (!settings) {
    return (
      <div className="min-h-screen bg-[#FFF8FA] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#FF1493]/30 border-t-[#FF1493] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8FA] text-slate-800">
      <Navbar onRSVPClick={openRSVPModal} />
      
      <main className="flex-1">
        <Hero settings={settings} onRSVPClick={openRSVPModal} />
        <AboutSection settings={settings} />
        <GallerySection images={galleryImages} />
        <EventDetails settings={settings} />
        <GiftsSection gifts={gifts} onSelectGiftForRSVP={handleSelectGift} />
        <GoogleDriveSection driveUrl={settings.google_drive_url} />
      </main>

      <Footer />

      <RSVPSection
        gifts={gifts}
        settings={settings}
        selectedGiftId={selectedGiftId}
        onSuccessRSVP={loadData}
        isOpen={isRSVPModalOpen}
        onClose={closeRSVPModal}
      />
    </div>
  );
};
