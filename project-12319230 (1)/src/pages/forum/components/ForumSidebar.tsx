interface ForumSidebarProps {
  categories: { id: string; name: string; icon: string; color: string }[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  topicCounts: Record<string, number>;
  onBackToDashboard: () => void;
}

export default function ForumSidebar({ categories, activeCategory, onSelectCategory, topicCounts, onBackToDashboard }: ForumSidebarProps) {
  return (
    <aside className="w-56 lg:w-64 flex-shrink-0 border-r border-background-200/70 bg-background-50/50 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-background-200/70">
        <h3 className="terminal-text text-xs text-foreground-400 uppercase tracking-wider">Kategoriler</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ minHeight: 0 }}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`w-full text-left p-2.5 rounded-lg border transition-all duration-200 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-primary-950/40 border-primary-800/50'
                  : 'bg-background-100 border-transparent hover:bg-primary-950/20'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-7 h-7 flex items-center justify-center rounded-md ${isActive ? 'bg-background-200' : 'bg-background-200/50'}`}>
                  <i className={`${cat.icon} ${isActive ? 'text-primary-400' : 'text-foreground-500'} text-sm`}></i>
                </div>
                <div className="flex-1 min-w-0 flex items-center justify-between">
                  <span className={`terminal-text text-xs font-semibold ${isActive ? 'text-primary-400' : 'text-foreground-300'}`}>
                    {cat.name}
                  </span>
                  <span className={`text-[10px] terminal-text ml-2 ${isActive ? 'text-primary-500' : 'text-foreground-600'}`}>
                    {topicCounts[cat.id] || 0}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="px-4 py-3 border-t border-background-200/70">
        <button
          onClick={onBackToDashboard}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-background-100 border border-background-200/70 hover:bg-background-200/50 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <i className="ri-arrow-left-line text-foreground-500 text-sm"></i>
          </div>
          <span className="terminal-text text-[10px] text-foreground-400 uppercase">Dashboard</span>
        </button>
      </div>
    </aside>
  );
}