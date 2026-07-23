import { useState, useEffect, useRef } from 'react';

interface StatsPanelProps {
  isRunning: boolean;
  startTime: number | null;
  remainingSeconds: number | null;
}

interface StatItem {
  label: string;
  value: string;
  icon: string;
  trend: string;
  color: string;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(Math.abs(totalSeconds) / 60);
  const secs = Math.abs(totalSeconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function StatsPanel({ isRunning, startTime, remainingSeconds }: StatsPanelProps) {
  const [stats, setStats] = useState<StatItem[]>([
    { label: 'Paket Gönderildi', value: '0', icon: 'ri-send-plane-line', trend: '+0/sn', color: 'primary' },
    { label: 'Hedef Taranıyor', value: '0', icon: 'ri-radar-line', trend: '0 aktif', color: 'secondary' },
    { label: 'Başarı Oranı', value: '%0', icon: 'ri-check-double-line', trend: '±%0', color: 'accent' },
    { label: 'Aktif Oturum', value: '0', icon: 'ri-terminal-box-line', trend: '0 thread', color: 'primary' },
    { label: 'Veri Transferi', value: '0 MB', icon: 'ri-download-cloud-2-line', trend: '+0 MB/sn', color: 'secondary' },
    { label: 'Geçen Süre', value: '00:00', icon: 'ri-timer-line', trend: '--', color: 'accent' },
  ]);

  const packetsRef = useRef(0);
  const targetsRef = useRef(0);
  const dataRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const newPackets = Math.floor(Math.random() * 5000) + 100;
      const newTargets = Math.floor(Math.random() * 3) + 1;
      const newData = Math.random() * 2.5;

      packetsRef.current += newPackets;
      targetsRef.current += newTargets;
      dataRef.current += newData;

      const successRate = Math.min(98, 45 + Math.floor(Math.random() * 20));
      const threads = Math.floor(Math.random() * 50) + 8;

      let timeValue = '00:00';
      let timeTrend = '--';
      let timeLabel = 'Geçen Süre';

      if (remainingSeconds !== null) {
        timeLabel = 'Kalan Süre';
        timeValue = formatTime(remainingSeconds);
        timeTrend = remainingSeconds > 0 ? 'otomatik duracak' : 'tamamlandı';
      } else if (startTime) {
        const diff = Math.floor((Date.now() - startTime) / 1000);
        timeValue = formatTime(diff);
        timeTrend = 'devam ediyor';
      }

      setStats([
        {
          label: 'Paket Gönderildi',
          value: packetsRef.current.toLocaleString('tr-TR'),
          icon: 'ri-send-plane-line',
          trend: `+${newPackets.toLocaleString('tr-TR')}/sn`,
          color: 'primary',
        },
        {
          label: 'Hedef Taranıyor',
          value: targetsRef.current.toLocaleString('tr-TR'),
          icon: 'ri-radar-line',
          trend: `${newTargets} aktif hedef`,
          color: 'secondary',
        },
        {
          label: 'Başarı Oranı',
          value: `%${successRate}`,
          icon: 'ri-check-double-line',
          trend: `±%${Math.floor(Math.random() * 5) + 1}`,
          color: 'accent',
        },
        {
          label: 'Aktif Oturum',
          value: String(threads),
          icon: 'ri-terminal-box-line',
          trend: `${threads} thread`,
          color: 'primary',
        },
        {
          label: 'Veri Transferi',
          value: `${dataRef.current.toFixed(1)} MB`,
          icon: 'ri-download-cloud-2-line',
          trend: `+${newData.toFixed(2)} MB/sn`,
          color: 'secondary',
        },
        {
          label: timeLabel,
          value: timeValue,
          icon: remainingSeconds !== null ? 'ri-time-line' : 'ri-timer-line',
          trend: timeTrend,
          color: 'accent',
        },
      ]);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, startTime, remainingSeconds]);

  useEffect(() => {
    if (!isRunning) {
      packetsRef.current = 0;
      targetsRef.current = 0;
      dataRef.current = 0;
      setStats((prev) =>
        prev.map((s) => {
          if (s.label === 'Paket Gönderildi') return { ...s, value: '0', trend: '+0/sn' };
          if (s.label === 'Hedef Taranıyor') return { ...s, value: '0', trend: '0 aktif' };
          if (s.label === 'Başarı Oranı') return { ...s, value: '%0', trend: '±%0' };
          if (s.label === 'Aktif Oturum') return { ...s, value: '0', trend: '0 thread' };
          if (s.label === 'Veri Transferi') return { ...s, value: '0 MB', trend: '+0 MB/sn' };
          return { ...s, value: '00:00', trend: '--' };
        })
      );
    }
  }, [isRunning]);

  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    primary: { bg: 'bg-primary-950/30', text: 'text-primary-400', border: 'border-primary-800/30' },
    secondary: { bg: 'bg-secondary-950/30', text: 'text-secondary-400', border: 'border-secondary-800/30' },
    accent: { bg: 'bg-accent-950/30', text: 'text-accent-400', border: 'border-accent-800/30' },
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-background-200/70">
        <h3 className="terminal-text text-xs text-foreground-400 uppercase tracking-wider">İstatistikler</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ minHeight: 0 }}>
        {stats.map((stat, idx) => {
          const colors = colorClasses[stat.color];
          return (
            <div
              key={idx}
              className={`${colors.bg} border ${colors.border} rounded-lg p-3 transition-all duration-300`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <i className={`${stat.icon} ${colors.text} text-sm`}></i>
                  </div>
                  <span className="text-[11px] text-foreground-500">{stat.label}</span>
                </div>
              </div>
              <div className="terminal-text text-lg font-bold text-foreground-100 ml-8">
                {stat.value}
              </div>
              <div className="text-[10px] text-foreground-600 ml-8 mt-0.5">
                {stat.trend}
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-4 py-3 border-t border-background-200/70">
        <div className="w-full bg-background-100 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${isRunning ? 'bg-primary-500 animate-pulse' : 'bg-background-300'}`}
            style={{ width: isRunning ? `${45 + Math.random() * 30}%` : '0%' }}
          ></div>
        </div>
      </div>
    </div>
  );
}