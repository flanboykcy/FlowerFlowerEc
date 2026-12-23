import {
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  Store,
  Truck,
} from 'lucide-react';
import type { SitioConfig } from '../types/catalog';
import { STORE_SCHEDULE_DISPLAY } from '../utils/hours';
import { useStoreHours } from '../hooks/useStoreHours';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface LocationSectionProps {
  config: SitioConfig;
}

export function LocationSection({ config }: LocationSectionProps) {
  const hours = useStoreHours();

  const instagramHandle = (config.instagram_handle || 'flowerflower.ec').replace(
    /^@/,
    ''
  );
  const instagramUrl = `https://www.instagram.com/${instagramHandle}/`;

  const whatsappUrl = buildGeneralWhatsAppUrl(
    '¡Hola Flower Flower! 🌹 Quisiera coordinar un retiro en local o entrega a domicilio.',
    config.whatsapp_numero
  );

  const mapQuery = encodeURIComponent(
    config.direccion_texto ||
      'Av. Eleodoro Solórzano, frente a la UPSE, La Libertad, Ecuador'
  );
  const embedMapSrc = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const mapsLink =
    config.mapa_url ||
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <section
      id="ubicacion"
      className="bg-ff-bg py-16 sm:py-24 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ff-vino">
            Visítanos o Pide a Domicilio
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ff-text mt-2">
            Ubicación, horarios &{' '}
            <span className="italic text-ff-vino">contacto directo</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Business Info, Live Hours & Direct Contact */}
          <div className="lg:col-span-6 rounded-3xl bg-ff-surface border border-ff-border p-6 sm:p-8 shadow-ff-soft flex flex-col justify-between gap-7">
            <div className="space-y-6">
              {/* Live Hours Pill */}
              <div
                className={`inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold ${
                  hours.isOpen
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-ff-blush text-ff-vino border border-ff-coral/35'
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                    hours.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-ff-cereza'
                  }`}
                />
                <span>{hours.detailMessage}</span>
              </div>

              {/* Address */}
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ff-blush text-ff-vino">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-serif text-xl font-medium text-ff-text">
                    Florería Flower Flower
                  </h3>
                  <p className="text-sm text-ff-muted mt-1 leading-relaxed">
                    {config.direccion_texto}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ff-bg border border-ff-border px-3 py-1 text-xs font-medium text-ff-text">
                      <Store className="w-3.5 h-3.5 text-ff-vino" />
                      Retiro en local
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ff-bg border border-ff-border px-3 py-1 text-xs font-medium text-ff-text">
                      <Truck className="w-3.5 h-3.5 text-ff-vino" />
                      Entregas a domicilio
                    </span>
                  </div>
                </div>
              </div>

              {/* Hours Table */}
              <div className="rounded-2xl bg-ff-bg border border-ff-border p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-ff-vino">
                    <Clock className="w-4 h-4" />
                    Horario presencial & WhatsApp
                  </span>
                  <span className="text-[11px] font-medium text-ff-muted">
                    Hora Ecuador: {hours.ecuadorTimeLabel}
                  </span>
                </div>

                <dl className="divide-y divide-ff-border text-sm">
                  {STORE_SCHEDULE_DISPLAY.map((row) => (
                    <div
                      key={row.days}
                      className="py-2.5 first:pt-1 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <dt className="text-ff-muted font-medium">{row.days}</dt>
                      <dd className="font-bold text-ff-text">{row.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Direct Contact Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-ff-border">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl bg-ff-whatsapp text-white text-sm font-semibold shadow-sm hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp · 0981923212</span>
              </a>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl border border-ff-border bg-ff-bg text-ff-vino text-sm font-semibold hover:bg-ff-blush transition-colors"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>@{instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Right: Embedded Responsive Map + Open in Google Maps */}
          <div className="lg:col-span-6 rounded-3xl bg-ff-surface border border-ff-border p-3 sm:p-4 shadow-ff-soft flex flex-col gap-3">
            <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] w-full overflow-hidden rounded-2xl bg-ff-blush/50 border border-ff-border">
              <iframe
                title="Mapa de Florería Flower Flower frente a la UPSE, La Libertad"
                src={embedMapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full min-h-[300px] sm:min-h-[360px] border-0"
              />
            </div>

            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors"
            >
              <MapPin className="w-4 h-4" />
              <span>Abrir en Google Maps</span>
              <ExternalLink className="w-4 h-4 opacity-80" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
