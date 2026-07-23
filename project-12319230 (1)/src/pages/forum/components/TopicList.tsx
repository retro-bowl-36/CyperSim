import type { ForumTopic } from '@/pages/forum/page';

interface TopicListProps {
  topics: ForumTopic[];
  activeCategory: string;
  searchQuery: string;
  sortBy: string;
  loading: boolean;
  error: string;
  onSelectTopic: (topic: ForumTopic) => void;
  onRetry: () => void;
}

const categoryLabels: Record<string, string> = {
  ddos: 'DDoS',
  exploit: 'Exploit',
  tools: 'Araçlar',
  general: 'Genel',
  news: 'Haberler',
};

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function TopicList({ topics, activeCategory, searchQuery, sortBy, loading, error, onSelectTopic, onRetry }: TopicListProps) {
  const pinnedTopics = topics.filter((t) => t.is_pinned);
  const regularTopics = topics.filter((t) => !t.is_pinned);

  const renderTopicCard = (topic: ForumTopic) => {
    const initial = (topic.author_name || 'A')[0].toUpperCase();
    return (
      <div
        key={topic.id}
        onClick={() => onSelectTopic(topic)}
        className="p-4 rounded-lg border border-background-200/70 bg-background-100/50 hover:bg-background-100 hover:border-primary-800/30 transition-all duration-200 cursor-pointer group"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-md bg-primary-950/50 border border-primary-800/30">
            <span className="terminal-text text-xs text-primary-400 font-bold">{initial}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {topic.is_pinned && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] terminal-text bg-accent-950/60 text-accent-400 border border-accent-800/30 whitespace-nowrap">
                  <i className="ri-pushpin-line text-[10px]"></i>
                  SABİT
                </span>
              )}
              {topic.is_locked && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] terminal-text bg-red-950/40 text-red-400 border border-red-800/30 whitespace-nowrap">
                  <i className="ri-lock-line text-[10px]"></i>
                  KİLİTLİ
                </span>
              )}
              <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] terminal-text border border-primary-800/30 text-primary-400 bg-primary-950/50 whitespace-nowrap">
                {categoryLabels[topic.category] || topic.category}
              </span>
            </div>

            <h3 className="terminal-text text-sm font-bold text-foreground-200 group-hover:text-primary-400 transition-colors duration-200 truncate">
              {topic.title}
            </h3>

            <p className="text-xs text-foreground-600 mt-1.5 line-clamp-2 leading-relaxed">
              {topic.content}
            </p>

            <div className="flex items-center gap-4 mt-2.5 text-[10px] text-foreground-600">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-user-line text-[10px]"></i>
                </div>
                <span className="terminal-text">{topic.author_name || 'Anonim'}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-calendar-line text-[10px]"></i>
                </div>
                <span>{formatDate(topic.created_at)}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-eye-line text-[10px]"></i>
                </div>
                <span>{(topic.views || 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-heart-line text-[10px]"></i>
                </div>
                <span>{topic.likes || 0}</span>
              </div>
            </div>
          </div>

          <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <i className="ri-arrow-right-s-line text-primary-400"></i>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 flex items-center justify-center rounded-full bg-background-100 border border-background-200/70 mb-4">
          <i className="ri-loader-4-line text-primary-400 text-2xl animate-spin"></i>
        </div>
        <h3 className="terminal-text text-sm text-foreground-400 mb-1">Yükleniyor...</h3>
        <p className="text-xs text-foreground-600">Forum konuları getiriliyor</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 flex items-center justify-center rounded-full bg-red-950/30 border border-red-800/30 mb-4">
          <i className="ri-error-warning-line text-red-400 text-2xl"></i>
        </div>
        <h3 className="terminal-text text-sm text-foreground-400 mb-1">Bir Hata Oluştu</h3>
        <p className="text-xs text-foreground-600 mb-4">{error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg terminal-text text-xs font-semibold bg-primary-500/15 text-primary-400 border border-primary-500/30 hover:bg-primary-500/25 transition-all duration-200 cursor-pointer whitespace-nowrap"
        >
          <span className="flex items-center gap-1.5">
            <i className="ri-refresh-line"></i>
            Tekrar Dene
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pinnedTopics.length > 0 && (
        <div>
          {pinnedTopics.map(renderTopicCard)}
        </div>
      )}

      {regularTopics.length > 0 ? (
        regularTopics.map(renderTopicCard)
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 flex items-center justify-center rounded-full bg-background-100 border border-background-200/70 mb-4">
            <i className="ri-chat-3-line text-foreground-500 text-2xl"></i>
          </div>
          <h3 className="terminal-text text-sm text-foreground-400 mb-1">Henüz Konu Yok</h3>
          <p className="text-xs text-foreground-600">İlk konuyu sen aç!</p>
        </div>
      )}
    </div>
  );
}