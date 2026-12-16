import { useEffect, useState } from 'react';

interface Props {
  phone: string;
  onSend: (phone: string, message: string) => void;
}

/**
 * Gelembung pratinjau pesan WhatsApp — hanya tampil saat DEMO_MODE aktif
 * (event `demo-wa` di-dispatch oleh sendWhatsApp).
 */
export default function DemoBubble({ phone, onSend }: Props) {
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ phone: string; message: string }>).detail;
      setMsg(detail.message);
    };
    window.addEventListener('demo-wa', handler);
    return () => window.removeEventListener('demo-wa', handler);
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 8000);
    return () => clearTimeout(t);
  }, [msg]);

  if (!msg) return null;

  return (
    <div
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-sm rounded-2xl border border-[#141414]/15 bg-white p-4 shadow-2xl"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#141414]/50">
        <span className="h-2 w-2 rounded-full bg-[#F07A1A]" />
        Pratinjau WhatsApp
      </div>
      <p className="mt-2 rounded-xl rounded-tl-sm bg-[#DCF8C6] px-3 py-2 text-sm text-[#141414]">
        {msg}
      </p>
      <p className="mt-2 text-xs text-[#141414]/60">
        Mode demo: pesan tidak benar-benar dikirim.
      </p>
      <button
        onClick={() => {
          onSend(phone, msg);
          setMsg(null);
        }}
        className="mt-3 w-full rounded-lg bg-[#F07A1A] px-3 py-2 text-xs font-extrabold text-[#141414] transition hover:bg-[#d96a10]"
      >
        Kirim beneran via WhatsApp
      </button>
    </div>
  );
}
