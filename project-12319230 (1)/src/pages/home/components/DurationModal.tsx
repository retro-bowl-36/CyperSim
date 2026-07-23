import { useState } from 'react';

interface DurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (seconds: number) => void;
  targetUrl: string;
  isPremium: boolean;
}

const standardDurations = [
  { label: '1 Dakika', seconds: 60 },
  { label: '15 Dakika', seconds: 900 },
  { label: '30 Dakika', seconds: 1800 },
  { label: '1 Saat', seconds: 3600 },
];

const premiumDurations = [
  { label: '6 Saat', seconds: 21600, premium: true },
  { label: '12 Saat', seconds: 43200, premium: true },
  { label: '24 Saat', seconds: 86400, premium: true },
];

const allDurations = [...standardDurations, ...premiumDurations];

export default function DurationModal({ isOpen, onClose, onConfirm, targetUrl, isPremium }: DurationModalProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const visibleDurations = isPremium ? allDurations : standardDurations;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-md mx-4 bg-background-50 border border-background-200/70 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-background-200/70">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 flex items-center justify-center rounded bg-primary-950/50 border border-primary-800/30">
              <i className="ri-timer-line text-primary-400 text-sm"></i>
            </div>
            <h2 className="terminal-text text-sm font-bold text-foreground-100">Saldırı Süresi Seçin</h2>
            {isPremium && (
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-accent-500/10 text-accent-400 border border-accent-500/30">
                PREMIUM
              </span>
            )}
          </div>
          <p className="terminal-text text-xs text-foreground-500 mt-1 pl-8">
            Hedef:&nbsp;<span className="text-primary-400">{targetUrl || 'Bilinmiyor'}</span>
          </p>
        </div>

        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          {visibleDurations.map((d) => {
            const isPremiumOption = 'premium' in d && d.premium;
            return (
              <button
                key={d.seconds}
                onClick={() => setSelected(d.seconds)}
                className={`relative px-4 py-3 rounded-lg border text-xs terminal-text font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  selected === d.seconds
                    ? isPremiumOption
                      ? 'bg-accent-500/10 border-accent-500/40 text-accent-400'
                      : 'bg-primary-500/10 border-primary-500/40 text-primary-400'
                    : 'bg-background-100/70 border-background-200/60 text-foreground-500 hover:bg-background-100 hover:border-background-300'
                }`}
              >
                {d.label}
                {isPremiumOption && (
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[8px] font-bold rounded-full bg-accent-500 text-background-50 leading-none">
                    PRO
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!isPremium && (
          <div className="px-6 pb-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background-100/70 border border-background-200/50">
              <i className="ri-vip-crown-line text-accent-400 text-sm"></i>
              <p className="terminal-text text-[10px] text-foreground-500">
                6, 12 ve 24 saatlik saldırılar için <span className="text-accent-400 font-semibold">Premium Kod</span> gereklidir
              </p>
            </div>
          </div>
        )}

        <div className="px-6 py-4 border-t border-background-200/70 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-background-300 text-xs terminal-text text-foreground-500 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            İptal
          </button>
          <button
            onClick={() => selected && onConfirm(selected)}
            disabled={!selected}
            className={`px-4 py-2 rounded-lg text-xs terminal-text font-semibold transition-all whitespace-nowrap ${
              selected
                ? 'bg-primary-500 text-background-50 hover:bg-primary-600 cursor-pointer'
                : 'bg-background-200 text-foreground-600 cursor-not-allowed'
            }`}
          >
            Saldırıyı Başlat
          </button>
        </div>
      </div>
    </div>
  );
}