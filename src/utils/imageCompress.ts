import type { Timestamp } from 'firebase/firestore';
import type { UserProfile } from '../types/instagram';

export interface InstagramFilter {
  name: string;
  cssFilter: string;
}

export const INSTAGRAM_FILTERS: InstagramFilter[] = [
  { name: 'Normal', cssFilter: 'none' },
  { name: 'Clarendon', cssFilter: 'contrast(1.18) saturate(1.25)' },
  { name: 'Gingham', cssFilter: 'brightness(1.06) hue-rotate(-8deg) saturate(0.85)' },
  { name: 'Moon', cssFilter: 'grayscale(1) contrast(1.12) brightness(1.05)' },
  { name: 'Lark', cssFilter: 'contrast(0.95) brightness(1.08) saturate(1.15)' },
  { name: 'Juno', cssFilter: 'sepia(0.15) contrast(1.15) saturate(1.3)' },
  { name: 'Slumber', cssFilter: 'saturate(0.72) brightness(1.04) sepia(0.18)' },
  { name: 'Warm', cssFilter: 'sepia(0.28) saturate(1.22) contrast(1.05)' },
];

export function getFilterCss(filterName?: string): string {
  const found = INSTAGRAM_FILTERS.find((f) => f.name === filterName);
  return found ? found.cssFilter : 'none';
}

export function sanitizeUsername(raw: string, fallbackSuffix = ''): string {
  const normalized = raw
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9_.]/g, '');

  let base = normalized.slice(0, 22);
  if (base.length < 3) {
    base = `iguser${fallbackSuffix.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6)}`;
  }
  if (base.length < 3) {
    base = 'instagram_user';
  }
  return base.slice(0, 30);
}

export function toMillis(value: Timestamp | Date | number | null | undefined): number {
  if (!value) return Date.now();
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  if (typeof (value as Timestamp).toMillis === 'function') {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export function formatRelativeTime(value: Timestamp | Date | number | null | undefined): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - toMillis(value)) / 1000));
  if (diffSec < 45) return 'Şimdi';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dk`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} sa`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} g`;
  const diffWeek = Math.floor(diffDay / 7);
  return `${diffWeek} h`;
}

export function isUserActuallyOnline(user: UserProfile | null | undefined): boolean {
  if (!user || !user.isOnline) return false;
  const lastMs = toMillis(user.lastActiveAt);
  // Consider online if last heartbeat was within 3 minutes
  return Date.now() - lastMs < 3 * 60 * 1000;
}

export function formatPresenceText(user: UserProfile | null | undefined): string {
  if (!user) return 'Çevrimdışı';
  if (isUserActuallyOnline(user)) return 'Şu an aktif';
  const diffSec = Math.max(0, Math.floor((Date.now() - toMillis(user.lastActiveAt)) / 1000));
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 5) return 'Az önce aktifti';
  if (diffMin < 60) return `${diffMin} dk önce aktifti`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} sa önce aktifti`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} g önce aktifti`;
}

export async function compressImageFile(
  file: File,
  maxDimension = 960,
  maxCharLength = 320000,
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Lütfen geçerli bir görsel dosyası seçin.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Görsel okunamadı.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Görsel yüklenemedi.'));
    image.src = dataUrl;
  });

  let dim = maxDimension;
  let quality = 0.82;
  let result = '';

  for (let attempt = 0; attempt < 5; attempt++) {
    const scale = Math.min(1, dim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Görsel işlenemedi.');
    ctx.drawImage(img, 0, 0, width, height);
    result = canvas.toDataURL('image/jpeg', quality);

    if (result.length <= maxCharLength) {
      return result;
    }
    dim = Math.round(dim * 0.78);
    quality = Math.max(0.45, quality - 0.1);
  }

  return result;
}
