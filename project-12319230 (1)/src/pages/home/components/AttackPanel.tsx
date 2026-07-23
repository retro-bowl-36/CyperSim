import { attackModes } from '@/mocks/attacks';

interface AttackPanelProps {
  activeAttack: string;
  onSelectAttack: (id: string) => void;
  isRunning: boolean;
}

const colorMap: Record<string, { bg: string; border: string; text: string; hoverBg: string; activeBg: string; dot: string }> = {
  primary: {
    bg: 'bg-background-100',
    border: 'border-primary-800/50',
    text: 'text-primary-400',
    hoverBg: 'hover:bg-primary-950/30',
    activeBg: 'bg-primary-950/40',
    dot: 'bg-primary-500',
  },
  secondary: {
    bg: 'bg-background-100',
    border: 'border-secondary-800/50',
    text: 'text-secondary-400',
    hoverBg: 'hover:bg-secondary-950/30',
    activeBg: 'bg-secondary-950/40',
    dot: 'bg-secondary-500',
  },
  accent: {
    bg: 'bg-background-100',
    border: 'border-accent-800/50',
    text: 'text-accent-400',
    hoverBg: 'hover:bg-accent-950/30',
    activeBg: 'bg-accent-950/40',
    dot: 'bg-accent-500',
  },
};

export default function AttackPanel({ activeAttack, onSelectAttack, isRunning }: AttackPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-background-200/70">
        <h3 className="terminal-text text-xs text-foreground-400 uppercase tracking-wider">Saldırı Modları</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ minHeight: 0 }}>
        {attackModes.map((mode) => {
          const colors = colorMap[mode.color] || colorMap.primary;
          const isActive = activeAttack === mode.id;

          return (
            <button
              key={mode.id}
              onClick={() => !isRunning && onSelectAttack(mode.id)}
              disabled={isRunning}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer whitespace-nowrap ${
                isActive
                  ? `${colors.activeBg} ${colors.border} border-opacity-100`
                  : `${colors.bg} border-transparent ${colors.hoverBg}`
              } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 flex items-center justify-center rounded-md ${isActive ? 'bg-background-200' : 'bg-background-200/50'}`}>
                  <i className={`${mode.icon} ${isActive ? colors.text : 'text-foreground-500'} text-base`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`terminal-text text-xs font-semibold ${isActive ? colors.text : 'text-foreground-300'}`}>
                    {mode.name}
                  </div>
                  <div className="text-[10px] text-foreground-600 mt-0.5 truncate">
                    {mode.description}
                  </div>
                </div>
                {isActive && (
                  <div className={`w-2 h-2 rounded-full ${colors.dot} flex-shrink-0`}></div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <div className="px-4 py-3 border-t border-background-200/70">
        <div className="flex items-center gap-2 text-[10px] text-foreground-600">
          <i className="ri-information-line text-xs"></i>
          <span>Seçim yapın ve başlatın</span>
        </div>
      </div>
    </div>
  );
}