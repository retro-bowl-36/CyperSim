import { useState } from 'react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  targetUrl: string;
  durationLabel: string;
}

const terms = [
  'Bu işlem, hedef sisteme dağıtık hizmet engelleme (DDoS) saldırısı başlatacaktır. Hedefin bant genişliği ve kaynakları kasıtlı olarak tüketilecektir.',
  'Gerçekleştirilen saldırı, hedef sunucunun hizmet veremez hale gelmesine, kullanıcı verilerinin zarar görmesine ve ticari kayıplara yol açabilir.',
  'Hedef sistem sahibinin bilgisi ve açık izni olmadan gerçekleştirilen saldırılar, 5237 sayılı Türk Ceza Kanunu ve ilgili uluslararası mevzuat kapsamında ağır suç teşkil eder.',
  'Yasadışı saldırı faaliyetlerinden doğan tüm hukuki, mali ve cezai sorumluluk tamamen işlemi başlatan kullanıcıya aittir. Platform bu eylemlerden sorumlu tutulamaz.',
  'Güvenlik güçleri ve internet servis sağlayıcıları (ISP) saldırı kaynaklarını izleyebilir ve IP adresiniz üzerinden hukuki işlem başlatabilir.',
  'Hedef olarak girilen domain/IP adresi geçerli ve erişilebilir olmalıdır. Saldırı başlatılmadan önce hedef doğrulama prosedürü uygulanacaktır.',
  'Saldırı başlatıldıktan sonra süre dolana kadar veya manuel durdurulana kadar durdurulamaz. İşlemi onaylamadan önce iki kere düşünün.',
];

export default function TermsModal({ isOpen, onClose, onAccept, targetUrl, durationLabel }: TermsModalProps) {
  const [checked, setChecked] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg mx-4 bg-background-50 border border-background-200/70 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-background-200/70 flex-shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 flex items-center justify-center rounded bg-red-950/50 border border-red-800/30">
              <i className="ri-shield-check-line text-red-400 text-sm"></i>
            </div>
            <h2 className="terminal-text text-sm font-bold text-foreground-100">Saldırı Onayı ve Yasal Uyarı</h2>
          </div>
          <p className="terminal-text text-xs text-foreground-500 mt-1 pl-8">
            Hedef: <span className="text-red-400 font-semibold">{targetUrl || 'Bilinmiyor'}</span> · Süre: <span className="text-primary-400">{durationLabel}</span>
          </p>
        </div>

        {/* Scrollable Terms Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          <div className="rounded-lg border border-red-500/30 bg-red-950/20 p-3">
            <p className="terminal-text text-[11px] text-red-400 leading-relaxed font-semibold">
              <i className="ri-alarm-warning-line mr-1"></i>
              UYARI: Aşağıdaki onay adımını tamamlamadan saldırı başlatılamaz. Bu işlem geri alınamaz ve ciddi hukuki sonuçlar doğurabilir.
            </p>
          </div>

          {terms.map((term, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="w-5 h-5 flex items-center justify-center rounded-full bg-background-100 border border-background-200 flex-shrink-0 mt-0.5">
                <span className="terminal-text text-[10px] text-foreground-500">{idx + 1}</span>
              </div>
              <p className="terminal-text text-xs text-foreground-400 leading-relaxed">{term}</p>
            </div>
          ))}

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 rounded border border-red-400/50 bg-background-100 peer-checked:bg-red-500 peer-checked:border-red-500 transition-all flex items-center justify-center">
                  <i className="ri-check-line text-background-50 text-xs opacity-0 peer-checked:opacity-100"></i>
                </div>
              </div>
              <span className="terminal-text text-xs text-foreground-500 group-hover:text-foreground-400 transition-colors">
                Yukarıdaki yasal uyarıları okudum, anladım ve bu saldırıyı gerçekleştirmekten doğan tüm sorumluluğu üstleniyorum.
              </span>
            </label>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 py-4 border-t border-background-200/70 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-background-300 text-xs terminal-text text-foreground-500 hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            Vazgeç ve Kapat
          </button>
          <button
            onClick={onAccept}
            disabled={!checked}
            className={`px-4 py-2 rounded-lg text-xs terminal-text font-semibold transition-all whitespace-nowrap ${
              checked
                ? 'bg-red-500 text-background-50 hover:bg-red-600 cursor-pointer'
                : 'bg-background-200 text-foreground-600 cursor-not-allowed'
            }`}
          >
            Sorumluluğu Kabul Et ve Saldırı Başlat
          </button>
        </div>
      </div>
    </div>
  );
}