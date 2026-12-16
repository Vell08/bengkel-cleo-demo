import { useCallback, useEffect, useState } from 'react';
import { getSiteData } from './lib/data';
import { sendWhatsApp } from './lib/wa';
import { DEMO_MODE } from './config';
import type { PartData, SiteData } from './types';
import Navbar from './components/Navbar';
import ExplodedView from './components/ExplodedView';
import PartList from './components/PartList';
import PartModal from './components/PartModal';
import MechanicOffer from './components/MechanicOffer';
import Services from './components/Services';
import Footer from './components/Footer';
import DemoBubble from './components/DemoBubble';

export default function App() {
  const [data, setData] = useState<SiteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PartData | null>(null);

  useEffect(() => {
    getSiteData()
      .then(setData)
      .catch((e) => setError(String(e)));
  }, []);

  // Smooth scrolling for anchor links only — html must NOT have
  // scroll-behavior:smooth because it fights ScrollTrigger pinning.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]');
      const href = a?.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const onWa = useCallback((phone: string, message: string) => {
    // When DEMO_MODE is on, sendWhatsApp already showed the preview;
    // this path is used by the bubble's "send for real" button.
    if (DEMO_MODE) {
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    sendWhatsApp(phone, message);
  }, []);

  const handleWaMessage = useCallback((message: string) => {
    if (!data) return;
    sendWhatsApp(data.partsData.bengkel.wa, message);
  }, [data]);

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F7F7F5] p-8 text-center">
        <div>
          <h1 className="text-2xl font-extrabold">Gagal memuat data</h1>
          <p className="mt-2 text-sm text-[#141414]/60">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F7F7F5]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#141414]/15 border-t-[#F07A1A]" />
      </div>
    );
  }

  const { partsData, layout, services } = data;
  const bengkel = partsData.bengkel;
  const waDisplay = bengkel.wa_lokal ?? bengkel.wa;

  return (
    <>
      <Navbar bengkelNama={bengkel.nama} onWa={handleWaMessage} />
      <main>
        <ExplodedView
          layout={layout}
          parts={partsData.parts}
          motorBBox={data.motorBBox}
          onSelectPart={setSelected}
        />
        <PartList parts={partsData.parts} onSelect={setSelected} />
        <MechanicOffer
          bengkelNama={bengkel.nama}
          waPhone={bengkel.wa}
          onWa={handleWaMessage}
        />
        <Services
          services={services}
          bengkelNama={bengkel.nama}
          onWa={handleWaMessage}
        />
      </main>
      <Footer
        bengkelNama={bengkel.nama}
        waDisplay={waDisplay}
        waPhone={bengkel.wa}
        onWa={handleWaMessage}
      />

      <PartModal
        key={selected?.id ?? 'closed'}
        part={selected}
        waPhone={bengkel.wa}
        bengkelNama={bengkel.nama}
        onClose={() => setSelected(null)}
        onOrder={handleWaMessage}
      />
      <DemoBubble phone={bengkel.wa} onSend={onWa} />
    </>
  );
}
