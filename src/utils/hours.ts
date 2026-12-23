export interface StoreHoursStatus {
  isOpen: boolean;
  statusLabel: string;
  bannerMessage: string;
  detailMessage: string;
  ecuadorTimeLabel: string;
  dayName: string;
}

const ECUADOR_TZ = 'America/Guayaquil';

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const DAY_NAMES_ES: Record<number, string> = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
};

/**
 * Evaluates Flower Flower's live business hours in Ecuador time (America/Guayaquil):
 * - Monday to Saturday: 08:30 – 18:30
 * - Sunday: 13:00 – 18:00
 */
export function getEcuadorStoreStatus(now: Date = new Date()): StoreHoursStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ECUADOR_TZ,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';

  const dayOfWeek = WEEKDAY_MAP[weekdayPart] ?? 1;
  const hour = Number(hourStr) === 24 ? 0 : Number(hourStr);
  const minute = Number(minuteStr);
  const currentMinutes = hour * 60 + minute;

  // Mon-Sat: 08:30 (510) to 18:30 (1110)
  // Sun: 13:00 (780) to 18:00 (1080)
  const isSunday = dayOfWeek === 0;
  const openMinutes = isSunday ? 13 * 60 : 8 * 60 + 30;
  const closeMinutes = isSunday ? 18 * 60 : 18 * 60 + 30;

  const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;

  const ecuadorTimeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ECT`;

  return {
    isOpen,
    statusLabel: isOpen ? 'Abierto ahora' : 'Cerrado ahora',
    bannerMessage: isOpen
      ? 'Abierto ahora · Respondemos por WhatsApp'
      : 'Cerrado ahora · Catálogo disponible 24/7, envíanos el código de tu ramo y te respondemos al abrir',
    detailMessage: isOpen
      ? 'Abierto ahora · Respondemos por WhatsApp'
      : 'Cerrado ahora · Catálogo disponible 24/7, envíanos el código de tu ramo y te respondemos al abrir',
    ecuadorTimeLabel,
    dayName: DAY_NAMES_ES[dayOfWeek] ?? 'Hoy',
  };
}

export const STORE_SCHEDULE_DISPLAY = [
  { days: 'Lunes a sábado', hours: '08:30 – 18:30' },
  { days: 'Domingo', hours: '13:00 – 18:00' },
] as const;
