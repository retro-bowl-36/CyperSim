import { useState, useCallback, useEffect } from 'react';
import { createProfileIfMissing, saveCurrentProfile, type ProfileData } from '@/utils/profile';
import { updateLastActive } from '@/utils/activity';
import ProfileHeader from './components/ProfileHeader';
import ProfileStats from './components/ProfileStats';
import ProfileEdit from './components/ProfileEdit';

const loadProfile = (): ProfileData => createProfileIfMissing();

const loadAttackHistory = (): { date: string; target: string; duration: string; mode: string }[] => {
  const stored = localStorage.getItem('cybersim_attack_history');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
};

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData>(loadProfile);
  const [attackHistory] = useState(loadAttackHistory);
  const [activeTab, setActiveTab] = useState<'stats' | 'edit'>('stats');

  const isPremium = sessionStorage.getItem('cybersim_premium') === 'true';
  const isAdmin = sessionStorage.getItem('cybersim_admin') === 'true';

  // Activity heartbeat: update last_active every 60s while on page
  useEffect(() => {
    const code = sessionStorage.getItem('cybersim_code');
    if (!code) return;
    updateLastActive(code);
    const interval = setInterval(() => {
      updateLastActive(code);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const totalAttacks = attackHistory.length;
  const totalScore = attackHistory.reduce((sum, a) => sum + parseInt(a.duration) * 10, totalAttacks * 50);

  const saveProfile = useCallback((updated: ProfileData) => {
    setProfile(updated);
    saveCurrentProfile(updated);
  }, []);

  const handleUsernameChange = useCallback((username: string) => {
    saveProfile({ ...profile, username });
  }, [profile, saveProfile]);

  const handleAvatarChange = useCallback((avatarUrl: string) => {
    saveProfile({ ...profile, avatarUrl });
  }, [profile, saveProfile]);

  const handleBioChange = useCallback((bio: string) => {
    saveProfile({ ...profile, bio });
  }, [profile, saveProfile]);

  return (
    <div className="h-screen flex flex-col bg-background-50 overflow-hidden">
      {/* TopBar */}
      <header className="h-14 flex items-center justify-between px-6 border-b border-background-200/70 bg-background-50/95 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.REACT_APP_NAVIGATE?.('/')}>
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
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-user-settings-line text-primary-400 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-foreground-400 uppercase">Profil Yönetimi</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <span className="px-2.5 py-1 rounded-md terminal-text text-[10px] font-bold bg-accent-500 text-foreground-950 whitespace-nowrap flex items-center gap-1">
              <i className="ri-vip-crown-line text-xs"></i>
              ADMIN
            </span>
          )}
          <button
            onClick={() => window.REACT_APP_NAVIGATE?.('/admin')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500/15 border border-accent-500/30 hover:bg-accent-500/25 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-admin-line text-accent-400 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-accent-400">Panel</span>
          </button>
          <button
            onClick={() => window.REACT_APP_NAVIGATE?.('/forum')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-chat-3-line text-foreground-500 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-foreground-400">Forum</span>
          </button>
        </div>
      </header>

      {/* Profile Header */}
      <div className="flex-shrink-0">
        <ProfileHeader
          username={profile.username}
          avatarUrl={profile.avatarUrl}
          isPremium={isPremium}
          isAdmin={isAdmin}
          memberSince={profile.createdAt}
          onAvatarChange={handleAvatarChange}
          onUsernameChange={handleUsernameChange}
        />
      </div>

      {/* Tab Switcher */}
      <div className="flex-shrink-0 px-6 py-2 border-b border-background-200/70 bg-background-100/30">
        <div className="inline-flex items-center gap-1 px-1 py-1 rounded-full bg-background-100 border border-background-200/70">
          {[
            { key: 'stats' as const, label: 'İstatistikler', icon: 'ri-bar-chart-line' },
            { key: 'edit' as const, label: 'Profili Düzenle', icon: 'ri-user-settings-line' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full terminal-text text-xs transition-all duration-200 cursor-pointer whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-primary-950/60 text-primary-400'
                  : 'text-foreground-600 hover:text-foreground-400'
              }`}
            >
              <div className="w-3.5 h-3.5 flex items-center justify-center">
                <i className={tab.icon}></i>
              </div>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4" style={{ minHeight: 0 }}>
        {activeTab === 'stats' ? (
          <ProfileStats
            totalAttacks={totalAttacks}
            totalScore={totalScore}
            premium={isPremium}
            attackHistory={attackHistory}
          />
        ) : (
          <ProfileEdit
            username={profile.username}
            bio={profile.bio}
            onUsernameChange={handleUsernameChange}
            onBioChange={handleBioChange}
          />
        )}
      </div>

      {/* Bottom Bar */}
      <div className="h-7 flex items-center px-4 border-t border-background-200/70 bg-background-100/30 text-[10px] terminal-text text-foreground-600 flex-shrink-0">
        <span>UID: {profile.username}</span>
        <span className="mx-2">·</span>
        <span>Saldo: {totalScore.toLocaleString()} XP</span>
        <span className="ml-auto">CyperSim Profile v1.0</span>
      </div>

      {/* Scanline overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden opacity-[0.03]">
        <div className="scanline-effect absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/20 to-transparent h-1"></div>
      </div>
    </div>
  );
}