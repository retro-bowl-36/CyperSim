import { useState, useRef } from 'react';

interface ProfileHeaderProps {
  username: string;
  avatarUrl: string;
  isPremium: boolean;
  isAdmin: boolean;
  memberSince: string;
  onAvatarChange: (url: string) => void;
  onUsernameChange: (name: string) => void;
}

export default function ProfileHeader({ username, avatarUrl, isPremium, isAdmin, memberSince, onAvatarChange, onUsernameChange }: ProfileHeaderProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState(username);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [imgError, setImgError] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const avatarOptions = [
    'https://readdy.ai/api/search-image?query=Cybernetic%20hacker%20portrait%20with%20digital%20mask%20and%20glowing%20green%20circuit%20patterns%20on%20dark%20background%2C%20futuristic%20cyberpunk%20style%2C%20neon%20green%20accents%2C%20sharp%20lighting%2C%20high%20contrast%2C%20clean%20composition&width=200&height=200&seq=profile-avatar-01&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Anonymous%20hacker%20silhouette%20with%20glowing%20green%20hood%20in%20dark%20environment%2C%20matrix%20style%20digital%20rain%20in%20background%2C%20mysterious%20cyberpunk%20aesthetic%2C%20neon%20green%20lighting%2C%20clean%20minimalist%20portrait%20composition&width=200&height=200&seq=profile-avatar-02&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Digital%20skull%20with%20green%20circuit%20board%20patterns%20and%20glowing%20eyes%20on%20pitch%20black%20background%2C%20cyberpunk%20hacker%20emblem%2C%20neon%20green%20accents%2C%20high%20tech%20design%2C%20sharp%20and%20clean%20illustration&width=200&height=200&seq=profile-avatar-03&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Futuristic%20cyborg%20eye%20with%20glowing%20green%20iris%20and%20metallic%20details%20on%20dark%20background%2C%20high%20tech%20cyberpunk%20design%2C%20clean%20minimalist%20style%2C%20neon%20green%20lighting%2C%20sharp%20focus&width=200&height=200&seq=profile-avatar-04&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Glitch%20effect%20hacker%20mask%20with%20fragmented%20digital%20pixels%20and%20green%20code%20lines%20on%20black%20background%2C%20cyberpunk%20aesthetic%2C%20clean%20composition%2C%20neon%20green%20accents%2C%20sharp%20digital%20art&width=200&height=200&seq=profile-avatar-05&orientation=squarish',
    'https://readdy.ai/api/search-image?query=Abstract%20geometric%20wolf%20head%20made%20of%20green%20circuit%20lines%20and%20digital%20nodes%20on%20dark%20background%2C%20minimalist%20cyberpunk%20logo%2C%20neon%20green%20lighting%2C%20clean%20sharp%20design&width=200&height=200&seq=profile-avatar-06&orientation=squarish',
  ];

  const handleSaveName = () => {
    if (editName.trim().length >= 2 && editName.trim().length <= 24) {
      onUsernameChange(editName.trim());
    }
    setIsEditingName(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSaveName();
    if (e.key === 'Escape') {
      setEditName(username);
      setIsEditingName(false);
    }
  };

  const activeAvatar = imgError ? avatarOptions[0] : avatarUrl;

  return (
    <div className="relative">
      {/* Banner */}
      <div className="h-40 bg-gradient-to-r from-primary-900/60 via-primary-500/20 to-primary-900/60 border-b border-background-200/70 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-full h-full" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, oklch(var(--primary-400) / 0.2) 2px, oklch(var(--primary-400) / 0.2) 4px)'
          }}></div>
        </div>
        <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse"></div>
          <span className="terminal-text text-[10px] text-primary-300 font-semibold">
            PROFILE_BANNER_V1
          </span>
        </div>
      </div>

      {/* Avatar + info - centered */}
      <div className="px-6 pb-4">
        <div className="flex items-center gap-4 -mt-10">
          {/* Avatar */}
          <div className="relative group flex-shrink-0">
            <div className="w-20 h-20 rounded-xl bg-primary-950/80 border-2 border-primary-500/40 overflow-hidden ring-4 ring-background-50 shadow-xl">
              <img
                src={activeAvatar}
                alt={username}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            </div>
            <button
              onClick={() => setShowAvatarPicker(!showAvatarPicker)}
              className="absolute inset-0 rounded-xl bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            >
              <div className="w-6 h-6 flex items-center justify-center">
                <i className="ri-camera-line text-white text-sm"></i>
              </div>
            </button>
          </div>

          {/* Username + badges */}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleSaveName}
                    className="bg-background-100 border border-primary-500/40 rounded-lg px-3 py-1.5 text-sm terminal-text text-foreground-100 focus:outline-none focus:border-primary-400 w-48"
                    maxLength={24}
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 cursor-pointer"
                  >
                    <i className="ri-check-line text-sm"></i>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="terminal-text text-lg font-bold text-foreground-100">{username}</h2>
                  <button
                    onClick={() => { setEditName(username); setIsEditingName(true); setTimeout(() => nameInputRef.current?.focus(), 50); }}
                    className="w-6 h-6 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                  >
                    <i className="ri-pencil-line text-xs"></i>
                  </button>
                  {isAdmin && (
                    <span className="px-2.5 py-1 rounded-md terminal-text text-[10px] font-bold bg-accent-500 text-foreground-950 whitespace-nowrap flex items-center gap-1 ml-1">
                      <i className="ri-vip-crown-line text-xs"></i>
                      ADMIN
                    </span>
                  )}
                  {isPremium && !isAdmin && (
                    <span className="px-2.5 py-1 rounded-md terminal-text text-[10px] font-bold bg-accent-500 text-foreground-950 whitespace-nowrap flex items-center gap-1 ml-1">
                      <i className="ri-vip-crown-line text-xs"></i>
                      PREMIUM
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 mt-1">
              <span className="terminal-text text-[11px] text-foreground-500 flex items-center gap-1">
                <i className="ri-calendar-line text-foreground-600"></i>
                Üyelik: {memberSince}
              </span>
              <span className="terminal-text text-[11px] text-foreground-500 flex items-center gap-1">
                <i className="ri-shield-check-line text-foreground-600"></i>
                {isPremium ? 'Premium Üye' : 'Standart Üye'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Avatar picker popup */}
      {showAvatarPicker && (
        <div className="absolute top-40 left-6 z-30 p-3 bg-background-100 border border-background-300/60 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="terminal-text text-[10px] text-foreground-400 uppercase font-semibold">Avatar Seç</span>
            <button
              onClick={() => setShowAvatarPicker(false)}
              className="w-5 h-5 flex items-center justify-center rounded text-foreground-600 hover:text-foreground-400 cursor-pointer"
            >
              <i className="ri-close-line text-xs"></i>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {avatarOptions.map((url, i) => (
              <button
                key={i}
                onClick={() => { onAvatarChange(url); setShowAvatarPicker(false); setImgError(false); }}
                className="w-14 h-14 rounded-lg overflow-hidden border-2 border-transparent hover:border-primary-400 cursor-pointer transition-all"
              >
                <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}