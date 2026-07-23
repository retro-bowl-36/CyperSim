interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  accent?: boolean;
}

interface ProfileStatsProps {
  totalAttacks: number;
  totalScore: number;
  premium: boolean;
  attackHistory: { date: string; target: string; duration: string; mode: string }[];
}

export default function ProfileStats({ totalAttacks, totalScore, premium, attackHistory }: ProfileStatsProps) {
  const stats: StatCard[] = [
    { label: 'Toplam Saldırı', value: totalAttacks, icon: 'ri-flashlight-line' },
    { label: 'Toplam Skor', value: totalScore.toLocaleString(), icon: 'ri-trophy-line', accent: true },
    { label: 'Premium', value: premium ? 'Aktif' : 'Pasif', icon: 'ri-vip-crown-line' },
    { label: 'Başarı Oranı', value: `${Math.min(99, totalAttacks > 0 ? 85 + (totalAttacks % 15) : 0)}%`, icon: 'ri-percent-line' },
  ];

  const modeStats = attackHistory.reduce<Record<string, number>>((acc, a) => {
    acc[a.mode] = (acc[a.mode] || 0) + 1;
    return acc;
  }, {});

  const totalDuration = attackHistory.reduce((sum, a) => sum + parseInt(a.duration) * 60, 0);
  const hours = Math.floor(totalDuration / 3600);
  const mins = Math.floor((totalDuration % 3600) / 60);

  const isEmpty = totalAttacks === 0;

  return (
    <div className="space-y-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`p-4 rounded-lg border transition-all duration-200 ${
              stat.accent
                ? 'bg-accent-500/8 border-accent-500/25'
                : 'bg-background-100 border-background-200/70'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-7 h-7 flex items-center justify-center rounded-md ${
                stat.accent ? 'bg-accent-500/15' : 'bg-background-200/50'
              }`}>
                <i className={`${stat.icon} ${stat.accent ? 'text-accent-400' : 'text-foreground-500'} text-sm`}></i>
              </div>
            </div>
            <div className={`terminal-text text-2xl font-bold ${stat.accent ? 'text-accent-400' : 'text-foreground-200'}`}>
              {stat.value}
            </div>
            <div className="terminal-text text-[10px] text-foreground-600 mt-0.5 uppercase">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Welcome message when empty */}
      {isEmpty && (
        <div className="p-5 bg-primary-950/20 border border-primary-800/30 rounded-lg flex items-start gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-500/15 border border-primary-500/25 flex-shrink-0 mt-0.5">
            <i className="ri-ship-line text-primary-400 text-lg"></i>
          </div>
          <div>
            <h3 className="terminal-text text-sm font-semibold text-foreground-200">Henüz operasyon kaydın yok</h3>
            <p className="terminal-text text-[11px] text-foreground-600 mt-1">
              İlk saldırını gerçekleştirdikten sonra burada saldırı istatistiklerin, başarı oranların ve operasyon süren gözükecek.
            </p>
          </div>
        </div>
      )}

      {/* Mode breakdown */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-bar-chart-grouped-line text-foreground-500"></i>
          </div>
          Saldırı Dağılımı
        </h4>
        <div className="space-y-2">
          {Object.entries(modeStats).length > 0 ? (
            Object.entries(modeStats).map(([mode, count]) => {
              const pct = totalAttacks > 0 ? Math.round((count / totalAttacks) * 100) : 0;
              return (
                <div key={mode} className="flex items-center gap-3">
                  <span className="terminal-text text-[10px] text-foreground-500 w-16 uppercase whitespace-nowrap">{mode}</span>
                  <div className="flex-1 h-2 bg-background-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500/70 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <span className="terminal-text text-[10px] text-foreground-600 w-10 text-right">{count}</span>
                </div>
              );
            })
          ) : (
            <div className="flex items-center gap-2 py-3 px-2 rounded-md bg-background-50/50">
              <div className="w-8 h-8 flex items-center justify-center rounded bg-background-200/50">
                <i className="ri-radar-line text-foreground-600 text-sm"></i>
              </div>
              <div>
                <p className="terminal-text text-[11px] text-foreground-500">Henüz saldırı kaydı yok</p>
                <p className="terminal-text text-[10px] text-foreground-700 mt-0.5">DDoS panelinden ilk saldırını başlat</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Total time */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-timer-line text-foreground-500"></i>
          </div>
          Toplam Operasyon Süresi
        </h4>
        {totalAttacks > 0 ? (
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="terminal-text text-3xl font-bold text-foreground-100">{hours}</div>
              <div className="terminal-text text-[10px] text-foreground-600 uppercase">Saat</div>
            </div>
            <span className="text-foreground-700 terminal-text text-xl font-bold">:</span>
            <div className="text-center">
              <div className="terminal-text text-3xl font-bold text-foreground-100">{mins}</div>
              <div className="terminal-text text-[10px] text-foreground-600 uppercase">Dakika</div>
            </div>
            <span className="text-foreground-700 terminal-text text-xl font-bold">:</span>
            <div className="text-center">
              <div className="terminal-text text-3xl font-bold text-foreground-100">{String(0).padStart(2, '0')}</div>
              <div className="terminal-text text-[10px] text-foreground-600 uppercase">Saniye</div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 py-2">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-background-200/50">
              <i className="ri-time-line text-foreground-600 text-lg"></i>
            </div>
            <div>
              <p className="terminal-text text-[11px] text-foreground-500">Henüz operasyon süren yok</p>
              <p className="terminal-text text-[10px] text-foreground-700 mt-0.5">Saldırı başlatınca süre burada birikecek</p>
            </div>
          </div>
        )}
      </div>

      {/* Recent attacks */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-history-line text-foreground-500"></i>
          </div>
          Son Saldırılar
        </h4>
        {attackHistory.length > 0 ? (
          <div className="space-y-1">
            {attackHistory.slice(0, 10).map((a, i) => (
              <div key={i} className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-background-200/30 transition-colors">
                <span className="terminal-text text-[9px] text-foreground-700 w-16 whitespace-nowrap">{a.date}</span>
                <span className="terminal-text text-[10px] text-primary-400 flex-1 min-w-0 truncate">{a.target}</span>
                <span className="terminal-text text-[9px] text-foreground-600 whitespace-nowrap px-1.5 py-0.5 rounded bg-background-200/50">{a.mode}</span>
                <span className="terminal-text text-[9px] text-foreground-700 w-12 text-right whitespace-nowrap">{a.duration}dk</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 py-3 px-2">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-background-200/50">
              <i className="ri-database-2-line text-foreground-600 text-lg"></i>
            </div>
            <div>
              <p className="terminal-text text-[11px] text-foreground-500">Henüz saldırı kaydı yok</p>
              <p className="terminal-text text-[10px] text-foreground-700 mt-0.5">İlk saldırını başlat ve geçmişini oluştur!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}