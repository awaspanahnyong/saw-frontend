import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '@/api/dashboard.api';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { formatRupiah, formatNumber, formatPercent } from '@/utils/format';
import {
  Package,
  Layers,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Calculator,
  BrainCircuit,
  ArrowRight,
  BarChart3,
  PieChart as PieIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const CATEGORY_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
const STATUS_COLORS = ['#10b981', '#f59e0b'];

export function DashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard SPK Restock" description="Memuat metrik inventaris..." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard SPK Restock" description="Ringkasan analisis inventaris dan status restock" />
        <ErrorState
          title="Gagal Memuat Dashboard"
          message={(error as Error)?.message || 'Terjadi kesalahan saat mengambil data dashboard.'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const overview = data?.overview;
  const sales = data?.salesSummary;
  const categoryStats = data?.categoryStats || [];

  const pieData = [
    { name: 'Status AMAN', value: overview?.totalAman || 0 },
    { name: 'Status RESTOCK', value: overview?.totalRestock || 0 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard SPK Restock"
        description="Sistem Pendukung Keputusan Prioritas Restock & Klasifikasi Persediaan"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Perbarui Data
          </Button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Produk"
          value={formatNumber(overview?.totalProducts)}
          description="Master produk aktif di sistem"
          icon={<Package className="h-5 w-5 text-blue-500" />}
        />
        <StatCard
          title="Total Catatan Log"
          value={formatNumber(overview?.totalSalesRecords)}
          description="Data histori penjualan & stok"
          icon={<Layers className="h-5 w-5 text-indigo-500" />}
        />
        <StatCard
          title="Status Aman"
          value={formatNumber(overview?.totalAman)}
          description="Stok mencukupi permintaan"
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          trend={{
            value: formatPercent(
              overview?.totalSalesRecords ? ((overview?.totalAman || 0) / overview.totalSalesRecords) * 100 : 0
            ),
            isPositive: true,
          }}
        />
        <StatCard
          title="Status Restock"
          value={formatNumber(overview?.totalRestock)}
          description={`Tingkat restock ${formatPercent(overview?.restockRatePercent)}`}
          icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
          trend={{
            value: formatPercent(overview?.restockRatePercent),
            isPositive: false,
          }}
        />
      </div>

      {/* Revenue & Sales Summary Banner */}
      <Card className="border-slate-200/80 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300 border border-slate-700">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Ringkasan Penjualan Transaksi
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                {formatRupiah(sales?.estimatedTotalRevenue)}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Total {formatNumber(sales?.totalSold)} item terjual • Rata-rata {formatNumber(sales?.averageSoldPerRecord, 2)} unit per transaksi
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/saw">
                <Button variant="secondary" size="sm" className="gap-2 bg-white text-slate-900 hover:bg-slate-100">
                  <Calculator className="h-4 w-4" /> Hitung SAW
                </Button>
              </Link>
              <Link to="/naive-bayes">
                <Button variant="outline" size="sm" className="gap-2 border-slate-700 bg-slate-800 text-white hover:bg-slate-700">
                  <BrainCircuit className="h-4 w-4" /> Prediksi Stok
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category Comparison Bar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Penjualan & Status Stok per Kategori</CardTitle>
              <CardDescription>Perbandingan jumlah terjual dan frekuensi restock berdasarkan kategori</CardDescription>
            </div>
            <BarChart3 className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="category" tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="totalSold" name="Total Terjual (Unit)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="amanCount" name="Status Aman" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="restockCount" name="Status Restock" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Ratio Pie Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Proporsi Status Persediaan</CardTitle>
              <CardDescription>Persentase status Aman vs Restock</CardDescription>
            </div>
            <PieIcon className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [
                      `${formatNumber(val)} record (${formatPercent(
                        overview?.totalSalesRecords ? (val / overview.totalSalesRecords) * 100 : 0
                      )})`,
                      'Jumlah',
                    ]}
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-center gap-6 text-xs font-medium">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-slate-700">Aman ({formatNumber(overview?.totalAman)})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span className="text-slate-700">Restock ({formatNumber(overview?.totalRestock)})</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Rincian Kategori Produk</CardTitle>
          <CardDescription>Statistik penjualan dan status persediaan berdasarkan kategori</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Jumlah Produk</th>
                  <th className="py-3 px-4">Total Terjual</th>
                  <th className="py-3 px-4">Estimasi Pendapatan</th>
                  <th className="py-3 px-4">Status Aman</th>
                  <th className="py-3 px-4">Status Restock</th>
                  <th className="py-3 px-4">Rasio Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categoryStats.map((cat, idx) => {
                  const total = cat.amanCount + cat.restockCount;
                  const rate = total > 0 ? (cat.restockCount / total) * 100 : 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">{cat.category}</td>
                      <td className="py-3 px-4 text-slate-600">{cat.productCount} produk</td>
                      <td className="py-3 px-4 text-slate-600">{formatNumber(cat.totalSold)} item</td>
                      <td className="py-3 px-4 font-medium text-slate-900">{formatRupiah(cat.estimatedRevenue)}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          {cat.amanCount} record
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                          {cat.restockCount} record
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {formatPercent(rate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
