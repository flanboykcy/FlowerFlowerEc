import { Clock } from 'lucide-react';
import { useStoreHours } from '../hooks/useStoreHours';

interface TopBarProps {
  bannerText: string;
}

export function TopBar({ bannerText }: TopBarProps) {
  const hours = useStoreHours();

  return (
    <div className="bg-ff-burdeos text-ff-bg border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-xs">
        <p className="text-center sm:text-left text-ff-bg/90 font-medium tracking-wide line-clamp-1">
          {bannerText}
        </p>

        <div
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-medium text-ff-bg shrink-0 max-w-full"
          title={`Hora actual en Ecuador: ${hours.ecuadorTimeLabel}`}
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                hours.isOpen ? 'animate-ping bg-emerald-400' : 'bg-ff-coral'
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                hours.isOpen ? 'bg-emerald-400' : 'bg-ff-coral'
              }`}
            />
          </span>
          <Clock className="w-3.5 h-3.5 text-ff-coral shrink-0 hidden sm:inline" />
          <span className="truncate">{hours.bannerMessage}</span>
        </div>
      </div>
    </div>
  );
}
