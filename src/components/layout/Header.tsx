import React, { useEffect, useState } from 'react';
import { Menu, Calendar, Database, CheckCircle2, AlertCircle, ToggleLeft, ToggleRight } from 'lucide-react';
import { formatDateIndo } from '@/utils/format';
import { checkBackendHealth } from '@/api/health.api';
import { isMockEnabled, setMockEnabled } from '@/utils/mockState';

interface HeaderProps {
  onToggleMobileMenu: () => void;
}

export function Header({ onToggleMobileMenu }: HeaderProps) {
  const [currentDate] = useState(new Date());
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [mockActive, setMockActive] = useState(isMockEnabled());

  useEffect(() => {
    let isMounted = true;
    async function checkHealth() {
      try {
        await checkBackendHealth();
        if (isMounted) setBackendStatus('online');
      } catch {
        if (isMounted) setBackendStatus('offline');
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 30000);

    const onMockChange = () => setMockActive(isMockEnabled());
    window.addEventListener('mock-mode-changed', onMockChange);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener('mock-mode-changed', onMockChange);
    };
  }, []);

  const handleToggleMock = () => {
    const next = !mockActive;
    setMockActive(next);
    setMockEnabled(next);
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 sm:px-6 backdrop-blur-xs">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger */}
        <button
          onClick={onToggleMobileMenu}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle Navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Date Display */}
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>{formatDateIndo(currentDate, 'EEEE, dd MMMM yyyy')}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Backend / API status indicator */}
        <div className="flex items-center gap-2">
          {mockActive ? (
            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Mode Demo / Mock Aktif</span>
            </div>
          ) : backendStatus === 'online' ? (
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="hidden md:inline">API Backend:</span> Terhubung
            </div>
          ) : backendStatus === 'offline' ? (
            <div className="flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="hidden md:inline">API Backend:</span> Offline
            </div>
          ) : null}

          {/* Toggle mock button for university presentation if backend server is not booted */}
          <button
            onClick={handleToggleMock}
            title={mockActive ? "Matikan Mock dan hubungkan ke backend asli" : "Gunakan Mock Adapter untuk demo tanpa backend"}
            className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {mockActive ? (
              <>
                <ToggleRight className="h-4 w-4 text-emerald-600" />
                <span>Adapter Demo (ON)</span>
              </>
            ) : (
              <>
                <ToggleLeft className="h-4 w-4 text-slate-400" />
                <span>Gunakan Data Demo</span>
              </>
            )}
          </button>
        </div>

        {/* User indicator */}
        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white">
            AD
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-slate-800 leading-none">Administrator</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Sistem Pengambilan Keputusan</p>
          </div>
        </div>
      </div>
    </header>
  );
}
