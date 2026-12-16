import { WhatsAppIcon } from './PartModal';

interface Props {
  bengkelNama: string;
  onWa: (message: string) => void;
}

const links = [
  { href: '#part', label: 'Part' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#kontak', label: 'Kontak' },
];

export default function Navbar({ bengkelNama, onWa }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#141414]/10 bg-[#F7F7F5]/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <a href="#top" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#F07A1A] text-[#141414]">
            <svg viewBox="0 0 24 24" width="24" height="24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z" />
            </svg>
          </span>
          <span className="text-sm font-extrabold tracking-tight sm:text-base">
            {bengkelNama}
          </span>
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-[#141414]/70 transition hover:text-[#F07A1A]"
            >
              {l.label}
            </a>
          ))}
        </div>

        <button
          onClick={() => onWa(`Halo ${bengkelNama}, saya mau bertanya seputar part.`)}
          className="flex items-center gap-2 rounded-full bg-[#F07A1A] px-4 py-2.5 text-sm font-extrabold text-[#141414] transition hover:bg-[#d96a10] active:scale-[0.97]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Chat WhatsApp</span>
          <span className="sm:hidden">Chat</span>
        </button>
      </nav>
    </header>
  );
}
