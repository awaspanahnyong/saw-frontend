import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { calculateSaw } from '@/api/saw.api';
import { SawCalculateResponse, SawWeights } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PriorityBadge } from '@/components/shared/StatusBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { formatNumber, formatPercent } from '@/utils/format';
import {
  Calculator,
  Play,
  RotateCcw,
  BarChart2,
  Sliders,
  Calendar,
  Layers,
  Award,
  BookOpen,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { toast } from 'sonner';

export function SawPage() {
  const queryClient = useQueryClient();

  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-10-31');

  // Weights (default 0.35, 0.40, 0.25)
  const [weights, setWeights] = useState<SawWeights>({
    C1: 0.35,
    C2: 0.40,
    C3: 0.25,
  });

  const [activeTab, setActiveTab] = useState<'ranking' | 'normalized' | 'raw' | 'steps'>('ranking');
  const [result, setResult] = useState<SawCalculateResponse | null>(null);

  const calculateMutation = useMutation({
    mutationFn: calculateSaw,
    onSuccess: (data) => {
      setResult(data);
      toast.success('Kalkulasi SAW berhasil diselesaikan oleh server backend!');
      queryClient.invalidateQueries({ queryKey: ['sawHistory'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal mengeksekusi algoritma SAW.');
    },
  });

  const totalWeight = Number((weights.C1 + weights.C2 + weights.C3).toFixed(2));
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.001;

  const handleRunCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isWeightValid) {
      toast.error('Total bobot kriteria harus tepat sama dengan 1.00 (100%)');
      return;
    }
    calculateMutation.mutate({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      weights,
    });
  };

  const handleResetWeights = () => {
    setWeights({ C1: 0.35, C2: 0.40, C3: 0.25 });
  };

  // Color mapping for ranking bars
  const getRankColor = (rank: number) => {
    if (rank === 1) return '#e11d48'; // Top restock priority: crimson
    if (rank <= 3) return '#f59e0b'; // High restock: amber
    if (rank <= 6) return '#3b82f6'; // Medium restock: blue
    return '#94a3b8'; // Low restock: slate
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sistem Pendukung Keputusan SAW (Simple Additive Weighting)"
        description="Penentuan ranking prioritas restock produk berdasarkan kriteria penjualan, sisa stok, dan frekuensi krisis stok"
      />

      {/* Configuration Form */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-slate-600" />
              <CardTitle className="text-base font-semibold">Konfigurasi Parameter Analisis & Bobot Kriteria</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={handleResetWeights} className="text-xs text-slate-500">
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Bobot Default
            </Button>
          </div>
          <CardDescription>
            Tentukan periode tanggal data dan sesuaikan preferensi pembobotan kriteria keputusan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunCalculate} className="space-y-6">
            {/* Date Range Selection */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" /> Tanggal Mulai Periode
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" /> Tanggal Selesai Periode
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1"
                  required
                />
              </div>
            </div>

            {/* Criteria & Weight Configuration */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Pembobotan Kriteria ($W$)
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    isWeightValid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  Total Bobot: {(totalWeight * 100).toFixed(0)}% / 100%
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* C1 */}
                <div className="rounded-lg bg-white p-3.5 border border-slate-200/80 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">C1: Total Jumlah Terjual</span>
                    <Badge variant="success" className="text-[10px]">Benefit</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Semakin tinggi penjualan, semakin prioritas untuk direstock.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="0.90"
                      value={weights.C1}
                      onChange={(e) => setWeights({ ...weights, C1: parseFloat(e.target.value) || 0 })}
                      className="h-8 text-sm"
                    />
                    <span className="text-xs font-semibold text-slate-600 w-12">
                      {(weights.C1 * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* C2 */}
                <div className="rounded-lg bg-white p-3.5 border border-slate-200/80 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">C2: Rata-rata Stok Akhir</span>
                    <Badge variant="destructive" className="text-[10px]">Cost</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Semakin sedikit sisa stok akhir, semakin darurat prioritasnya.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="0.90"
                      value={weights.C2}
                      onChange={(e) => setWeights({ ...weights, C2: parseFloat(e.target.value) || 0 })}
                      className="h-8 text-sm"
                    />
                    <span className="text-xs font-semibold text-slate-600 w-12">
                      {(weights.C2 * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* C3 */}
                <div className="rounded-lg bg-white p-3.5 border border-slate-200/80 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">C3: Frekuensi Status Restock</span>
                    <Badge variant="success" className="text-[10px]">Benefit</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Berapa kali produk masuk status kritis 'RESTOCK' di log harian.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="0.90"
                      value={weights.C3}
                      onChange={(e) => setWeights({ ...weights, C3: parseFloat(e.target.value) || 0 })}
                      className="h-8 text-sm"
                    />
                    <span className="text-xs font-semibold text-slate-600 w-12">
                      {(weights.C3 * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <Button
                type="submit"
                disabled={!isWeightValid || calculateMutation.isPending}
                isLoading={calculateMutation.isPending}
                className="gap-2"
              >
                <Play className="h-4 w-4" /> Eksekusi Perhitungan SAW
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Output / Results Section */}
      {result ? (
        <div className="space-y-6">
          {/* Top Priority Highlight Card */}
          {result.ranking && result.ranking.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                      Rekomendasi Prioritas Utama #1
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">
                      {result.ranking[0].name} ({result.ranking[0].code})
                    </h3>
                    <p className="text-xs text-slate-600">
                      Kategori: {result.ranking[0].category} • Skor Preferensi SAW: <strong className="text-rose-700">{result.ranking[0].score.toFixed(4)}</strong>
                    </p>
                  </div>
                </div>
                <div>
                  <PriorityBadge priority={result.ranking[0].priorityRecommendation} />
                </div>
              </div>
            </div>
          )}

          {/* Ranking Bar Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base font-semibold">Visualisasi Ranking Skor Preferensi ($V_i$)</CardTitle>
                <CardDescription>Perbandingan nilai preferensi akhir seluruh alternatif produk</CardDescription>
              </div>
              <BarChart2 className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={result.ranking}
                    margin={{ top: 10, right: 10, left: -20, bottom: 40 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="code"
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      angle={-30}
                      textAnchor="end"
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <Tooltip
                      formatter={(val: number, _, item) => [
                        `${val.toFixed(4)} (Rank #${item.payload.rank} - ${item.payload.priorityRecommendation})`,
                        item.payload.name,
                      ]}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {result.ranking.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getRankColor(entry.rank)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Interactive Calculation Matrix Tabs */}
          <Card>
            <CardHeader className="border-b border-slate-100 pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">Matriks Komputasi Algoritma SAW</CardTitle>
                  <CardDescription>Langkah-langkah matematis dari matriks keputusan hingga perankingan</CardDescription>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    onClick={() => setActiveTab('ranking')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      activeTab === 'ranking' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ranking Akhir
                  </button>
                  <button
                    onClick={() => setActiveTab('normalized')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      activeTab === 'normalized' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Matriks Ternormalisasi (R)
                  </button>
                  <button
                    onClick={() => setActiveTab('raw')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      activeTab === 'raw' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Matriks Keputusan (X)
                  </button>
                  <button
                    onClick={() => setActiveTab('steps')}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      activeTab === 'steps' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Rumus & Penjelasan
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Tab 1: Ranking Akhir */}
              {activeTab === 'ranking' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4 text-center">Rank</th>
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Nama Barang</th>
                        <th className="py-3 px-4">Kategori</th>
                        <th className="py-3 px-4 text-center">C1 (Terjual)</th>
                        <th className="py-3 px-4 text-center">C2 (Stok Akhir)</th>
                        <th className="py-3 px-4 text-center">C3 (Frekuensi)</th>
                        <th className="py-3 px-4 text-center">Skor ($V_i$)</th>
                        <th className="py-3 px-4 text-center">Prioritas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.ranking.map((row) => (
                        <tr key={row.productId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 text-center font-bold text-slate-900">
                            #{row.rank}
                          </td>
                          <td className="py-3 px-4 font-mono font-medium text-slate-800">
                            {row.code}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-900">
                            {row.name}
                          </td>
                          <td className="py-3 px-4 text-slate-500 text-xs">
                            {row.category}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {row.rawCriteria.C1}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {row.rawCriteria.C2}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {row.rawCriteria.C3}
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-blue-600">
                            {row.score.toFixed(4)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <PriorityBadge priority={row.priorityRecommendation} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 2: Matriks Ternormalisasi (R) */}
              {activeTab === 'normalized' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Nama Produk</th>
                        <th className="py-3 px-4 text-center">R1 (Benefit) - W: {weights.C1}</th>
                        <th className="py-3 px-4 text-center">R2 (Cost) - W: {weights.C2}</th>
                        <th className="py-3 px-4 text-center">R3 (Benefit) - W: {weights.C3}</th>
                        <th className="py-3 px-4 text-center">Skor Akhir ($V_i$)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-xs">
                      {result.ranking.map((row) => (
                        <tr key={row.productId} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-slate-800">{row.code}</td>
                          <td className="py-3 px-4 font-sans text-sm text-slate-800">{row.name}</td>
                          <td className="py-3 px-4 text-center text-emerald-700">
                            {row.normalizedCriteria.C1.toFixed(4)}
                          </td>
                          <td className="py-3 px-4 text-center text-amber-700">
                            {row.normalizedCriteria.C2.toFixed(4)}
                          </td>
                          <td className="py-3 px-4 text-center text-emerald-700">
                            {row.normalizedCriteria.C3.toFixed(4)}
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-blue-600">
                            {row.score.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3: Matriks Keputusan (X) */}
              {activeTab === 'raw' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Nama Produk</th>
                        <th className="py-3 px-4 text-center">X1: Total Terjual (Unit)</th>
                        <th className="py-3 px-4 text-center">X2: Rata-rata Sisa Stok</th>
                        <th className="py-3 px-4 text-center">X3: Frekuensi Krisis Restock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {result.ranking.map((row) => (
                        <tr key={row.productId} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-mono font-semibold text-slate-800">{row.code}</td>
                          <td className="py-3 px-4 font-medium text-slate-900">{row.name}</td>
                          <td className="py-3 px-4 text-center font-semibold text-slate-700">{row.rawCriteria.C1}</td>
                          <td className="py-3 px-4 text-center font-semibold text-slate-700">{row.rawCriteria.C2}</td>
                          <td className="py-3 px-4 text-center font-semibold text-slate-700">{row.rawCriteria.C3}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 4: Penjelasan Akademik */}
              {activeTab === 'steps' && (
                <div className="p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
                  <h4 className="font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-600" /> Tahapan Komputasi Simple Additive Weighting (SAW)
                  </h4>
                  <p>
                    Metode SAW sering juga dikenal dengan istilah metode penjumlahan terbobot. Konsep dasarnya adalah mencari penjumlahan terbobot dari rating kinerja pada setiap alternatif di semua kriteria.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-semibold text-slate-900 text-xs mb-1">1. Normalisasi Kriteria Benefit</p>
                      <p className="text-xs font-mono text-emerald-800 mb-1">R_ij = X_ij / Max(X_ij)</p>
                      <p className="text-[11px] text-slate-500">
                        Diterapkan untuk kriteria C1 (Total Terjual) dan C3 (Frekuensi Restock) di mana nilai semakin besar memberikan dampak prioritas semakin tinggi.
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-semibold text-slate-900 text-xs mb-1">2. Normalisasi Kriteria Cost</p>
                      <p className="text-xs font-mono text-amber-800 mb-1">R_ij = Min(X_ij) / X_ij</p>
                      <p className="text-[11px] text-slate-500">
                        Diterapkan untuk kriteria C2 (Rata-rata Sisa Stok Akhir), di mana nilai stok yang semakin sedikit menunjukkan kondisi yang lebih genting untuk restock.
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-semibold text-slate-900 text-xs mb-1">3. Perangkingan Preferensi ($V_i$)</p>
                      <p className="text-xs font-mono text-blue-800 mb-1">V_i = Σ (W_j * R_ij)</p>
                      <p className="text-[11px] text-slate-500">
                        Nilai preferensi ($V_i$) yang lebih besar mengindikasikan bahwa produk tersebut memiliki prioritas pemesanan ulang (restock) yang lebih diutamakan.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <EmptyState
          title="Belum Ada Hasil Perhitungan"
          description="Klik tombol 'Eksekusi Perhitungan SAW' di atas untuk memproses data dari backend Express."
          icon={<Calculator className="h-6 w-6 text-slate-400" />}
        />
      )}
    </div>
  );
}
