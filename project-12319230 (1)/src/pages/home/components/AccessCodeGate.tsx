import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/hooks/useSupabase';
import { verifyAccessCode, isPremiumCode, isAdminCode } from '@/mocks/accessCodes';

const GROUP_COUNT = 4;
const GROUP_LENGTH = 4;

export default function AccessCodeGate({
  onUnlock,
}: {
  onUnlock: (code: string, isPremium: boolean, isAdmin: boolean) => void;
}) {
  const [groups, setGroups] = useState<string[]>(Array(GROUP_COUNT).fill(''));
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      const upper = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, GROUP_LENGTH);
      const next = [...groups];
      next[index] = upper;
      setGroups(next);
      setError('');

      // Auto-focus next input when full
      if (upper.length === GROUP_LENGTH && index < GROUP_COUNT - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [groups]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !groups[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
      if (e.key === 'Enter') {
        handleVerify();
      }
    },
    [groups]
  );

  const handlePaste = useCallback(
    (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      const parts = pasted.split('-');
      if (parts.length === GROUP_COUNT) {
        const next = parts.map((p) => p.slice(0, GROUP_LENGTH));
        setGroups(next);
        inputRefs.current[GROUP_COUNT - 1]?.focus();
      } else {
        // Try to fill from current index
        const clean = pasted.replace(/-/g, '');
        const next = [...groups];
        let pos = 0;
        for (let i = index; i < GROUP_COUNT && pos < clean.length; i++) {
          const chunk = clean.slice(pos, pos + GROUP_LENGTH);
          next[i] = chunk;
          pos += GROUP_LENGTH;
        }
        setGroups(next);
        const lastFilled = Math.min(index + Math.ceil(clean.length / GROUP_LENGTH), GROUP_COUNT - 1);
        inputRefs.current[lastFilled]?.focus();
      }
      setError('');
    },
    [groups]
  );

  const handleVerify = useCallback(() => {
    const fullCode = groups.join('-');
    if (groups.some((g) => g.length !== GROUP_LENGTH)) {
      setError('Tüm alanları doldurun');
      return;
    }
    setIsVerifying(true);
    setTimeout(() => {
      if (verifyAccessCode(fullCode)) {
        setError('');
        // Update last_active in Supabase
        const today = new Date().toLocaleDateString('tr-TR');
        supabase.from('cybersim_members').update({ last_active: today }).eq('code', fullCode).then(() => {
          // ignore errors
        });
        onUnlock(fullCode, isPremiumCode(fullCode), isAdminCode(fullCode));
      } else {
        setError('Geçersiz erişim kodu');
        setGroups(Array(GROUP_COUNT).fill(''));
        inputRefs.current[0]?.focus();
      }
      setIsVerifying(false);
    }, 500);
  }, [groups, onUnlock]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
      <div className="w-full max-w-md px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
            <i className="ri-shield-keyhole-line text-3xl text-primary-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
            Erişim Kodu Gerekli
          </h1>
          <p className="text-sm text-foreground-400">
            Devam etmek için geçerli 16 haneli erişim kodunu girin
          </p>
        </div>

        {/* Code Inputs */}
        <div className="flex items-center gap-3 justify-center mb-6">
          {groups.map((group, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                value={group}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={(e) => handlePaste(i, e)}
                maxLength={GROUP_LENGTH}
                className="w-20 h-16 text-center text-xl font-mono font-bold tracking-widest bg-neutral-900 border-2 border-neutral-700 rounded-lg text-white placeholder:text-neutral-600 focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="XXXX"
                autoComplete="off"
                spellCheck={false}
              />
              {i < GROUP_COUNT - 1 && (
                <span className="text-neutral-500 font-bold text-xl">-</span>
              )}
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-center gap-2 mb-4 text-red-400 text-sm">
            <i className="ri-error-warning-line" />
            <span>{error}</span>
          </div>
        )}

        {/* Verify Button */}
        <div className="text-center">
          <button
            onClick={handleVerify}
            disabled={isVerifying || groups.some((g) => g.length !== GROUP_LENGTH)}
            className="px-8 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {isVerifying ? (
              <span className="flex items-center gap-2">
                <i className="ri-loader-4-line animate-spin" />
                Doğrulanıyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <i className="ri-login-box-line" />
                Giriş Yap
              </span>
            )}
          </button>
        </div>

        {/* Footer hint */}
        <div className="mt-8 text-center">
          <p className="text-[10px] text-neutral-600 font-mono">
            CyperSim v1.0 | Yetkili Erişim Sistemi
          </p>
        </div>
      </div>
    </div>
  );
}