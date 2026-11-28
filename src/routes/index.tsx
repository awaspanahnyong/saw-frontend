import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { ProductsPage } from '@/pages/Products/ProductsPage';
import { InventoryPage } from '@/pages/Inventory/InventoryPage';
import { ImportPage } from '@/pages/Import/ImportPage';
import { SawPage } from '@/pages/SAW/SawPage';
import { NaiveBayesPage } from '@/pages/NaiveBayes/NaiveBayesPage';
import { HistoryPage } from '@/pages/History/HistoryPage';
import { ReportsPage } from '@/pages/Reports/ReportsPage';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';

function NotFoundPage() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <HelpCircle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900">Halaman Tidak Ditemukan</h2>
      <p className="mt-1 text-sm text-slate-500 max-w-sm">
        Rute URL yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button>Kembali ke Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="import" element={<ImportPage />} />
        <Route path="saw" element={<SawPage />} />
        <Route path="naive-bayes" element={<NaiveBayesPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
