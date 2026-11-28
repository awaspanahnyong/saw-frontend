import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Toaster } from 'sonner';
import { isMockEnabled } from '@/utils/mockState';
import { AlertTriangle } from 'lucide-react';

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mockActive = isMockEnabled();

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onToggleMobileMenu={() => setMobileOpen(true)} />

        {mockActive && (
          <div className="no-print flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Mode Demo / Mock Adapter Aktif:</strong> Frontend menggunakan adapter demo lokal untuk presentasi dan pengetesan UI. Untuk menghubungkan ke backend Express asli, matikan mode demo melalui tombol di pojok kanan atas.
              </span>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
