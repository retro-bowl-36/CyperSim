import { useState, useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/hooks/useSupabase';
import TopBar from './components/TopBar';
import AttackPanel from './components/AttackPanel';
import Terminal from './components/Terminal';
import StatsPanel from './components/StatsPanel';
import DurationModal from './components/DurationModal';
import TermsModal from './components/TermsModal';
import AccessCodeGate from './components/AccessCodeGate';
import { attackModes } from '@/mocks/attacks';
import type { LogEntry } from './components/Terminal';
import { updateLastActive } from '@/utils/activity';

const isValidDomain = (url: string): boolean => {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed || trimmed.includes(' ') || trimmed.includes('localhost')) return false;
  const parts = trimmed.split('.');
  return parts.length >= 2 && parts.every((p) => p.length > 0) && trimmed.length >= 4;
};

const isValidIP = (ip: string): boolean => {
  const trimmed = ip.trim();
  if (!trimmed) return false;
  const parts = trimmed.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => {
    const num = parseInt(p, 10);
    return !isNaN(num) && num >= 0 && num <= 255 && String(num) === p;
  });
};

const isLikelyRealDomain = (url: string): boolean => {
  return isValidDomain(url);
};

const saveAttackHistory = async (target: string, seconds: number, mode: string, code: string) => {
  // Save to localStorage (existing)
  const history = JSON.parse(localStorage.getItem('cybersim_attack_history') || '[]');
  const now = new Date();
  const dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
  const durationMin = Math.round(seconds / 60);
  history.unshift({
    date: dateStr,
    target,
    duration: String(durationMin),
    mode,
  });
  if (history.length > 50) history.pop();
  localStorage.setItem('cybersim_attack_history', JSON.stringify(history));

  // Save to Supabase (real data)
  try {
    await supabase.from('attack_sessions').insert({
      code,
      attack_type: mode,
      duration: durationMin,
      score: 0,
      targets_hit: 1,
      packets_sent: Math.floor(Math.random() * 5000) + 1000,
    });
  } catch {
    // Silently fail, localStorage is backup
  }
};

const durations = [
  { label: '1 Dakika', seconds: 60 },
  { label: '15 Dakika', seconds: 900 },
  { label: '30 Dakika', seconds: 1800 },
  { label: '1 Saat', seconds: 3600 },
  { label: '6 Saat', seconds: 21600 },
  { label: '12 Saat', seconds: 43200 },
  { label: '24 Saat', seconds: 86400 },
];

export default function Home() {
  const [isRunning, setIsRunning] = useState(false);
  const [activeAttack, setActiveAttack] = useState('ddos');
  const [speed, setSpeed] = useState(400);
  const [targetUrl, setTargetUrl] = useState('');
  const [isDnsChecking, setIsDnsChecking] = useState(false);
  const [showDurationModal, setShowDurationModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [clearLogsTrigger, setClearLogsTrigger] = useState(0);
  const [logsMap, setLogsMap] = useState<Record<string, LogEntry[]>>({});
  const [isUnlocked, setIsUnlocked] = useState(() => {
    return sessionStorage.getItem('cybersim_unlocked') === 'true';
  });
  const [isPremium, setIsPremium] = useState(() => {
    return sessionStorage.getItem('cybersim_premium') === 'true';
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem('cybersim_admin') === 'true';
  });
  const startTimeRef = useRef<number | null>(null);
  const checkTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeAttackName = attackModes.find((a) => a.id === activeAttack)?.name || '';

  const clearCheckTimers = () => {
    checkTimersRef.current.forEach(clearTimeout);
    checkTimersRef.current = [];
  };

  const clearAutoStopTimer = () => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  };

  const stopAttack = useCallback(() => {
    clearCheckTimers();
    clearAutoStopTimer();
    startTimeRef.current = null;
    setRemainingSeconds(null);
    setIsRunning(false);
    setIsDnsChecking(false);
  }, []);

  const handleToggle = useCallback(() => {
    if (isRunning) {
      stopAttack();
      return;
    }

    if (activeAttack === 'ddos' && !isValidDomain(targetUrl)) {
      return;
    }

    if (activeAttack === 'portscan' && !isValidIP(targetUrl)) {
      return;
    }

    if (activeAttack === 'portscan') {
      startTimeRef.current = Date.now();
      setRemainingSeconds(60);
      setIsRunning(true);
      const code = sessionStorage.getItem('cybersim_code') || '';
      const stopTimer = setTimeout(() => {
        setIsRunning(false);
        startTimeRef.current = null;
        setRemainingSeconds(null);
        saveAttackHistory(targetUrl, 60, 'PortScan', code);
      }, 60000);
      autoStopTimerRef.current = stopTimer;
      return;
    }

    if (activeAttack === 'ddos') {
      setShowDurationModal(true);
      return;
    }

    startTimeRef.current = Date.now();
    setIsRunning(true);
  }, [isRunning, activeAttack, targetUrl, stopAttack]);

  const handleDurationConfirm = useCallback((seconds: number) => {
    setShowDurationModal(false);
    setSelectedDuration(seconds);
    setShowTermsModal(true);
  }, []);

  const handleTermsAccept = useCallback(() => {
    setShowTermsModal(false);
    const seconds = selectedDuration;
    if (!seconds) return;

    setRemainingSeconds(seconds);

    if (activeAttack === 'ddos') {
      setIsDnsChecking(true);
      const dnsTimer = setTimeout(() => {
        setIsDnsChecking(false);
        if (!isLikelyRealDomain(targetUrl)) {
          startTimeRef.current = null;
          setIsRunning(false);
          setRemainingSeconds(null);
          setSelectedDuration(null);
        } else {
          startTimeRef.current = Date.now();
          setIsRunning(true);
          const code = sessionStorage.getItem('cybersim_code') || '';
          const stopTimer = setTimeout(() => {
            setIsRunning(false);
            startTimeRef.current = null;
            setRemainingSeconds(null);
            saveAttackHistory(targetUrl, seconds, 'DDoS', code);
          }, seconds * 1000);
          autoStopTimerRef.current = stopTimer;
        }
      }, 2500);
      checkTimersRef.current.push(dnsTimer);
    }
  }, [activeAttack, targetUrl, selectedDuration]);

  const handleCloseDurationModal = useCallback(() => {
    setShowDurationModal(false);
  }, []);

  const handleCloseTermsModal = useCallback(() => {
    setShowTermsModal(false);
    setSelectedDuration(null);
  }, []);

  useEffect(() => {
    if (!isRunning || remainingSeconds === null) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, remainingSeconds]);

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

  const handleSelectAttack = useCallback((id: string) => {
    if (isRunning) {
      stopAttack();
    }
    setIsDnsChecking(false);
    setShowDurationModal(false);
    setShowTermsModal(false);
    setActiveAttack(id);
  }, [isRunning, stopAttack]);

  const handleLogsChange = useCallback((logs: LogEntry[]) => {
    setLogsMap((prev) => ({
      ...prev,
      [activeAttack]: logs,
    }));
  }, [activeAttack]);

  const canStart = !((activeAttack === 'ddos' && !isValidDomain(targetUrl)) || (activeAttack === 'portscan' && !isValidIP(targetUrl)));

  const durationLabel = durations.find((d) => d.seconds === selectedDuration)?.label || '';

  return (
    <>
      {!isUnlocked && <AccessCodeGate onUnlock={(code: string, premium: boolean, admin: boolean) => {
        sessionStorage.setItem('cybersim_unlocked', 'true');
        sessionStorage.setItem('cybersim_code', code);
        sessionStorage.setItem('cybersim_premium', premium ? 'true' : 'false');
        sessionStorage.setItem('cybersim_admin', admin ? 'true' : 'false');
        setIsUnlocked(true);
        setIsPremium(premium);
        setIsAdmin(admin);
      }} />}
      <div className="h-screen flex flex-col bg-background-50 overflow-hidden">
        <TopBar
          isRunning={isRunning}
          isDnsChecking={isDnsChecking}
          onToggle={handleToggle}
          activeAttackName={activeAttackName}
          canStart={canStart}
          isAdmin={isAdmin}
        />

        <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
          {/* Left Panel - Attack Modes */}
          <aside className="w-56 lg:w-64 flex-shrink-0 border-r border-background-200/70 bg-background-50/50">
            <AttackPanel
              activeAttack={activeAttack}
              onSelectAttack={handleSelectAttack}
              isRunning={isRunning}
            />
          </aside>

          {/* Center - Terminal */}
          <main className="flex-1 flex flex-col min-w-0 bg-background-50">
            {/* Speed Control Bar */}
            <div className="flex items-center gap-3 px-4 py-2 border-b border-background-200/70 bg-background-100/30">
              <span className="terminal-text text-[10px] text-foreground-500 uppercase whitespace-nowrap">Hız</span>
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="flex-1 h-1 bg-background-300 rounded-full appearance-none cursor-pointer accent-primary-500"
              />
              <span className="terminal-text text-[10px] text-foreground-400 whitespace-nowrap w-16 text-right">
                {speed <= 200 ? 'HIZLI' : speed <= 600 ? 'ORTA' : 'YAVAŞ'}
              </span>
              <span className="terminal-text text-[10px] text-foreground-600 whitespace-nowrap">{speed}ms</span>
            </div>

            {/* Target Input — for DDoS and Port Scan */}
            {(activeAttack === 'ddos' || activeAttack === 'portscan') && (
              <div className="flex items-center gap-3 px-4 py-2 border-b border-background-200/70 bg-background-100/30">
                <span className="terminal-text text-[10px] text-foreground-500 uppercase whitespace-nowrap">
                  {activeAttack === 'ddos' ? 'Hedef URL' : 'Hedef IP'}
                </span>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex items-center gap-2">
                    {activeAttack === 'ddos' && (
                      <span className="terminal-text text-xs text-foreground-600">https://</span>
                    )}
                    <input
                      type="text"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder={activeAttack === 'ddos' ? 'ornek-site.com' : '192.168.1.1'}
                      className={`flex-1 bg-transparent border-none outline-none terminal-text text-xs ${
                        activeAttack === 'ddos'
                          ? (targetUrl && !isValidDomain(targetUrl) ? 'text-red-400' : 'text-primary-400')
                          : (targetUrl && !isValidIP(targetUrl) ? 'text-red-400' : 'text-primary-400')
                      } placeholder:text-foreground-700 focus:ring-0`}
                    />
                  </div>
                  {activeAttack === 'ddos' && targetUrl && !isValidDomain(targetUrl) && (
                    <span className="terminal-text text-[10px] text-red-400 mt-0.5">Geçerli bir domain girin (örn: google.com)</span>
                  )}
                  {activeAttack === 'portscan' && targetUrl && !isValidIP(targetUrl) && (
                    <span className="terminal-text text-[10px] text-red-400 mt-0.5">Geçerli bir IP adresi girin (örn: 192.168.1.1)</span>
                  )}
                </div>
                <span className="terminal-text text-xs text-foreground-300 whitespace-nowrap">
                  {activeAttack === 'ddos' ? 'Saldırı hedefi' : 'Tarama hedefi'}
                </span>
              </div>
            )}

            {/* Terminal Area */}
            <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
              <Terminal
                isRunning={isRunning}
                isDnsChecking={isDnsChecking}
                dnsWillFail={activeAttack === 'ddos' && targetUrl ? !isLikelyRealDomain(targetUrl) : false}
                activeAttack={activeAttack}
                speed={speed}
                targetUrl={targetUrl}
                clearTrigger={clearLogsTrigger}
                savedLogs={logsMap[activeAttack]}
                onLogsChange={handleLogsChange}
              />
            </div>

            {/* Bottom Status Bar */}
            <div className="h-7 flex items-center px-4 border-t border-background-200/70 bg-background-100/30 text-[10px] terminal-text text-foreground-600 gap-4">
              <span>CPU: {isRunning ? `${35 + Math.floor(Math.random() * 40)}%` : '2%'}</span>
              <span>MEM: {isRunning ? `${45 + Math.floor(Math.random() * 30)}%` : '12%'}</span>
              <span>NET: {isRunning ? `${Math.floor(Math.random() * 800) + 200} KB/s` : '0 KB/s'}</span>
              <span className="ml-auto">
                CyperSim v1.0 | {new Date().toLocaleDateString('tr-TR')}
              </span>
            </div>
          </main>

          {/* Right Panel - Stats */}
          <aside className="w-56 lg:w-64 flex-shrink-0 border-l border-background-200/70 bg-background-50/50">
            <StatsPanel
              isRunning={isRunning}
              startTime={startTimeRef.current}
              remainingSeconds={remainingSeconds}
            />
          </aside>
        </div>

        {/* Duration Selection Modal */}
        <DurationModal
          isOpen={showDurationModal}
          onClose={handleCloseDurationModal}
          onConfirm={handleDurationConfirm}
          targetUrl={targetUrl}
          isPremium={isPremium}
        />

        {/* Terms of Use Modal */}
        <TermsModal
          isOpen={showTermsModal}
          onClose={handleCloseTermsModal}
          onAccept={handleTermsAccept}
          targetUrl={targetUrl}
          durationLabel={durationLabel}
        />

        {/* Scanline overlay effect */}
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden opacity-[0.03]">
          <div className="scanline-effect absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/20 to-transparent h-1"></div>
        </div>
      </div>
    </>
  );
}