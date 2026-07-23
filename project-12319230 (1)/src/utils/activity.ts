import { supabase } from '@/hooks/useSupabase';

export async function updateLastActive(code: string) {
  if (!code) return;
  try {
    await supabase
      .from('cybersim_members')
      .update({ last_active: new Date().toISOString() })
      .eq('code', code);
  } catch {
    // silently fail
  }
}

export function formatRelativeTime(dateStr: string): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return dateStr;
  }
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 0) return dateStr;
  if (diffSec < 60) return 'Şimdi';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} saat önce`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} gün önce`;
  return date.toLocaleDateString('tr-TR');
}

export function isOnline(dateStr: string): boolean {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return false;
  const diffMs = new Date().getTime() - date.getTime();
  return diffMs >= 0 && diffMs < 5 * 60 * 1000;
}