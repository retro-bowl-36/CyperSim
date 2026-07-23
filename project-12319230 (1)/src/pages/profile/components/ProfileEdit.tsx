import { useState, useEffect } from 'react';

interface ProfileEditProps {
  username: string;
  bio: string;
  onUsernameChange: (name: string) => void;
  onBioChange: (bio: string) => void;
}

const loadPreference = (key: string, fallback: boolean): boolean => {
  const stored = localStorage.getItem(key);
  if (stored === null) return fallback;
  return stored === 'true';
};

export default function ProfileEdit({ username, bio, onUsernameChange, onBioChange }: ProfileEditProps) {
  const [editBio, setEditBio] = useState(bio);
  const [editName, setEditName] = useState(username);
  const [isSaved, setIsSaved] = useState(false);
  const [nameError, setNameError] = useState('');
  const [notificationsOn, setNotificationsOn] = useState(() => loadPreference('cybersim_notifications', true));
  const [privacyPublic, setPrivacyPublic] = useState(() => loadPreference('cybersim_privacy_public', false));

  useEffect(() => {
    setEditName(username);
  }, [username]);

  useEffect(() => {
    localStorage.setItem('cybersim_notifications', String(notificationsOn));
  }, [notificationsOn]);

  useEffect(() => {
    localStorage.setItem('cybersim_privacy_public', String(privacyPublic));
  }, [privacyPublic]);

  const validateName = (name: string): boolean => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Kullanıcı adı en az 2 karakter olmalı');
      return false;
    }
    if (trimmed.length > 24) {
      setNameError('Kullanıcı adı en fazla 24 karakter olabilir');
      return false;
    }
    if (!/^[a-zA-Z0-9ğüşıöçĞÜŞİÖÇ_.-]+$/.test(trimmed)) {
      setNameError('Geçersiz karakter içeriyor');
      return false;
    }
    setNameError('');
    return true;
  };

  const handleSave = () => {
    const nameValid = validateName(editName);
    if (!nameValid) return;

    onUsernameChange(editName.trim());
    onBioChange(editBio);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Username */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-user-line text-foreground-500"></i>
          </div>
          Kullanıcı Adı
        </h4>
        <input
          type="text"
          value={editName}
          onChange={(e) => {
            setEditName(e.target.value);
            if (nameError) validateName(e.target.value);
          }}
          placeholder="Kullanıcı adınızı girin..."
          className={`w-full bg-background-50 border rounded-lg px-3 py-2.5 text-sm text-foreground-100 placeholder:text-foreground-700 focus:outline-none terminal-text ${
            nameError ? 'border-red-500/50 focus:border-red-400' : 'border-background-300/60 focus:border-primary-500/50'
          }`}
          maxLength={24}
        />
        {nameError ? (
          <span className="terminal-text text-[10px] text-red-400 mt-1 block">{nameError}</span>
        ) : (
          <span className="terminal-text text-[10px] text-foreground-600 mt-1 block">2-24 karakter, özel karakterler: _ . -</span>
        )}
      </div>

      {/* Bio */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-user-voice-line text-foreground-500"></i>
          </div>
          Hakkımda
        </h4>
        <textarea
          value={editBio}
          onChange={(e) => setEditBio(e.target.value)}
          placeholder="Kendinden bahset... Hangi alanlarda uzmansın? Ne tür operasyonlar yapıyorsun?"
          className="w-full bg-background-50 border border-background-300/60 rounded-lg px-3 py-2.5 text-xs text-foreground-300 placeholder:text-foreground-700 focus:outline-none focus:border-primary-500/50 terminal-text resize-none h-28 leading-relaxed"
          maxLength={300}
        />
        <div className="flex items-center justify-between mt-2">
          <span className="terminal-text text-[10px] text-foreground-600">{editBio.length}/300</span>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg terminal-text text-xs font-semibold border transition-all duration-200 cursor-pointer whitespace-nowrap ${
              isSaved
                ? 'bg-primary-500/20 text-primary-400 border-primary-500/40'
                : 'bg-primary-500/15 text-primary-400 border-primary-500/30 hover:bg-primary-500/25'
            }`}
          >
            <div className="w-3.5 h-3.5 flex items-center justify-center">
              <i className={`${isSaved ? 'ri-check-line' : 'ri-save-line'} text-xs`}></i>
            </div>
            {isSaved ? 'Kaydedildi' : 'Kaydet'}
          </button>
        </div>
      </div>

      {/* Account settings */}
      <div className="p-4 bg-background-100 border border-background-200/70 rounded-lg">
        <h4 className="terminal-text text-xs text-foreground-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-settings-3-line text-foreground-500"></i>
          </div>
          Hesap Ayarları
        </h4>

        <div className="space-y-1">
          {/* Theme */}
          <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-background-200/20 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-500/10 border border-primary-500/20">
                <i className="ri-moon-line text-primary-400 text-sm"></i>
              </div>
              <div>
                <span className="terminal-text text-xs text-foreground-300 block">Tema</span>
                <span className="terminal-text text-[10px] text-foreground-600">Karanlık tema varsayılan</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md terminal-text text-[10px] font-semibold bg-primary-500/15 text-primary-400 border border-primary-500/30 whitespace-nowrap">
              Dark Mode
            </span>
          </div>

          <div className="border-t border-background-200/50 mx-3"></div>

          {/* Notification */}
          <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-background-200/20 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-md bg-accent-500/10 border border-accent-500/20">
                <i className="ri-notification-3-line text-accent-400 text-sm"></i>
              </div>
              <div>
                <span className="terminal-text text-xs text-foreground-300 block">Bildirimler</span>
                <span className="terminal-text text-[10px] text-foreground-600">Operasyon tamamlandığında bildirim al</span>
              </div>
            </div>
            <button
              onClick={() => setNotificationsOn(!notificationsOn)}
              className={`w-9 h-5 rounded-full border flex items-center px-0.5 cursor-pointer transition-all duration-200 ${
                notificationsOn
                  ? 'bg-primary-500/30 border-primary-500/40'
                  : 'bg-background-300 border-background-400'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full shadow-sm transition-all duration-200 ${
                notificationsOn ? 'bg-primary-400 ml-auto' : 'bg-foreground-500'
              }`}></div>
            </button>
          </div>

          <div className="border-t border-background-200/50 mx-3"></div>

          {/* Language */}
          <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-background-200/20 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-md bg-secondary-500/10 border border-secondary-500/20">
                <i className="ri-global-line text-secondary-400 text-sm"></i>
              </div>
              <div>
                <span className="terminal-text text-xs text-foreground-300 block">Dil</span>
                <span className="terminal-text text-[10px] text-foreground-600">Arayüz dili</span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md terminal-text text-[10px] font-semibold bg-secondary-500/15 text-secondary-400 border border-secondary-500/30 whitespace-nowrap">
              Türkçe
            </span>
          </div>

          <div className="border-t border-background-200/50 mx-3"></div>

          {/* Privacy */}
          <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-background-200/20 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-md bg-foreground-500/10 border border-foreground-500/20">
                <i className="ri-eye-line text-foreground-500 text-sm"></i>
              </div>
              <div>
                <span className="terminal-text text-xs text-foreground-300 block">Gizlilik</span>
                <span className="terminal-text text-[10px] text-foreground-600">Profilin herkese açık olsun</span>
              </div>
            </div>
            <button
              onClick={() => setPrivacyPublic(!privacyPublic)}
              className={`w-9 h-5 rounded-full border flex items-center px-0.5 cursor-pointer transition-all duration-200 ${
                privacyPublic
                  ? 'bg-primary-500/30 border-primary-500/40'
                  : 'bg-background-300 border-background-400'
              }`}
            >
              <div className={`w-3.5 h-3.5 rounded-full shadow-sm transition-all duration-200 ${
                privacyPublic ? 'bg-primary-400 ml-auto' : 'bg-foreground-500'
              }`}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="p-4 bg-background-100 border border-red-500/20 rounded-lg">
        <h4 className="terminal-text text-xs text-red-400 uppercase mb-3 flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <i className="ri-error-warning-line text-red-400"></i>
          </div>
          Tehlike Bölgesi
        </h4>
        <p className="terminal-text text-[11px] text-foreground-600 mb-3 leading-relaxed">
          Bu işlem geri alınamaz. Tüm profil verilerin ve saldırı kayıtların silinecek.
        </p>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg terminal-text text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20 transition-all duration-200 cursor-pointer whitespace-nowrap">
          <div className="w-3.5 h-3.5 flex items-center justify-center">
            <i className="ri-delete-bin-line text-xs"></i>
          </div>
          Profili Sıfırla
        </button>
      </div>
    </div>
  );
}