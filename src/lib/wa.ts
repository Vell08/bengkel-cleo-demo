import { DEMO_MODE } from '../config';

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const rupiah = (n: number) => idr.format(n);

/**
 * Kirim pesan WhatsApp. Pada mode demo, pesan ditampilkan sebagai
 * pratinjau gelembung (event `demo-wa`) alih-alih membuka wa.me.
 * Mengembalikan true jika ditangani mode demo.
 */
export function sendWhatsApp(phone: string, message: string): boolean {
  if (DEMO_MODE) {
    window.dispatchEvent(
      new CustomEvent('demo-wa', { detail: { phone, message } }),
    );
    return true;
  }
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return false;
}
