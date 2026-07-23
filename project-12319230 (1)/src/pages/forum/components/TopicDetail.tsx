import { useState, useEffect, useCallback } from 'react';
import { getCurrentUsername } from '@/utils/profile';
import type { ForumTopic, ForumComment } from '@/pages/forum/page';
import { supabase } from '@/hooks/useSupabase';

interface TopicDetailProps {
  topic: ForumTopic;
  onBack: () => void;
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' +
      d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}

export default function TopicDetail({ topic, onBack }: TopicDetailProps) {
  const [replyText, setReplyText] = useState('');
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [likedComments, setLikedComments] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('cybersim_liked_comments');
      return new Set(stored ? JSON.parse(stored) : []);
    } catch {
      return new Set();
    }
  });
  const authorName = getCurrentUsername();

  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('forum_comments')
        .select('*')
        .eq('topic_id', topic.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data || []);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [topic.id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const toggleLike = (commentId: string) => {
    setLikedComments((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      localStorage.setItem('cybersim_liked_comments', JSON.stringify([...next]));
      return next;
    });
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('forum_comments')
        .insert({
          topic_id: topic.id,
          author_name: authorName,
          content: replyText.trim(),
        });

      if (error) throw error;

      setReplyText('');
      fetchComments();
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  const CommentCard = ({ comment }: { comment: ForumComment }) => (
    <div className="p-4 rounded-lg border border-background-200/70 bg-background-100/50 transition-all duration-200">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-md bg-background-200 border border-background-300/60">
          <span className="terminal-text text-xs font-bold text-foreground-400">
            {(comment.author_name || 'A')[0].toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="terminal-text text-xs font-semibold text-foreground-300">{comment.author_name || 'Anonim'}</span>
            <span className="text-[10px] text-foreground-600">{formatDate(comment.created_at)}</span>
          </div>
          <p className="text-xs text-foreground-400 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => toggleLike(comment.id)}
              className="flex items-center gap-1 text-[10px] text-foreground-600 hover:text-accent-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <i className={`${likedComments.has(comment.id) ? 'ri-heart-fill text-accent-400' : 'ri-heart-line'} text-[10px]`}></i>
              </div>
              <span>{(comment.likes || 0) + (likedComments.has(comment.id) ? 1 : 0)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const initial = (topic.author_name || 'A')[0].toUpperCase();

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden" style={{ minHeight: 0 }}>
      {/* Topic Header */}
      <div className="px-6 py-4 border-b border-background-200/70 bg-background-100/30">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-foreground-500 hover:text-primary-400 transition-colors mb-3 cursor-pointer"
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-arrow-left-line text-sm"></i>
          </div>
          <span className="terminal-text">Foruma Dön</span>
        </button>

        <div className="flex items-center gap-2 mb-2 flex-wrap">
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
        </div>

        <h2 className="terminal-text text-lg font-bold text-foreground-100 mb-3">{topic.title}</h2>

        <div className="flex items-center gap-4 text-[10px] text-foreground-600 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-950/50 border border-primary-800/30">
              <span className="terminal-text text-[10px] text-primary-400 font-bold">{initial}</span>
            </div>
            <span className="terminal-text text-foreground-400">{topic.author_name || 'Anonim'}</span>
          </div>
          <span>{formatDate(topic.created_at)}</span>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-eye-line text-[10px]"></i>
            </div>
            <span>{(topic.views || 0).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-chat-1-line text-[10px]"></i>
            </div>
            <span>{comments.length} yanıt</span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        {/* Original Post */}
        <div className="p-6 border-b border-background-200/70">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-md bg-primary-950/60 border border-primary-700/50">
              <span className="terminal-text text-sm text-primary-400 font-bold">{initial}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="terminal-text text-sm font-semibold text-primary-400">{topic.author_name || 'Anonim'}</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] terminal-text bg-primary-950/60 text-primary-400 border border-primary-800/30 whitespace-nowrap">OP</span>
              </div>
              <div className="text-sm text-foreground-300 leading-relaxed whitespace-pre-wrap">
                {topic.content}
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div className="p-6">
          <h3 className="terminal-text text-xs text-foreground-400 uppercase tracking-wider mb-4">
            Yanıtlar ({comments.length})
          </h3>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <i className="ri-loader-4-line text-primary-400 text-xl animate-spin"></i>
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-3">
              {comments.map((comment) => (
                <CommentCard key={comment.id} comment={comment} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-background-100 border border-background-200/70 mb-3">
                <i className="ri-chat-1-line text-foreground-500 text-xl"></i>
              </div>
              <p className="terminal-text text-xs text-foreground-500">Henüz yanıt yok. İlk yanıtı sen yaz!</p>
            </div>
          )}
        </div>
      </div>

      {/* Reply Form */}
      {!topic.is_locked && (
        <div className="px-6 py-4 border-t border-background-200/70 bg-background-100/30">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-md bg-background-200 border border-background-300/60">
              <i className="ri-user-line text-foreground-500 text-sm"></i>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="terminal-text text-xs font-semibold text-foreground-300">{authorName}</span>
              </div>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Yanıtını yaz..."
                maxLength={500}
                rows={3}
                className="w-full bg-background-100 border border-background-300/60 rounded-lg p-3 text-xs text-foreground-300 placeholder:text-foreground-700 resize-none focus:outline-none focus:border-primary-800/50 focus:ring-1 focus:ring-primary-800/30 transition-colors terminal-text"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-foreground-600">{replyText.length}/500</span>
                <button
                  onClick={handleSubmitReply}
                  disabled={!replyText.trim() || submitting}
                  className={`px-4 py-1.5 rounded-lg terminal-text text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    replyText.trim() && !submitting
                      ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30 hover:bg-primary-500/25'
                      : 'bg-background-200 text-foreground-600 border border-background-300/60 cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {submitting ? (
                      <>
                        <i className="ri-loader-4-line animate-spin text-xs"></i>
                        Gönderiliyor...
                      </>
                    ) : (
                      <>
                        <i className="ri-send-plane-line text-xs"></i>
                        Gönder
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}