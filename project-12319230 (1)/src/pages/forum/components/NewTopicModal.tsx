import { useState } from 'react';
import { getCurrentUsername } from '@/utils/profile';
import { supabase } from '@/hooks/useSupabase';

interface NewTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const categories = [
  { id: 'ddos', name: 'DDoS & Ağ' },
  { id: 'exploit', name: 'Exploit & Zafiyet' },
  { id: 'tools', name: 'Araçlar & Scriptler' },
  { id: 'general', name: 'Genel Sohbet' },
  { id: 'news', name: 'Haberler & Duyurular' },
];

export default function NewTopicModal({ isOpen, onClose, onCreated }: NewTopicModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const authorName = getCurrentUsername();

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || submitting) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('forum_topics')
        .insert({
          title: title.trim(),
          content: content.trim(),
          category,
          author_name: authorName,
        });

      if (error) throw error;

      setTitle('');
      setContent('');
      setCategory('general');
      onCreated();
      onClose();
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg mx-4 bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-background-200/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-950/50 border border-primary-800/30">
              <i className="ri-add-line text-primary-400 text-sm"></i>
            </div>
            <h3 className="terminal-text text-sm font-bold text-foreground-200">Yeni Konu Aç</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-background-100 transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-foreground-500"></i>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background-100 border border-background-200/70">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-user-line text-foreground-500 text-xs"></i>
            </div>
            <span className="terminal-text text-xs text-foreground-400">Gönderen:</span>
            <span className="terminal-text text-xs font-semibold text-foreground-300">{authorName}</span>
          </div>

          <div>
            <label className="block terminal-text text-[10px] text-foreground-500 uppercase mb-1.5">Kategori</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-background-100 border border-background-300/60 rounded-lg px-3 py-2 text-xs text-foreground-300 appearance-none cursor-pointer focus:outline-none focus:border-primary-800/50 terminal-text"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none">
                <i className="ri-arrow-down-s-line text-foreground-500 text-xs"></i>
              </div>
            </div>
          </div>

          <div>
            <label className="block terminal-text text-[10px] text-foreground-500 uppercase mb-1.5">Başlık</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Konu başlığı..."
              maxLength={120}
              className="w-full bg-background-100 border border-background-300/60 rounded-lg px-3 py-2 text-xs text-foreground-300 placeholder:text-foreground-700 focus:outline-none focus:border-primary-800/50 terminal-text"
            />
          </div>

          <div>
            <label className="block terminal-text text-[10px] text-foreground-500 uppercase mb-1.5">İçerik</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Konu içeriğini yaz..."
              maxLength={500}
              rows={6}
              className="w-full bg-background-100 border border-background-300/60 rounded-lg p-3 text-xs text-foreground-300 placeholder:text-foreground-700 resize-none focus:outline-none focus:border-primary-800/50 terminal-text"
            />
            <span className="block text-[10px] text-foreground-600 mt-1">{content.length}/500</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-background-200/70 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg terminal-text text-xs text-foreground-500 hover:text-foreground-300 hover:bg-background-100 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            İptal
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || submitting}
            className={`px-5 py-2 rounded-lg terminal-text text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
              title.trim() && content.trim() && !submitting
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
                  Konu Aç
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}