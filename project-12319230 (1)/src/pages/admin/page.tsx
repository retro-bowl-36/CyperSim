import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/hooks/useSupabase';
import { formatRelativeTime, isOnline } from '@/utils/activity';

interface Member {
  id: string;
  username: string;
  code: string;
  role: 'admin' | 'premium' | 'standard';
  status: 'active' | 'banned';
  join_date: string;
  last_active: string;
  attacks_count: number;
  total_duration: number;
  bio: string;
  total_score: number;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}s ${m}dk`;
  return `${m}dk`;
}

function maskCode(code: string): string {
  const parts = code.split('-');
  return parts.map((p, i) => (i < 2 ? 'XXXX' : p)).join('-');
}

const roleBadge = (role: Member['role']) => {
  switch (role) {
    case 'admin':
      return { label: 'Yönetici', icon: 'ri-vip-crown-line', cls: 'bg-accent-500/20 text-accent-400 border-accent-500/30' };
    case 'premium':
      return { label: 'Premium', icon: 'ri-vip-diamond-line', cls: 'bg-primary-500/20 text-primary-400 border-primary-500/30' };
    default:
      return { label: 'Standart', icon: 'ri-user-line', cls: 'bg-foreground-500/15 text-foreground-400 border-foreground-500/20' };
  }
};

export default function AdminPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'premium' | 'standard'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'banned'>('all');
  const [search, setSearch] = useState('');
  const [showConfirmBan, setShowConfirmBan] = useState<{ code: string; action: 'ban' | 'unban' } | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [editingRole, setEditingRole] = useState(false);
  const [editRoleValue, setEditRoleValue] = useState<Member['role']>('standard');
  const [showConfirmRole, setShowConfirmRole] = useState<{ code: string; newRole: Member['role']; currentRole: Member['role'] } | null>(null);
  const [tick, setTick] = useState(0);

  const isAdmin = sessionStorage.getItem('cybersim_admin') === 'true';

  // Refresh relative times every 30s
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real members from Supabase + attack stats
  useEffect(() => {
    let cancelled = false;
    async function fetchMembers() {
      setLoading(true);
      setError(null);
      try {
        const { data: membersData, error: membersError } = await supabase
          .from('cybersim_members')
          .select('*')
          .order('created_at', { ascending: true });
        if (cancelled) return;
        if (membersError) throw membersError;

        // Fetch real attack stats from attack_sessions
        const { data: attacksData, error: attacksError } = await supabase
          .from('attack_sessions')
          .select('code, duration');
        if (cancelled) return;
        if (attacksError) throw attacksError;

        // Aggregate attack stats by code
        const attackStats: Record<string, { attacks_count: number; total_duration: number }> = {};
        (attacksData || []).forEach((a) => {
          const c = a.code;
          if (!c) return;
          if (!attackStats[c]) attackStats[c] = { attacks_count: 0, total_duration: 0 };
          attackStats[c].attacks_count += 1;
          attackStats[c].total_duration += a.duration || 0;
        });

        // Merge real stats into members
        const mergedMembers = ((membersData as Member[]) || []).map((m) => {
          const stats = attackStats[m.code];
          if (stats) {
            return {
              ...m,
              attacks_count: stats.attacks_count,
              total_duration: stats.total_duration,
            };
          }
          return { ...m, attacks_count: 0, total_duration: 0 };
        });

        setMembers(mergedMembers);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMembers();
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => {
    const total = members.length;
    const active = members.filter((m) => m.status === 'active').length;
    const banned = members.filter((m) => m.status === 'banned').length;
    const premium = members.filter((m) => m.role === 'premium').length;
    const admins = members.filter((m) => m.role === 'admin').length;
    const standard = members.filter((m) => m.role === 'standard').length;
    const onlineNow = members.filter((m) => isOnline(m.last_active)).length;
    const totalAttacks = members.reduce((s, m) => s + (m.attacks_count || 0), 0);
    const totalDuration = members.reduce((s, m) => s + (m.total_duration || 0), 0);
    return { total, active, banned, premium, admins, standard, onlineNow, totalAttacks, totalDuration };
  }, [members, tick]);

  const filteredMembers = members.filter((m) => {
    if (filterRole !== 'all' && m.role !== filterRole) return false;
    if (filterStatus !== 'all' && m.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.username.toLowerCase().includes(q) || m.code.toLowerCase().includes(q);
    }
    return true;
  });

  const handleBanToggle = (code: string, currentStatus: 'active' | 'banned') => {
    const action = currentStatus === 'active' ? 'ban' : 'unban';
    setShowConfirmBan({ code, action });
  };

  const confirmBanToggle = async () => {
    if (!showConfirmBan) return;
    const newStatus = showConfirmBan.action === 'ban' ? 'banned' : 'active';
    try {
      const { error: sbError } = await supabase
        .from('cybersim_members')
        .update({ status: newStatus })
        .eq('code', showConfirmBan.code);
      if (sbError) throw sbError;
      setMembers((prev) =>
        prev.map((m) =>
          m.code === showConfirmBan.code ? { ...m, status: newStatus } : m
        )
      );
      if (selectedMember?.code === showConfirmBan.code) {
        setSelectedMember((prev) => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Güncelleme başarısız');
    }
    setShowConfirmBan(null);
  };

  const handleSaveName = async () => {
    if (!selectedMember || !editNameValue.trim() || editNameValue.trim().length < 2 || editNameValue.trim().length > 24) return;
    try {
      const { error: sbError } = await supabase
        .from('cybersim_members')
        .update({ username: editNameValue.trim() })
        .eq('code', selectedMember.code);
      if (sbError) throw sbError;
      const newName = editNameValue.trim();
      setMembers((prev) =>
        prev.map((m) =>
          m.code === selectedMember.code ? { ...m, username: newName } : m
        )
      );
      setSelectedMember((prev) => prev ? { ...prev, username: newName } : null);
      setEditingName(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İsim güncellenemedi');
    }
  };

  const startEditingName = () => {
    if (!selectedMember) return;
    setEditNameValue(selectedMember.username);
    setEditingName(true);
  };

  const startEditingRole = (member?: Member) => {
    const target = member || selectedMember;
    if (!target) return;
    setEditRoleValue(target.role);
    setEditingRole(true);
  };

  const handleSaveRole = async () => {
    if (!selectedMember || !editRoleValue || editRoleValue === selectedMember.role) {
      setEditingRole(false);
      return;
    }
    // Show confirmation before changing role
    setShowConfirmRole({ code: selectedMember.code, newRole: editRoleValue, currentRole: selectedMember.role });
    setEditingRole(false);
  };

  const confirmRoleChange = async () => {
    if (!showConfirmRole) return;
    const { code, newRole } = showConfirmRole;
    try {
      const { error: sbError } = await supabase
        .from('cybersim_members')
        .update({ role: newRole })
        .eq('code', code);
      if (sbError) throw sbError;
      setMembers((prev) =>
        prev.map((m) =>
          m.code === code ? { ...m, role: newRole } : m
        )
      );
      setSelectedMember((prev) => prev ? { ...prev, role: newRole } : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rol güncellenemedi');
    }
    setShowConfirmRole(null);
  };

  if (!isAdmin) {
    return (
      <div className="h-screen flex items-center justify-center bg-background-50">
        <div className="text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-full bg-red-500/10 mx-auto mb-4">
            <i className="ri-lock-line text-red-400 text-2xl"></i>
          </div>
          <h2 className="text-xl font-bold text-foreground-100 mb-2" style={{ fontFamily: 'var(--font-heading)' }}>Yetkisiz Erişim</h2>
          <p className="terminal-text text-sm text-foreground-500">Bu sayfaya yalnızca yöneticiler erişebilir.</p>
          <button
            onClick={() => window.REACT_APP_NAVIGATE?.('/')}
            className="mt-4 px-4 py-2 rounded-lg bg-primary-500/15 text-primary-400 border border-primary-500/30 hover:bg-primary-500/25 cursor-pointer terminal-text text-xs whitespace-nowrap"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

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
          <div className="hidden sm:flex items-center gap-1.5 ml-2 px-3 py-1 rounded-full bg-accent-500/15 border border-accent-500/30">
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-admin-line text-accent-400 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-accent-400 uppercase font-semibold">Yönetici Paneli</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.REACT_APP_NAVIGATE?.('/')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-home-3-line text-foreground-500 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-foreground-400">Ana Sayfa</span>
          </button>
          <button
            onClick={() => window.REACT_APP_NAVIGATE?.('/profile')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100/70 border border-background-200/50 hover:bg-background-200/70 transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-user-3-line text-foreground-500 text-xs"></i>
            </div>
            <span className="terminal-text text-[10px] text-foreground-400">Profil</span>
          </button>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-background-200/70 bg-background-100/20">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-8 gap-3">
          {[
            { label: 'Toplam Üye', value: stats.total, icon: 'ri-team-line', cls: 'bg-background-100 border-background-200/70 text-foreground-100' },
            { label: 'Aktif', value: stats.active, icon: 'ri-checkbox-circle-line', cls: 'bg-primary-500/8 border-primary-500/25 text-primary-400' },
            { label: 'Premium', value: stats.premium, icon: 'ri-vip-diamond-line', cls: 'bg-accent-500/8 border-accent-500/25 text-accent-400' },
            { label: 'Standart', value: stats.standard, icon: 'ri-user-line', cls: 'bg-secondary-500/8 border-secondary-500/25 text-secondary-400' },
            { label: 'Yasaklı', value: stats.banned, icon: 'ri-forbid-line', cls: 'bg-red-500/8 border-red-500/25 text-red-400' },
            { label: 'Çevrimiçi', value: stats.onlineNow, icon: 'ri-wifi-line', cls: 'bg-primary-500/8 border-primary-500/25 text-primary-400' },
            { label: 'Toplam Saldırı', value: stats.totalAttacks, icon: 'ri-flashlight-line', cls: 'bg-foreground-500/8 border-foreground-500/20 text-foreground-400' },
            { label: 'Toplam Süre', value: formatDuration(stats.totalDuration), icon: 'ri-timer-line', cls: 'bg-background-100 border-background-200/70 text-foreground-100' },
          ].map((stat, i) => (
            <div key={i} className={`p-3 rounded-lg border ${stat.cls.split(' ')[0]} ${stat.cls.split(' ')[1]}`}>
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-6 h-6 flex items-center justify-center rounded-md ${stat.cls.split(' ')[0]}/50`}>
                  <i className={`${stat.icon} text-xs ${stat.cls.split(' ')[2]}`}></i>
                </div>
              </div>
              <div className={`terminal-text text-xl font-bold ${stat.cls.split(' ')[2]}`}>{stat.value}</div>
              <div className="terminal-text text-[9px] text-foreground-600 uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex-shrink-0 px-6 py-3 border-b border-background-200/70 bg-background-100/20 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="terminal-text text-[10px] text-foreground-500 uppercase whitespace-nowrap">Rol:</span>
          <div className="flex items-center gap-1 px-1 py-1 rounded-full bg-background-100 border border-background-200/70">
            {(['all', 'admin', 'premium', 'standard'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setFilterRole(r)}
                className={`px-3 py-1 rounded-full terminal-text text-[10px] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  filterRole === r ? 'bg-primary-950/60 text-primary-400' : 'text-foreground-600 hover:text-foreground-400'
                }`}
              >
                {r === 'all' ? 'Tümü' : r === 'admin' ? 'Yönetici' : r === 'premium' ? 'Premium' : 'Standart'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="terminal-text text-[10px] text-foreground-500 uppercase whitespace-nowrap">Durum:</span>
          <div className="flex items-center gap-1 px-1 py-1 rounded-full bg-background-100 border border-background-200/70">
            {(['all', 'active', 'banned'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1 rounded-full terminal-text text-[10px] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  filterStatus === s ? 'bg-primary-950/60 text-primary-400' : 'text-foreground-600 hover:text-foreground-400'
                }`}
              >
                {s === 'all' ? 'Tümü' : s === 'active' ? 'Aktif' : 'Yasaklı'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
              <i className="ri-search-line text-foreground-600 text-xs"></i>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kullanıcı adı veya kod ara..."
              className="pl-7 pr-3 py-1.5 rounded-lg bg-background-100 border border-background-300/60 text-xs terminal-text text-foreground-200 placeholder:text-foreground-700 focus:outline-none focus:border-primary-500/50 w-56"
            />
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex-shrink-0 px-6 py-2 bg-red-500/10 border-b border-red-500/20">
          <div className="flex items-center gap-2">
            <i className="ri-error-warning-line text-red-400 text-xs"></i>
            <span className="terminal-text text-xs text-red-400">{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto terminal-text text-[10px] text-red-400 underline cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Member Table */}
      <div className="flex-1 overflow-y-auto px-6 py-2" style={{ minHeight: 0 }}>
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-400 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="terminal-text text-sm text-foreground-500">Üyeler yükleniyor...</p>
            </div>
          </div>
        ) : (
          <div className="bg-background-100 border border-background-200/70 rounded-lg overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-background-200/70 bg-background-100/50">
              <span className="col-span-3 terminal-text text-[10px] text-foreground-500 uppercase">Kullanıcı</span>
              <span className="col-span-2 terminal-text text-[10px] text-foreground-500 uppercase hidden sm:block">Erişim Kodu</span>
              <span className="col-span-2 terminal-text text-[10px] text-foreground-500 uppercase">Rol</span>
              <span className="col-span-2 terminal-text text-[10px] text-foreground-500 uppercase hidden md:block">Son Aktif</span>
              <span className="col-span-1 terminal-text text-[10px] text-foreground-500 uppercase text-center hidden lg:block">Durum</span>
              <span className="col-span-2 terminal-text text-[10px] text-foreground-500 uppercase text-right">İşlem</span>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-background-200/50">
              {filteredMembers.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="w-12 h-12 flex items-center justify-center rounded-full bg-background-200/50 mx-auto mb-3">
                    <i className="ri-user-search-line text-foreground-600 text-xl"></i>
                  </div>
                  <p className="terminal-text text-sm text-foreground-500">Sonuç bulunamadı</p>
                  <p className="terminal-text text-[10px] text-foreground-700 mt-1">Filtreleri değiştirip tekrar dene</p>
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const badge = roleBadge(member.role);
                  return (
                    <div
                      key={member.code}
                      className={`grid grid-cols-12 gap-2 px-4 py-3 items-center transition-colors hover:bg-background-200/20 ${
                        member.status === 'banned' ? 'opacity-50' : ''
                      }`}
                    >
                      {/* Username */}
                      <div className="col-span-3 flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-background-200/50 flex-shrink-0">
                          <i className={`${badge.icon} text-foreground-500 text-sm`}></i>
                        </div>
                        <div className="min-w-0">
                          <span className="terminal-text text-xs text-foreground-200 font-semibold block truncate">{member.username}</span>
                          <span className="terminal-text text-[9px] text-foreground-600 block truncate">{member.join_date}</span>
                        </div>
                      </div>

                      {/* Access Code */}
                      <span className="col-span-2 terminal-text text-[10px] text-foreground-600 font-mono hidden sm:block">{maskCode(member.code)}</span>

                      {/* Role */}
                      <div className="col-span-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md terminal-text text-[9px] font-semibold border ${badge.cls} whitespace-nowrap`}>
                          <i className={`${badge.icon} text-[9px]`}></i>
                          {badge.label}
                        </span>
                      </div>

                      {/* Last Active */}
                      <span className="col-span-2 terminal-text text-[10px] text-foreground-600 hidden md:block" title={member.last_active}>
                        {formatRelativeTime(member.last_active)}
                      </span>

                      {/* Status — Online / Offline / Banned */}
                      <div className="col-span-1 flex justify-center hidden lg:flex">
                        {member.status === 'banned' ? (
                          <span className="w-2 h-2 rounded-full bg-red-400" title="Yasaklı"></span>
                        ) : isOnline(member.last_active) ? (
                          <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" title="Çevrimiçi"></span>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-foreground-700" title="Çevrimdışı"></span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="col-span-2 flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedMember(member)}
                          className="w-7 h-7 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                          title="Detay"
                        >
                          <i className="ri-eye-line text-xs"></i>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedMember(member);
                            startEditingRole(member);
                          }}
                          className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-500/15 text-accent-400 hover:bg-accent-500/25 cursor-pointer transition-all"
                          title="Rol Değiştir"
                        >
                          <i className="ri-shield-user-line text-xs"></i>
                        </button>
                        {member.role !== 'admin' && (
                          <button
                            onClick={() => handleBanToggle(member.code, member.status)}
                            className={`w-7 h-7 flex items-center justify-center rounded-md cursor-pointer transition-all ${
                              member.status === 'active'
                                ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                                : 'bg-primary-500/15 text-primary-400 hover:bg-primary-500/25'
                            }`}
                            title={member.status === 'active' ? 'Yasakla' : 'Yasağı Kaldır'}
                          >
                            <i className={`${member.status === 'active' ? 'ri-forbid-line' : 'ri-refresh-line'} text-xs`}></i>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Summary footer */}
        {!loading && (
          <div className="flex items-center justify-between mt-3 px-1">
            <span className="terminal-text text-[10px] text-foreground-600">
              {filteredMembers.length} üye gösteriliyor
            </span>
            <span className="terminal-text text-[10px] text-foreground-700">
              Toplam {members.filter(m => m.status === 'active').length} aktif, {members.filter(m => m.status === 'banned').length} yasaklı
            </span>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="h-7 flex items-center px-4 border-t border-background-200/70 bg-background-100/30 text-[10px] terminal-text text-foreground-600 flex-shrink-0">
        <span>Admin Panel v2.0</span>
        <span className="mx-2">·</span>
        <span>{stats.total} kayıtlı üye</span>
        <span className="ml-auto">CyperSim Yönetim Sistemi</span>
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => { setSelectedMember(null); setEditingName(false); setEditingRole(false); }}>
          <div
            className="w-full max-w-md bg-background-100 border border-background-300/60 rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-background-200/70">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-user-search-line text-primary-400"></i>
                </div>
                <h3 className="terminal-text text-sm font-semibold text-foreground-100">Üye Detayları</h3>
              </div>
              <button
                onClick={() => { setSelectedMember(null); setEditingName(false); setEditingRole(false); }}
                className="w-7 h-7 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 cursor-pointer"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-5 py-4 space-y-4">
              {/* Avatar + name */}
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-background-200/50 border border-background-300/60">
                  <i className={`${roleBadge(selectedMember.role).icon} text-2xl ${roleBadge(selectedMember.role).cls.split(' ')[2]}`}></i>
                </div>
                <div>
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editNameValue}
                        onChange={(e) => setEditNameValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(); if (e.key === 'Escape') setEditingName(false); }}
                        className="bg-background-100 border border-primary-500/40 rounded-lg px-3 py-1 terminal-text text-xs text-foreground-100 focus:outline-none focus:border-primary-400 w-40"
                        maxLength={24}
                        autoFocus
                      />
                      <button
                        onClick={handleSaveName}
                        className="w-6 h-6 flex items-center justify-center rounded-md bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 cursor-pointer"
                      >
                        <i className="ri-check-line text-xs"></i>
                      </button>
                      <button
                        onClick={() => setEditingName(false)}
                        className="w-6 h-6 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                      >
                        <i className="ri-close-line text-xs"></i>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="terminal-text text-base font-bold text-foreground-100">{selectedMember.username}</span>
                      <button
                        onClick={startEditingName}
                        className="w-5 h-5 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                        title="İsim Değiştir"
                      >
                        <i className="ri-pencil-line text-[10px]"></i>
                      </button>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-0.5">
                    {editingRole ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={editRoleValue}
                          onChange={(e) => setEditRoleValue(e.target.value as Member['role'])}
                          className="bg-background-100 border border-primary-500/40 rounded-lg px-2 py-1 terminal-text text-[10px] text-foreground-100 focus:outline-none focus:border-primary-400"
                        >
                          <option value="admin">Yönetici</option>
                          <option value="premium">Premium</option>
                          <option value="standard">Standart</option>
                        </select>
                        <button
                          onClick={handleSaveRole}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-primary-500/20 text-primary-400 hover:bg-primary-500/30 cursor-pointer"
                        >
                          <i className="ri-check-line text-xs"></i>
                        </button>
                        <button
                          onClick={() => setEditingRole(false)}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                        >
                          <i className="ri-close-line text-xs"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md terminal-text text-[9px] font-semibold border ${roleBadge(selectedMember.role).cls}`}>
                          <i className={`${roleBadge(selectedMember.role).icon} text-[9px]`}></i>
                          {roleBadge(selectedMember.role).label}
                        </span>
                        <button
                          onClick={startEditingRole}
                          className="w-5 h-5 flex items-center justify-center rounded-md bg-background-200/50 text-foreground-600 hover:text-foreground-400 hover:bg-background-200 cursor-pointer transition-all"
                          title="Rol Değiştir"
                        >
                          <i className="ri-pencil-line text-[10px]"></i>
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="terminal-text text-[10px] text-foreground-600">Katılım: {selectedMember.join_date}</span>
                </div>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                  <span className="terminal-text text-[9px] text-foreground-600 uppercase block">Erişim Kodu</span>
                  <span className="terminal-text text-xs text-foreground-300 font-mono">{selectedMember.code}</span>
                </div>
                <div className="p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                  <span className="terminal-text text-[9px] text-foreground-600 uppercase block">Son Aktif</span>
                  <span className="terminal-text text-xs text-foreground-300" title={selectedMember.last_active}>
                    {formatRelativeTime(selectedMember.last_active)}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                  <span className="terminal-text text-[9px] text-foreground-600 uppercase block">Toplam Saldırı</span>
                  <span className="terminal-text text-sm font-bold text-foreground-200">{selectedMember.attacks_count}</span>
                </div>
                <div className="p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                  <span className="terminal-text text-[9px] text-foreground-600 uppercase block">Toplam Süre</span>
                  <span className="terminal-text text-sm font-bold text-foreground-200">{formatDuration(selectedMember.total_duration)}</span>
                </div>
              </div>

              {/* Bio */}
              {selectedMember.bio && (
                <div className="p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                  <span className="terminal-text text-[9px] text-foreground-600 uppercase block mb-1">Hakkında</span>
                  <span className="terminal-text text-xs text-foreground-400">{selectedMember.bio}</span>
                </div>
              )}

              {/* Status */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-background-200/30 border border-background-200/70">
                <div className="flex items-center gap-2">
                  {selectedMember.status === 'banned' ? (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                      <span className="terminal-text text-xs text-foreground-300">Yasaklı</span>
                    </>
                  ) : isOnline(selectedMember.last_active) ? (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-pulse"></span>
                      <span className="terminal-text text-xs text-foreground-300">Çevrimiçi</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-foreground-700"></span>
                      <span className="terminal-text text-xs text-foreground-300">Çevrimdışı</span>
                    </>
                  )}
                </div>
                {selectedMember.role !== 'admin' && (
                  <button
                    onClick={() => handleBanToggle(selectedMember.code, selectedMember.status)}
                    className={`px-3 py-1.5 rounded-lg terminal-text text-[10px] font-semibold border cursor-pointer whitespace-nowrap ${
                      selectedMember.status === 'active'
                        ? 'bg-red-500/10 text-red-400 border-red-500/25 hover:bg-red-500/20'
                        : 'bg-primary-500/10 text-primary-400 border-primary-500/25 hover:bg-primary-500/20'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <i className={`${selectedMember.status === 'active' ? 'ri-forbid-line' : 'ri-refresh-line'} text-[9px]`}></i>
                      {selectedMember.status === 'active' ? 'Yasakla' : 'Yasağı Kaldır'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ban/Unban Confirmation Modal */}
      {showConfirmBan && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowConfirmBan(null)}>
          <div
            className="w-full max-w-sm bg-background-100 border border-background-300/60 rounded-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className={`w-12 h-12 flex items-center justify-center rounded-full mx-auto mb-3 ${
                showConfirmBan.action === 'ban' ? 'bg-red-500/15' : 'bg-primary-500/15'
              }`}>
                <i className={`${showConfirmBan.action === 'ban' ? 'ri-error-warning-line' : 'ri-refresh-line'} text-xl ${
                  showConfirmBan.action === 'ban' ? 'text-red-400' : 'text-primary-400'
                }`}></i>
              </div>
              <h4 className="terminal-text text-sm font-semibold text-foreground-100">
                {showConfirmBan.action === 'ban' ? 'Üyeyi Yasakla' : 'Yasağı Kaldır'}
              </h4>
              <p className="terminal-text text-[11px] text-foreground-500 mt-1">
                {showConfirmBan.action === 'ban'
                  ? 'Bu üye artık sisteme giriş yapamayacak. Emin misin?'
                  : 'Üyenin yasağı kaldırılacak ve tekrar giriş yapabilecek. Devam et?'}
              </p>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <button
                onClick={() => setShowConfirmBan(null)}
                className="px-4 py-2 rounded-lg terminal-text text-xs bg-background-200/50 text-foreground-500 hover:bg-background-200 cursor-pointer whitespace-nowrap"
              >
                İptal
              </button>
              <button
                onClick={confirmBanToggle}
                className={`px-4 py-2 rounded-lg terminal-text text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  showConfirmBan.action === 'ban'
                    ? 'bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25'
                    : 'bg-primary-500/15 text-primary-400 border border-primary-500/30 hover:bg-primary-500/25'
                }`}
              >
                {showConfirmBan.action === 'ban' ? 'Evet, Yasakla' : 'Evet, Kaldır'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Confirmation Modal */}
      {showConfirmRole && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4" onClick={() => setShowConfirmRole(null)}>
          <div
            className="w-full max-w-sm bg-background-100 border border-background-300/60 rounded-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-full mx-auto mb-3 bg-accent-500/15">
                <i className="ri-shield-user-line text-xl text-accent-400"></i>
              </div>
              <h4 className="terminal-text text-sm font-semibold text-foreground-100">
                Rol Değişikliği
              </h4>
              <p className="terminal-text text-[11px] text-foreground-500 mt-1">
                <span className="text-foreground-300 font-semibold">{selectedMember?.username}</span> kullanıcısının rolünü{' '}
                <span className={`font-semibold ${
                  showConfirmRole.currentRole === 'admin' ? 'text-accent-400' :
                  showConfirmRole.currentRole === 'premium' ? 'text-primary-400' : 'text-foreground-400'
                }`}>{roleBadge(showConfirmRole.currentRole).label}</span>{' '}
                →{' '}
                <span className={`font-semibold ${
                  showConfirmRole.newRole === 'admin' ? 'text-accent-400' :
                  showConfirmRole.newRole === 'premium' ? 'text-primary-400' : 'text-foreground-400'
                }`}>{roleBadge(showConfirmRole.newRole).label}</span>{' '}
                olarak değiştirmek istediğine emin misin?
              </p>
              {showConfirmRole.newRole === 'admin' && (
                <div className="mt-3 px-3 py-2 rounded-lg bg-accent-500/10 border border-accent-500/20">
                  <p className="terminal-text text-[10px] text-accent-400">
                    <i className="ri-alert-line mr-1"></i>
                    Bu kullanıcı yönetici paneline ve tüm yetkilere erişebilecek.
                  </p>
                </div>
              )}
              {showConfirmRole.currentRole === 'admin' && showConfirmRole.newRole !== 'admin' && (
                <div className="mt-3 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="terminal-text text-[10px] text-red-400">
                    <i className="ri-alert-line mr-1"></i>
                    Bu kullanıcının yönetici yetkileri kaldırılacak.
                  </p>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 justify-center">
              <button
                onClick={() => setShowConfirmRole(null)}
                className="px-4 py-2 rounded-lg terminal-text text-xs bg-background-200/50 text-foreground-500 hover:bg-background-200 cursor-pointer whitespace-nowrap"
              >
                İptal
              </button>
              <button
                onClick={confirmRoleChange}
                className="px-4 py-2 rounded-lg terminal-text text-xs font-semibold cursor-pointer whitespace-nowrap bg-accent-500/15 text-accent-400 border border-accent-500/25 hover:bg-accent-500/25"
              >
                Evet, Değiştir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scanline overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden opacity-[0.03]">
        <div className="scanline-effect absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/20 to-transparent h-1"></div>
      </div>
    </div>
  );
}