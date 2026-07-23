import { useState, useEffect, useCallback, useRef } from 'react';
import { attackModes, fakeTargets, fakeLogMessages, fakeServices, fakeOS, fakeUsers, fakePasswords, fakeDatabases } from '@/mocks/attacks';

export interface LogEntry {
  id: number;
  text: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'highlight';
  timestamp: string;
}

interface TerminalProps {
  isRunning: boolean;
  isDnsChecking?: boolean;
  dnsWillFail?: boolean;
  activeAttack: string;
  speed: number;
  targetUrl?: string;
  clearTrigger?: number;
  savedLogs?: LogEntry[];
  onLogsChange?: (logs: LogEntry[]) => void;
}

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatLogMessage(template: string, attackId: string, targetUrl?: string): string {
  const target = getRandomItem(fakeTargets);
  let msg = template
    .replace('{url}', targetUrl || target.hostname)
    .replace('{target}', target.ip)
    .replace('{hostname}', target.hostname)
    .replace('{port}', getRandomItem(target.ports.split(', ')))
    .replace('{size}', String(getRandomInt(64, 65535)))
    .replace('{node}', String(getRandomInt(1, 500)))
    .replace('{percent}', String(getRandomInt(30, 99)))
    .replace('{count}', String(getRandomInt(100, 99999)))
    .replace('{ms}', String(getRandomInt(50, 5000)))
    .replace('{service}', getRandomItem(Object.values(fakeServices)))
    .replace('{os}', getRandomItem(fakeOS))
    .replace('{year}', String(getRandomInt(2018, 2024)))
    .replace('{cve}', String(getRandomInt(1000, 99999)))
    .replace('{open}', String(getRandomInt(1, 25)))
    .replace('{username}', getRandomItem(fakeUsers))
    .replace('{password}', getRandomItem(fakePasswords))
    .replace('{speed}', String(getRandomInt(100, 50000)))
    .replace('{done}', String(getRandomInt(1000, 500000)))
    .replace('{total}', String(getRandomInt(500000, 2000000)))
    .replace('{hash}', '0x' + Math.random().toString(16).substring(2, 10).toUpperCase())
    .replace('{cols}', String(getRandomInt(3, 25)))
    .replace('{db}', getRandomItem(fakeDatabases))
    .replace('{table}', getRandomItem(['users', 'orders', 'payments', 'sessions', 'admin_logs']))
    .replace('{delay}', String(getRandomInt(1, 10)))
    .replace('{rows}', String(getRandomInt(100, 500000)))
    .replace('{domain}', `mail-${getRandomItem(['secure', 'verify', 'login', 'account'])}-${String(getRandomInt(100, 999))}.com`);
  return msg;
}

function getLogType(attackId: string, template: string): LogEntry['type'] {
  if (template.includes('başarılı') || template.includes('bulundu') || template.includes('yakalandı') || template.includes('AÇIK')) {
    return 'success';
  }
  if (template.includes('hata') || template.includes('KAPALI') || template.includes('kilitlenme')) {
    return 'error';
  }
  if (template.includes('uyarı') || template.includes('FİLTRELENMİŞ')) {
    return 'warning';
  }
  if (template.includes('başlatıldı') || template.includes('SQL') || template.includes('DDOS') || template.includes('SCAN')) {
    return 'highlight';
  }
  return 'info';
}

const typeStyles: Record<string, string> = {
  info: 'text-foreground-300',
  success: 'text-primary-400',
  warning: 'text-accent-400',
  error: 'text-red-400',
  highlight: 'text-secondary-300',
};

export default function Terminal({ isRunning, isDnsChecking = false, dnsWillFail = false, activeAttack, speed, targetUrl, clearTrigger, savedLogs, onLogsChange }: TerminalProps) {
  const [logs, setLogs] = useState<LogEntry[]>(savedLogs || []);
  const idCounter = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const logsRef = useRef(logs);
  logsRef.current = logs;
  const onLogsChangeRef = useRef(onLogsChange);
  onLogsChangeRef.current = onLogsChange;
  const prevAttackRef = useRef(activeAttack);
  const logsEmptyRef = useRef(logs.length === 0);
  logsEmptyRef.current = logs.length === 0;

  // Notify parent whenever logs change
  useEffect(() => {
    if (onLogsChangeRef.current) {
      onLogsChangeRef.current(logs);
    }
  }, [logs]);

  // When activeAttack changes, save current logs and load new ones
  useEffect(() => {
    if (prevAttackRef.current !== activeAttack) {
      if (onLogsChangeRef.current) {
        onLogsChangeRef.current(logsRef.current);
      }
      const nextLogs = savedLogs || [];
      setLogs(nextLogs);
      const maxId = nextLogs.reduce((max, log) => Math.max(max, log.id), 0) || 0;
      idCounter.current = maxId;
      prevAttackRef.current = activeAttack;
    }
  }, [activeAttack, savedLogs]);

  const addLog = useCallback(() => {
    const attack = attackModes.find((a) => a.id === activeAttack);
    if (!attack) return;

    const messages = fakeLogMessages[activeAttack] || fakeLogMessages.ddos;
    const template = getRandomItem(messages);
    const text = formatLogMessage(template, activeAttack, targetUrl);
    const type = getLogType(activeAttack, template);

    const now = new Date();
    const timestamp = now.toLocaleTimeString('tr-TR', { hour12: false });

    idCounter.current += 1;
    const entry: LogEntry = {
      id: idCounter.current,
      text: `[${timestamp}] [${attack.logPrefix}] ${text}`,
      type,
      timestamp,
    };

    setLogs((prev) => {
      const next = [...prev, entry];
      if (next.length > 200) {
        return next.slice(-150);
      }
      return next;
    });
  }, [activeAttack, targetUrl]);

  useEffect(() => {
    if (!isRunning || isDnsChecking) return;
    const interval = setInterval(addLog, speed);
    return () => clearInterval(interval);
  }, [isRunning, isDnsChecking, addLog, speed]);

  const wasRunningRef = useRef(false);
  const prevActiveAttackRef = useRef(activeAttack);

  useEffect(() => {
    if (wasRunningRef.current && !isRunning && logsEmptyRef.current === false) {
      const now = new Date();
      const ts = now.toLocaleTimeString('tr-TR', { hour12: false });

      if (prevActiveAttackRef.current === 'portscan') {
        // Port scan results
        const allServices = Object.entries(fakeServices);
        const shuffled = [...allServices].sort(() => Math.random() - 0.5);
        const openPorts = shuffled.slice(0, getRandomInt(3, 7));
        const filteredPorts = shuffled.slice(openPorts.length, openPorts.length + getRandomInt(1, 4));
        const detectedOS = getRandomItem(fakeOS);
        const openList = openPorts.map(([port, svc]) => `${port} (${svc})`).join(', ');
        const filteredList = filteredPorts.map(([port, svc]) => `${port} (${svc})`).join(', ');

        const results: { text: string; type: LogEntry['type'] }[] = [
          { text: `═══════════════════════════════════════`, type: 'info' },
          { text: `[TARAMA RAPORU] Hedef: ${targetUrl || 'bilinmiyor'}`, type: 'highlight' },
          { text: `───────────────────────────────────────────`, type: 'info' },
          { text: `Açık portlar (${openPorts.length}): ${openList}`, type: 'success' },
          { text: `Filtrelenmiş portlar (${filteredPorts.length}): ${filteredList}`, type: 'warning' },
          { text: `İşletim sistemi tespiti: ${detectedOS}`, type: 'highlight' },
          { text: `Toplam 65535 port tarandı`, type: 'info' },
          { text: `───────────────────────────────────────────`, type: 'info' },
          { text: `IP taraması tamamlandı. Operasyon sonlandırıldı.`, type: 'success' },
          { text: `═══════════════════════════════════════`, type: 'info' },
        ];

        idCounter.current += results.length;
        setLogs((prev) => [
          ...prev,
          ...results.map((r, i) => ({
            id: idCounter.current - results.length + i + 1,
            text: `[${ts}] [SİSTEM] ${r.text}`,
            type: r.type,
            timestamp: ts,
          })),
        ]);
      } else {
        idCounter.current += 1;
        setLogs((prev) => [...prev, {
          id: idCounter.current,
          text: `[${ts}] [SİSTEM] ${dnsWillFail ? 'HATA: Hedef sunucuya ulaşılamıyor. Saldırı iptal edildi.' : 'Saldırı tamamlandı. Operasyon sonlandırıldı.'}`,
          type: dnsWillFail ? 'error' : 'success',
          timestamp: ts,
        }]);
      }
    }
    wasRunningRef.current = isRunning;
    prevActiveAttackRef.current = activeAttack;
  }, [isRunning, dnsWillFail, activeAttack, targetUrl]);

  useEffect(() => {
    if (!isRunning && logsEmptyRef.current) {
      const initEntry: LogEntry = {
        id: 0,
        text: '[SİSTEM] Hazır. Saldırı modu seçin ve başlatın...',
        type: 'info',
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour12: false }),
      };
      setLogs([initEntry]);
    }
  }, [isRunning]);

  useEffect(() => {
    if (clearTrigger === undefined || clearTrigger === 0) return;
    const now = new Date();
    const ts = now.toLocaleTimeString('tr-TR', { hour12: false });
    idCounter.current += 1;
    setLogs([{
      id: idCounter.current,
      text: `[${ts}] [SİSTEM] Saldırı kayıtları temizlendi. Yeni operasyona hazır.`,
      type: 'info',
      timestamp: ts,
    }]);
  }, [clearTrigger]);

  useEffect(() => {
    if (!isRunning || !isDnsChecking) return;

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const addDnsLog = (text: string, type: LogEntry['type'], delay: number) => {
      timeouts.push(setTimeout(() => {
        const now = new Date();
        const ts = now.toLocaleTimeString('tr-TR', { hour12: false });
        idCounter.current += 1;
        setLogs((prev) => [...prev, {
          id: idCounter.current,
          text: `[${ts}] [SİSTEM] ${text}`,
          type,
          timestamp: ts,
        }]);
      }, delay));
    };

    addDnsLog(`DNS kayıtları sorgulanıyor... (${targetUrl || 'bilinmiyor'})`, 'highlight', 0);

    if (dnsWillFail) {
      addDnsLog(`Sorgu devam ediyor...`, 'info', 700);
      addDnsLog(`HATA: NXDOMAIN - Alan adı bulunamadı`, 'error', 1400);
      addDnsLog(`DNS kaydı bulunamadı - hedef ulaşılamaz`, 'error', 2100);
    } else {
      addDnsLog(`A kaydı bulundu: ${getRandomInt(1, 255)}.${getRandomInt(1, 255)}.${getRandomInt(1, 255)}.${getRandomInt(1, 255)}`, 'success', 700);
      addDnsLog(`MX kaydı bulundu`, 'info', 1400);
      addDnsLog(`DNS doğrulandı - hedef erişilebilir`, 'success', 2100);
    }

    return () => timeouts.forEach(clearTimeout);
  }, [isRunning, isDnsChecking, targetUrl, dnsWillFail]);

  useEffect(() => {
    if (isRunning && logsEmptyRef.current) {
      const attack = attackModes.find((a) => a.id === activeAttack);
      const initMsg = attack
        ? `[SİSTEM] ${attack.name} başlatıldı. Hedefler taranıyor...`
        : '[SİSTEM] Saldırı başlatıldı...';
      const initEntry: LogEntry = {
        id: -1,
        text: initMsg,
        type: 'highlight',
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour12: false }),
      };
      setLogs([initEntry]);
    }
  }, [isRunning, activeAttack]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-background-200/70">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-accent-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-primary-500/80"></div>
          </div>
          <span className="terminal-text text-xs text-foreground-400 ml-3">root@cybersim:~# terminal</span>
        </div>
        <div className="flex items-center gap-2">
          {isDnsChecking ? (
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-500"></span>
              </span>
              <span className="terminal-text text-xs text-accent-400">KONTROL</span>
            </span>
          ) : isRunning ? (
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
              </span>
              <span className="terminal-text text-xs text-primary-400">AKTİF</span>
            </span>
          ) : (
            <span className="terminal-text text-xs text-foreground-500">BEKLEMEDE</span>
          )}
        </div>
      </div>
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 terminal-text text-xs leading-relaxed space-y-0.5"
        style={{ minHeight: 0 }}
      >
        {logs.map((log) => (
          <div key={log.id} className={`${typeStyles[log.type]} whitespace-pre-wrap break-all`}>
            {log.text}
          </div>
        ))}
        {isRunning && (
          <span className="cursor-blink text-primary-400 ml-0.5">▌</span>
        )}
      </div>
      <div className="px-4 py-2 border-t border-background-200/70 flex items-center justify-between">
        <span className="terminal-text text-[10px] text-foreground-600">
          {logs.length} satır
        </span>
        <span className="terminal-text text-[10px] text-foreground-600">
          Hız: {speed}ms
        </span>
      </div>
    </div>
  );
}