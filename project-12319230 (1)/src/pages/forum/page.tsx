import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ForumSidebar from './components/ForumSidebar';
import TopicList from './components/TopicList';
import TopicDetail from './components/TopicDetail';
import NewTopicModal from './components/NewTopicModal';
import { supabase } from '@/hooks/useSupabase';

export interface ForumTopic {
  id: string;
  title: string;
  content: string;
  category: string;
  author_name: string;
  created_at: string;
  updated_at: string;
  is_pinned: boolean;
  is_locked: boolean;
  views: number;
  likes: number;
}

export interface ForumComment {
  id: string;
  topic_id: string;
  author_name: string;
  content: string;
  created_at: string;
  likes: number;
}

export const forumCategories = [
  { id: 'all', name: 'Tüm Konular', icon: 'ri-chat-3-line', color: 'primary' },
  { id: 'ddos', name: 'DDoS & Ağ', icon: 'ri-radar-line', color: 'primary' },
  { id: 'exploit', name: 'Exploit & Zafiyet', icon: 'ri-bug-line', color: 'accent' },
  { id: 'tools', name: 'Araçlar & Scriptler', icon: 'ri-terminal-box-line', color: 'secondary' },
  { id: 'general', name: 'Genel Sohbet', icon: 'ri-message-2-line', color: 'primary' },
  { id: 'news', name: 'Haberler & Duyurular', icon: 'ri-newspaper-line', color: 'accent' },
];

export default function Forum() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [selectedTopic, setSelectedTopic] = useState<ForumTopic | null>(null);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin] = useState(() => {
    return sessionStorage.getItem('cybersim_admin') === 'true';
  });

  const fetchTopics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data, error: supabaseError } = await supabase
        .from('forum_topics')
        .select('*')
        .order('created_at', { ascending: false });

      if (supabaseError) throw supabaseError;
      setTopics(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    counts.all = topics.length;
    forumCategories.forEach((cat) => {
      if (cat.id !== 'all') {
        counts[cat.id] = topics.filter((t) => t.category === cat.id).length;
      }
    });
    return counts;
  }, [topics]);

  const filteredTopics = useMemo(() => {
    let result = topics;

    if (activeCategory !== 'all') {
      result = result.filter((t) => t.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.content.toLowerCase().includes(q) ||
          t.author_name.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'latest') {
      result = [...result].sort((a, b) => b.created_at.localeCompare(a.created_at));
    } else if (sortBy === 'popular') {
      result = [...result].sort((a, b) => b.views - a.views);
    } else if (sortBy === 'most-liked') {
      result = [...result].sort((a, b) => b.likes - a.likes);
    }

    return result;
  }, [topics, activeCategory, searchQuery, sortBy]);

  const handleSelectTopic = useCallback(async (topic: ForumTopic) => {
    setSelectedTopic(topic);
    try {
      await supabase
        .from('forum_topics')
        .update({ views: (topic.views || 0) + 1 })
        .eq('id', topic.id);
    } catch {
      // silent fail for view count
    }
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedTopic(null);
    fetchTopics();
  }, [fetchTopics]);

  const handleBackToDashboard = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const handleTopicCreated = useCallback(() => {
    fetchTopics();
  }, [fetchTopics]);

  const commentCount = useMemo(() => {
    return 0;
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background-50 overflow-hidden">
      {/* TopBar */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-background-200/70 bg-background-50/95 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleBackToDashboard}>
            <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-950/50 border border-primary-800/30">
              <i className="ri-shield-flash-line text-primary-400 text-lg"></i>
            </div>
            <div>
              <h1 className="terminal-text text-sm font-bold text-foreground-100">
                Cyper<span className="text-primary-400">Sim</span>
              </h1>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 ml-2 px-3 py-1 rounded-full bg-background-100 border border-background-200/70">
            <i className="ri-chat-3-line text-primary-400 text-xs"></i>
            <span className="terminal-text text-[10px] text-foreground-400 uppercase">Forum</span>
          </div>
          {isAdmin && (
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-accent-500/15 border border-accent-500/30">
              <div className="w-3.5 h-3.5 flex items-center justify-center">
                <i className="ri-vip-crown-line text-accent-400 text-xs"></i>
              </div>
              <span className="terminal-text text-[9px] text-accent-400 font-bold">ADMIN</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/profile')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-user-3-line text-foreground-500 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-foreground-400">Profil</span>
          </button>
          <button
            onClick={() => setShowNewTopic(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg terminal-text text-xs font-semibold bg-primary-500/15 text-primary-400 border border-primary-500/30 hover:bg-primary-500/25 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-add-line"></i>
            </div>
            <span className="hidden sm:inline">Yeni Konu</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        {!selectedTopic ? (
          <>
            <ForumSidebar
              categories={forumCategories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              topicCounts={categoryCounts}
              onBackToDashboard={handleBackToDashboard}
            />

            <div className="flex-1 flex flex-col min-w-0" style={{ minHeight: 0 }}>
              {/* Search & Sort Bar */}
              <div className="flex items-center gap-3 px-4 py-2.5 border-b border-background-200/70 bg-background-100/30">
                <div className="flex-1 relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
                    <i className="ri-search-line text-foreground-600 text-sm"></i>
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Konu ara..."
                    className="w-full bg-background-100 border border-background-300/60 rounded-lg pl-9 pr-4 py-2 text-xs text-foreground-300 placeholder:text-foreground-700 focus:outline-none focus:border-primary-800/50 terminal-text"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center hover:text-foreground-400 text-foreground-600 cursor-pointer"
                    >
                      <i className="ri-close-line text-sm"></i>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 px-1 py-1 rounded-full bg-background-100 border border-background-200/70">
                  {[
                    { key: 'latest', label: 'Yeni', icon: 'ri-time-line' },
                    { key: 'popular', label: 'Popüler', icon: 'ri-fire-line' },
                    { key: 'most-liked', label: 'Beğeni', icon: 'ri-heart-line' },
                  ].map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setSortBy(s.key)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full terminal-text text-[10px] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                        sortBy === s.key
                          ? 'bg-primary-950/60 text-primary-400'
                          : 'text-foreground-600 hover:text-foreground-400'
                      }`}
                    >
                      <div className="w-3.5 h-3.5 flex items-center justify-center">
                        <i className={s.icon}></i>
                      </div>
                      <span className="hidden sm:inline">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic List */}
              <div className="flex-1 overflow-y-auto p-4" style={{ minHeight: 0 }}>
                <TopicList
                  topics={filteredTopics}
                  activeCategory={activeCategory}
                  searchQuery={searchQuery}
                  sortBy={sortBy}
                  loading={loading}
                  error={error}
                  onSelectTopic={handleSelectTopic}
                  onRetry={fetchTopics}
                />
              </div>

              {/* Bottom Bar */}
              <div className="h-7 flex items-center px-4 border-t border-background-200/70 bg-background-100/30 text-[10px] terminal-text text-foreground-600 flex-shrink-0">
                <span>{topics.length} konu</span>
                <span className="mx-2">·</span>
                <span>{loading ? '...' : `${topics.length} yanıt`}</span>
                <span className="ml-auto">CyperSim Forum v1.0</span>
              </div>
            </div>
          </>
        ) : (
          <TopicDetail
            topic={selectedTopic}
            onBack={handleBackToList}
          />
        )}
      </div>

      {/* Scanline overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden opacity-[0.03]">
        <div className="scanline-effect absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/20 to-transparent h-1"></div>
      </div>

      {/* New Topic Modal */}
      <NewTopicModal
        isOpen={showNewTopic}
        onClose={() => setShowNewTopic(false)}
        onCreated={handleTopicCreated}
      />
    </div>
  );
}