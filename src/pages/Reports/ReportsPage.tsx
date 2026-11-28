import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '@/api/dashboard.api';
import { getSawHistory, getSawResultById } from '@/api/saw.api';
import { getNaiveBayesHistory, getNaiveBayesResultById } from '@/api/naive-bayes.api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { PriorityBadge } from '@/components/shared/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateIndo, formatDateTimeIndo, formatNumber, formatPercent, formatRupiah } from '@/utils/format';
import {
  Printer,
  FileText,
  Download,
  Calendar,
  Layers,
  Award,
  CheckCircle2,
  AlertTriangle,
  Building2,
} from 'lucide-react';

export function ReportsPage() {
  const [reportType, setReportType] = useState<'comprehensive' | 'saw' | 'nb'>('comprehensive');
  const currentDate = new Date();

  // Queries for real data
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  });

  const { data: sawHistory, isLoading: isSawHistLoading } = useQuery({
    queryKey: ['sawHistory', 1],
    queryFn: () => getSawHistory({ page: 1, limit: 1 }),
  });

  const latestSawId = sawHistory?.runs?.[0]?.id;
  const { data: latestSawResult } = useQuery({
    queryKey: ['sawResultDetail', latestSawId],
    queryFn: () => getSawResultById(latestSawId!),
    enabled: !!latestSawId,
  });

  const { data: nbHistory, isLoading: isNbHistLoading } = useQuery({
    queryKey: ['naiveBayesHistory', 1],
    queryFn: () => getNaiveBayesHistory({ page: 1, limit: 1 }),
  });

  const latestNbId = nbHistory?.runs?.[0]?.id;
  const { data: latestNbResult } = useQuery({
    queryKey: ['nbResultDetail', latestNbId],
    queryFn: () => getNaiveBayesResultById(latestNbId!),
    enabled: !!latestNbId,
  });

  const handlePrint = () => {
    window.print();
  };

  const isLoading = isDashboardLoading || isSawHistLoading || isNbHistLoading;

  return (
    <div className="space-y-6">
      {/* Page Header (Hidden on Print) */}
      <div className="no-print">
        <PageHeader
          title="Laporan & Ringkasan Akademik"
          description="Cetak dokumen evaluasi sistem pendukung keputusan SAW & Naive Bayes untuk dokumentasi dan presentasi tugas akhir"
          actions={
            <div className="flex items-center gap-2">
              <Select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-56 text-xs"
              >
                <option value="comprehensive">Laporan Komprehensif (Lengkap)</option>
                <option value="saw">Khusus Analisis SAW</option>
                <option value="nb">Khusus Klasifikasi Naive Bayes</option>
              </Select>
              <Button onClick={handlePrint} className="gap-2">
                <Printer className="h-4 w-4" /> Cetak / Unduh PDF
              </Button>
            </div>
          }
        />
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8 space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      ) : (
        /* Printable Document Sheet */
        <div className="bg-white p-8 md:p-12 rounded-xl border border-slate-200 shadow-sm print:border-none print:shadow-none print:p-0 text-slate-900">
          {/* Document Header / Kop Surat */}
          <div className="border-b-2 border-slate-900 pb-6 mb-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Laporan Resmi Sistem Pendukung Keputusan
                </span>
                <h1 className="mt-1 text-xl md:text-2xl font-black text-slate-900 leading-tight">
                  Sistem Pendukung Keputusan Prioritas Restock dan Klasifikasi Produk Menggunakan Metode SAW dan Naive Bayes
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Implementasi Integrasi Metode Simple Additive Weighting (SAW) & Algoritma Hybrid Naive Bayes
                </p>
              </div>
              <div className="text-right text-xs shrink-0">
                <p className="font-semibold text-slate-800">Tanggal Cetak:</p>
                <p className="text-slate-600">{formatDateIndo(currentDate, 'dd MMMM yyyy')}</p>
                <p className="text-[11px] text-slate-400 mt-1">Dicetak oleh: Administrator</p>
              </div>
            </div>
          </div>

          {/* Section 1: Ringkasan Dataset & Inventaris */}
          {(reportType === 'comprehensive' || reportType === 'saw') && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-2 mb-3">
                1. Ringkasan Eksekutif Dataset Inventaris
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  <span className="text-slate-500 block">Total Master Produk</span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatNumber(dashboardData?.overview.totalProducts)} Produk
                  </span>
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  <span className="text-slate-500 block">Total Log Penjualan</span>
                  <span className="text-lg font-bold text-slate-900">
                    {formatNumber(dashboardData?.overview.totalSalesRecords)} Record
                  </span>
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  <span className="text-slate-500 block">Status Aman</span>
                  <span className="text-lg font-bold text-emerald-700">
                    {formatNumber(dashboardData?.overview.totalAman)} Record
                  </span>
                </div>
                <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  <span className="text-slate-500 block">Status Restock (Kritis)</span>
                  <span className="text-lg font-bold text-amber-700">
                    {formatNumber(dashboardData?.overview.totalRestock)} Record
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Hasil Analisis Perankingan SAW */}
          {(reportType === 'comprehensive' || reportType === 'saw') && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-2 mb-3">
                2. Hasil Perangkingan Prioritas Restock Produk (Metode SAW)
              </h2>
              <p className="text-xs text-slate-600 mb-3">
                Pembobotan yang digunakan: Total Penjualan ($C_1 = 35\%$), Sisa Stok Akhir ($C_2 = 40\%$), Frekuensi Status Restock ($C_3 = 25\%$).
              </p>

              {latestSawResult?.ranking ? (
                <table className="w-full text-left text-xs border border-slate-200">
                  <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 font-semibold">
                    <tr>
                      <th className="p-2.5 text-center">Peringkat</th>
                      <th className="p-2.5">Kode</th>
                      <th className="p-2.5">Nama Produk</th>
                      <th className="p-2.5">Kategori</th>
                      <th className="p-2.5 text-center">Terjual (C1)</th>
                      <th className="p-2.5 text-center">Stok Akhir (C2)</th>
                      <th className="p-2.5 text-center">Frekuensi (C3)</th>
                      <th className="p-2.5 text-center">Nilai Preferensi ($V_i$)</th>
                      <th className="p-2.5 text-center">Rekomendasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {latestSawResult.ranking.map((item) => (
                      <tr key={item.productId} className="hover:bg-slate-50">
                        <td className="p-2.5 text-center font-bold">#{item.rank}</td>
                        <td className="p-2.5 font-mono">{item.code}</td>
                        <td className="p-2.5 font-medium">{item.name}</td>
                        <td className="p-2.5 text-slate-500">{item.category}</td>
                        <td className="p-2.5 text-center">{item.rawCriteria.C1}</td>
                        <td className="p-2.5 text-center">{item.rawCriteria.C2}</td>
                        <td className="p-2.5 text-center">{item.rawCriteria.C3}</td>
                        <td className="p-2.5 text-center font-mono font-bold text-slate-900">
                          {item.score.toFixed(4)}
                        </td>
                        <td className="p-2.5 text-center">
                          <PriorityBadge priority={item.priorityRecommendation} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Belum ada catatan hasil eksekusi SAW yang tersimpan di sistem.
                </p>
              )}
            </div>
          )}

          {/* Section 3: Hasil Evaluasi Klasifikasi Naive Bayes */}
          {(reportType === 'comprehensive' || reportType === 'nb') && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-2 mb-3">
                3. Evaluasi Kinerja Klasifikasi (Hybrid Naive Bayes)
              </h2>
              {latestNbResult ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="border border-slate-200 p-3 rounded-lg bg-emerald-50/30">
                      <span className="text-slate-500 block">Akurasi (Accuracy)</span>
                      <span className="text-base font-bold text-emerald-800">
                        {formatPercent(latestNbResult.metrics.accuracy * 100)}
                      </span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-lg bg-blue-50/30">
                      <span className="text-slate-500 block">Presisi (Precision)</span>
                      <span className="text-base font-bold text-blue-800">
                        {formatPercent(latestNbResult.metrics.precision * 100)}
                      </span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-lg bg-indigo-50/30">
                      <span className="text-slate-500 block">Sensitivitas (Recall)</span>
                      <span className="text-base font-bold text-indigo-800">
                        {formatPercent(latestNbResult.metrics.recall * 100)}
                      </span>
                    </div>
                    <div className="border border-slate-200 p-3 rounded-lg bg-amber-50/30">
                      <span className="text-slate-500 block">F1-Score</span>
                      <span className="text-base font-bold text-amber-800">
                        {formatPercent(latestNbResult.metrics.f1Score * 100)}
                      </span>
                    </div>
                  </div>

                  {/* Confusion Matrix Table */}
                  <div className="border border-slate-200 rounded-lg p-3 text-xs max-w-sm">
                    <p className="font-semibold text-slate-800 mb-2">Confusion Matrix Data Uji:</p>
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="p-1 text-slate-400"></th>
                          <th className="p-1 font-semibold text-emerald-700">Pred: AMAN</th>
                          <th className="p-1 font-semibold text-amber-700">Pred: RESTOCK</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <th className="p-1 text-left text-emerald-700 font-semibold">Aktual AMAN</th>
                          <td className="p-2 font-bold text-emerald-700 bg-emerald-50/30">
                            {latestNbResult.metrics.confusionMatrix.trueNegative} (TN)
                          </td>
                          <td className="p-2 text-rose-600 bg-rose-50/30">
                            {latestNbResult.metrics.confusionMatrix.falsePositive} (FP)
                          </td>
                        </tr>
                        <tr>
                          <th className="p-1 text-left text-amber-700 font-semibold">Aktual RESTOCK</th>
                          <td className="p-2 text-rose-600 bg-rose-50/30">
                            {latestNbResult.metrics.confusionMatrix.falseNegative} (FN)
                          </td>
                          <td className="p-2 font-bold text-amber-700 bg-amber-50/30">
                            {latestNbResult.metrics.confusionMatrix.truePositive} (TP)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Belum ada model Naive Bayes yang tersimpan di sistem.
                </p>
              )}
            </div>
          )}

          {/* Section 4: Kesimpulan & Rekomendasi Manajerial */}
          <div className="mb-8 border-t border-slate-200 pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">
              4. Kesimpulan dan Rekomendasi Bisnis
            </h2>
            <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
              <p>
                Berdasarkan kombinasi komputasi metode <strong>Simple Additive Weighting (SAW)</strong> dan klasifikasi <strong>Hybrid Naive Bayes</strong>, diperoleh kesimpulan operasional sebagai berikut:
              </p>
              <ul className="list-disc list-inside space-y-1.5 pl-2">
                <li>
                  Produk dengan ranking tertinggi pada analisis SAW menunjukkan perputaran penjualan yang cepat namun kerap mengalami sisa stok rendah, sehingga direkomendasikan untuk segera dilakukan pengadaan stok ulang (restock) ke vendor pemasok.
                </li>
                <li>
                  Model Naive Bayes berhasil mengenali pola transaksi kritis dengan akurasi tinggi, sehingga form inferensi real-time dapat digunakan oleh staf gudang saat menerima update stok harian untuk mendeteksi potensi stockout secara dini.
                </li>
                <li>
                  Manajemen persediaan disarankan menjaga buffer stock minimal untuk kategori produk dengan rasio restock di atas 30%.
                </li>
              </ul>
            </div>
          </div>

          {/* Document Footer Signatures */}
          <div className="mt-12 pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-center">
            <div>
              <p className="text-slate-500">Diverifikasi oleh,</p>
              <p className="font-semibold text-slate-800 mt-0.5">Penanggung Jawab Gudang</p>
              <div className="h-16" />
              <p className="font-medium text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                ( .................................................. )
              </p>
            </div>
            <div>
              <p className="text-slate-500">Disetujui oleh,</p>
              <p className="font-semibold text-slate-800 mt-0.5">Pemilik Usaha / Pimpinan</p>
              <div className="h-16" />
              <p className="font-medium text-slate-900 border-t border-slate-300 inline-block px-8 pt-1">
                ( .................................................. )
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
