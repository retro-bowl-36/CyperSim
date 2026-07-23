import { useNavigate } from 'react-router-dom';

interface TopBarProps {
  isRunning: boolean;
  isDnsChecking?: boolean;
  onToggle: () => void;
  activeAttackName: string;
  canStart?: boolean;
  isAdmin?: boolean;
}

export default function TopBar({ isRunning, isDnsChecking = false, onToggle, activeAttackName, canStart = true, isAdmin = false }: TopBarProps) {
  const navigate = useNavigate();

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-background-200/70 bg-background-50/95 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-950/50 border border-primary-800/30">
            <i className="ri-shield-flash-line text-primary-400 text-lg"></i>
          </div>
          <div>
            <h1 className="terminal-text text-sm font-bold text-foreground-100">
              Cyper<span className="text-primary-400">Sim</span>
            </h1>
          </div>
        </div>
        {isAdmin && (
          <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-accent-500/15 border border-accent-500/30">
            <div className="w-3.5 h-3.5 flex items-center justify-center">
              <i className="ri-vip-crown-line text-accent-400 text-xs"></i>
            </div>
            <span className="terminal-text text-[9px] text-accent-400 font-bold">ADMIN</span>
          </div>
        )}
        <div className="hidden sm:flex items-center gap-1.5 ml-4 px-3 py-1 rounded-full bg-background-100 border border-background-200/70">
          <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-primary-500 animate-pulse' : isDnsChecking ? 'bg-accent-500 animate-pulse' : 'bg-foreground-600'}`}></div>
          <span className="terminal-text text-[10px] text-foreground-500 uppercase">
            {isRunning ? 'Operasyon Aktif' : isDnsChecking ? 'Kontrol ediliyor...' : 'Hazır'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Profile Link */}
        <button
          onClick={() => navigate('/profile')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-user-3-line text-foreground-500 text-xs"></i>
          </div>
          <span className="terminal-text text-[10px] text-foreground-400">Profil</span>
        </button>

        {/* Admin Panel Link */}
        {isAdmin && (
          <button
            onClick={() => navigate('/admin')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500/15 border border-accent-500/30 hover:bg-accent-500/25 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-admin-line text-accent-400 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-accent-400">Panel</span>
          </button>
        )}

        {/* Forum Link */}
        <button
          onClick={() => navigate('/forum')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-chat-3-line text-foreground-500 text-xs"></i>
          </div>
          <span className="terminal-text text-[10px] text-foreground-400">Forum</span>
        </button>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-background-100/70 border border-background-200/50">
          <i className="ri-cpu-line text-foreground-500 text-xs"></i>
          <span className="terminal-text text-[10px] text-foreground-400">{activeAttackName || 'Mod Seçilmedi'}</span>
        </div>

        <button
          onClick={onToggle}
          disabled={isDnsChecking || (!isRunning && !canStart)}
          className={`group relative px-5 py-2 rounded-lg font-semibold terminal-text text-xs uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
            isDnsChecking
              ? 'bg-accent-500/10 text-accent-400 border border-accent-500/30 cursor-not-allowed opacity-80'
              : isRunning
                ? 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 cursor-pointer'
                : canStart
                  ? 'bg-primary-500/10 text-primary-400 border border-primary-500/30 hover:bg-primary-500/20 cursor-pointer'
                  : 'bg-background-200 text-foreground-600 border border-background-300 cursor-not-allowed opacity-60'
          }`}
        >
          <span className="flex items-center gap-2">
            <i className={`text-sm ${isRunning ? 'ri-stop-circle-line' : isDnsChecking ? 'ri-loader-4-line animate-spin' : 'ri-play-circle-line'}`}></i>
            {isRunning ? 'Durdur' : isDnsChecking ? 'Kontrol ediliyor...' : 'Başlat'}
          </span>
        </button>
      </div>
    </header>
  );
}