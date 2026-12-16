import type { LayoutData, MotorBBox, PartsData, ServicesData, SiteData } from '../types';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal memuat ${url}: ${res.status}`);
  return res.json() as Promise<T>;
}

let cache: Promise<SiteData> | null = null;

export function getSiteData(): Promise<SiteData> {
  if (!cache) {
    cache = Promise.all([
      fetchJson<PartsData>('/assets/parts_data.json'),
      fetchJson<LayoutData>('/assets/layout.json'),
      fetchJson<ServicesData>('/assets/services_data.json'),
      fetchJson<MotorBBox>('/assets/motor_bbox.json'),
    ]).then(([partsData, layout, services, motorBBox]) => ({
      partsData,
      layout,
      services,
      motorBBox,
    }));
  }
  return cache;
}

export const partImage = (id: string) => `/assets/webp/${id}.webp`;
export const mechanicImage = (pose: 1 | 2) =>
  `/assets/webp/mekanik_pose${pose}.webp`;
export const motorImage = () => '/assets/webp/motor_utuh.webp';
export const motorCutoutImage = () => '/assets/webp/motor_utuh_cutout.webp';
