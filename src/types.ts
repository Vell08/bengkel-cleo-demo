export interface Tipe {
  label: string;
  harga: number;
}

export interface PartData {
  id: string;
  nama: string;
  deskripsi: string;
  tipe: Tipe[];
}

export interface PartsData {
  bengkel: {
    nama: string;
    wa: string;
    wa_lokal?: string;
  };
  parts: PartData[];
}

export interface LayoutPart {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutData {
  canvas: [number, number];
  parts: LayoutPart[];
}

export interface Service {
  id: string;
  nama: string;
  deskripsi: string;
  mulai: number;
  estimasi: string;
}

export interface ServicesData {
  layanan: Service[];
}

export interface MotorBBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SiteData {
  partsData: PartsData;
  layout: LayoutData;
  services: ServicesData;
  motorBBox: MotorBBox;
}
