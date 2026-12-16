import { useState } from 'react';
import { partImage } from '../lib/data';
import { rupiah } from '../lib/wa';
import type { PartData } from '../types';

interface Props {
  parts: PartData[];
  onSelect: (part: PartData) => void;
}

export default function PartList({ parts, onSelect }: Props) {
  const [filter, setFilter] = useState('');

  const sorted = [...parts].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const visible = filter
    ? sorted.filter(
        (p) =>
          p.nama.toLowerCase().includes(filter.toLowerCase()) ||
          p.deskripsi.toLowerCase().includes(filter.toLowerCase()),
      )
    : sorted;

  return (
    <section id="daftar-part" className="bg-[#F7F7F5] px-4 py-16 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
          Katalog
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Daftar Part
          </h2>
          <label className="relative">
            <span className="sr-only">Cari part</span>
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Cari part…"
              className="w-56 rounded-full border border-[#141414]/15 bg-white px-4 py-2.5 text-sm font-semibold outline-none transition focus:border-[#F07A1A]"
            />
          </label>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {visible.map((p) => {
            const min = Math.min(...p.tipe.map((t) => t.harga));
            return (
              <li key={p.id}>
                <button
                  onClick={() => onSelect(p)}
                  className="group flex h-full w-full flex-col items-center rounded-2xl border border-[#141414]/10 bg-white p-4 text-center transition hover:-translate-y-1 hover:border-[#F07A1A]/60 hover:shadow-[0_10px_30px_rgba(240,122,26,0.15)]"
                >
                  <img
                    src={partImage(p.id)}
                    alt={p.nama}
                    loading="lazy"
                    className="h-24 w-auto object-contain sm:h-28"
                    draggable={false}
                  />
                  <span className="mt-3 text-sm font-bold leading-tight">{p.nama}</span>
                  <span className="mt-1 text-xs font-semibold text-[#141414]/50">
                    mulai {rupiah(min)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length === 0 && (
          <p className="mt-8 text-center text-sm text-[#141414]/60">
            Tidak ada part yang cocok dengan “{filter}”.
          </p>
        )}
      </div>
    </section>
  );
}
