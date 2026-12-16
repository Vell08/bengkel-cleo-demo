import { WhatsAppIcon } from './PartModal';

interface Props {
  bengkelNama: string;
  waDisplay: string;
  waPhone: string;
  onWa: (message: string) => void;
}

export default function Footer({ bengkelNama, waDisplay, waPhone, onWa }: Props) {
  return (
    <footer id="kontak" className="bg-[#141414] px-4 py-16 text-[#F7F7F5] sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold tracking-tight">{bengkelNama}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#F7F7F5]/60">
            Jl. Melati No. 12, Bandung
            <br />
            (alamat fiktif — demo portofolio)
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
            Kontak & jam buka
          </p>
          <p className="mt-3 text-sm text-[#F7F7F5]/70">
            WhatsApp:{' '}
            <span className="font-semibold text-[#F7F7F5]">{waDisplay}</span>
          </p>
          <p className="mt-1 text-sm text-[#F7F7F5]/70">Senin–Sabtu, 08.00–17.00</p>
          <button
            onClick={() =>
              onWa(`Halo ${bengkelNama}, saya mau bertanya seputar part.`)
            }
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F07A1A] px-5 py-3 text-sm font-extrabold text-[#141414] transition hover:bg-[#d96a10] active:scale-[0.97]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Chat WhatsApp
          </button>
          <span className="sr-only">{waPhone}</span>
        </div>
        <div className="md:text-right">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
            Demo portofolio
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#F7F7F5]/60">
            Demo portofolio oleh Veldi Rahmadan · Semua data, harga, dan nomor
            bersifat fiktif.
          </p>
          <a
            href="https://github.com/Vell08"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-sm font-bold text-[#F07A1A] underline-offset-4 hover:underline"
          >
            github.com/Vell08
          </a>
        </div>
      </div>
    </footer>
  );
}
