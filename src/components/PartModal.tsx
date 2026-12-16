import { DEMO_MODE } from '../config';
import { rupiah } from '../lib/wa';
import type { PartData, Tipe } from '../types';
import { partImage } from '../lib/data';
import { useEffect, useRef, useState } from 'react';

interface Props {
  part: PartData | null;
  waPhone: string;
  bengkelNama: string;
  onClose: () => void;
  onOrder: (message: string) => void;
}

export default function PartModal({ part, waPhone, bengkelNama, onClose, onOrder }: Props) {
  const [tipeIdx, setTipeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!part) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [part, onClose]);

  if (!part) return null;

  const tipe: Tipe = part.tipe[Math.min(tipeIdx, part.tipe.length - 1)];
  const total = tipe.harga * qty;

  const buildMessage = () =>
    `Halo ${bengkelNama}, saya mau pesan part: ${part.nama} – ${tipe.label} x${qty} (total ${rupiah(total)}). Apakah ready?`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={part.nama}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#F7F7F5] text-[#141414] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <img
            src={partImage(part.id)}
            alt={part.nama}
            className="mx-auto max-h-56 w-auto object-contain p-6"
            draggable={false}
          />
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-[#141414]/80 text-[#F7F7F5] transition hover:bg-[#F07A1A]"
          >
            <svg viewBox="0 0 20 20" width="20" height="20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-5 pb-6">
          <h3 className="text-xl font-extrabold tracking-tight">{part.nama}</h3>
          <p className="mt-1 text-sm text-[#141414]/70">{part.deskripsi}</p>

          <fieldset className="mt-4">
            <legend className="text-xs font-bold uppercase tracking-wider text-[#141414]/50">
              Pilih tipe
            </legend>
            <div className="mt-2 grid gap-2">
              {part.tipe.map((t, i) => (
                <label
                  key={t.label}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    i === tipeIdx
                      ? 'border-[#F07A1A] bg-[#F07A1A]/10 text-[#141414]'
                      : 'border-[#141414]/15 bg-white text-[#141414]/80 hover:border-[#F07A1A]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name={`tipe-${part.id}`}
                    className="sr-only"
                    checked={i === tipeIdx}
                    onChange={() => setTipeIdx(i)}
                  />
                  <span>{t.label}</span>
                  <span className="whitespace-nowrap text-[#F07A1A]">{rupiah(t.harga)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#141414]/50">Jumlah</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#141414]/20 text-lg font-bold transition hover:border-[#F07A1A] hover:text-[#F07A1A] disabled:opacity-40"
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="w-8 text-center text-lg font-extrabold" aria-live="polite">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                aria-label="Tambah jumlah"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#141414]/20 text-lg font-bold transition hover:border-[#F07A1A] hover:text-[#F07A1A] disabled:opacity-40"
                disabled={qty >= 10}
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-[#141414] px-4 py-3 text-[#F7F7F5]">
            <span className="text-sm font-semibold">Total</span>
            <span className="text-xl font-extrabold text-[#F07A1A]">{rupiah(total)}</span>
          </div>

          <button
            onClick={() => onOrder(buildMessage())}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F07A1A] px-4 py-4 text-base font-extrabold text-[#141414] transition hover:bg-[#d96a10] active:scale-[0.98]"
          >
            <WhatsAppIcon />
            Pesan via WhatsApp
          </button>
          {DEMO_MODE && (
            <p className="mt-2 text-center text-xs text-[#141414]/50">
              Mode demo: pesan tidak benar-benar dikirim.
            </p>
          )}
          <p className="sr-only">Nomor WhatsApp: {waPhone}</p>
        </div>
      </div>
    </div>
  );
}

export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.3.4-.1.7.2.3.8 1.3 1.8 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.2.5.3.6.4.1.2.1.7-.1 1.3Z" />
    </svg>
  );
}
