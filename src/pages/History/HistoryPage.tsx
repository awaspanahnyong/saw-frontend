import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSawHistory, getSawResultById } from '@/api/saw.api';
import { getNaiveBayesHistory, getNaiveBayesResultById } from '@/api/naive-bayes.api';
import { SawRunSummary, NaiveBayesHistoryItem, SawCalculateResponse, NaiveBayesTrainResponse } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PriorityBadge } from '@/components/shared/StatusBadge';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { formatDateTimeIndo, formatDateIndo, formatPercent } from '@/utils/format';
import {
  History,
  Calculator,
  BrainCircuit,
  Eye,
  Award,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';

export function HistoryPage() {
  const [activeTab, setActiveTab] = useState<'saw' | 'nb'>('saw');
  const [sawPage, setSawPage] = useState(1);
  const [nbPage, setNbPage] = useState(1);
  const limit = 10;

  // Selected for detail modal
  const [selectedSawId, setSelectedSawId] = useState<string | null>(null);
  const [selectedNbId, setSelectedNbId] = useState<string | null>(null);

  // Queries for histories
  const {
    data: sawData,
    isLoading: isSawLoading,
    isError: isSawError,
    error: sawError,
    refetch: refetchSaw,
  } = useQuery({
    queryKey: ['sawHistory', sawPage],
    queryFn: () => getSawHistory({ page: sawPage, limit }),
    enabled: activeTab === 'saw',
  });

  const {
    data: nbData,
    isLoading: isNbLoading,
    isError: isNbError,
    error: nbError,
    refetch: refetchNb,
  } = useQuery({
    queryKey: ['naiveBayesHistory', nbPage],
    queryFn: () => getNaiveBayesHistory({ page: nbPage, limit }),
    enabled: activeTab === 'nb',
  });

  // Query for SAW detail modal
  const { data: sawDetail, isLoading: isSawDetailLoading } = useQuery({
    queryKey: ['sawResultDetail', selectedSawId],
    queryFn: () => getSawResultById(selectedSawId!),
    enabled: !!selectedSawId,
  });

  // Query for NB detail modal
  const { data: nbDetail, isLoading: isNbDetailLoading } = useQuery({
    queryKey: ['nbResultDetail', selectedNbId],
    queryFn: () => getNaiveBayesResultById(selectedNbId!),
    enabled: !!selectedNbId,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Eksekusi Analisis"
        description="Telusuri kembali log perhitungan algoritma SAW dan riwayat pelatihan model Naive Bayes terdahulu"
      />

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('saw')}
          className={`flex items-center gap-2 border-b-2 py-3 px-5 text-sm font-medium transition-colors ${
            activeTab === 'saw'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>Riwayat Perhitungan SAW</span>
          {sawData?.pagination && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-semibold">
              {sawData.pagination.total}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('nb')}
          className={`flex items-center gap-2 border-b-2 py-3 px-5 text-sm font-medium transition-colors ${
            activeTab === 'nb'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          <BrainCircuit className="h-4 w-4" />
          <span>Riwayat Model Naive Bayes</span>
          {nbData?.pagination && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-semibold">
              {nbData.pagination.total}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: SAW HISTORY */}
      {activeTab === 'saw' && (
        <Card>
          <CardContent className="p-0">
            {isSawLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : isSawError ? (
              <div className="p-6">
                <ErrorState
                  title="Gagal Memuat Riwayat SAW"
                  message={(sawError as Error)?.message}
                  onRetry={() => refetchSaw()}
                />
              </div>
            ) : !sawData?.runs || sawData.runs.length === 0 ? (
              <EmptyState
                title="Belum ada riwayat SAW"
                description="Lakukan perhitungan SAW pertama Anda di menu Analisis SAW."
              />
            ) : (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4">Waktu Eksekusi</th>
                        <th className="py-3 px-4">Periode Tanggal</th>
                        <th className="py-3 px-4">Bobot Kriteria (W)</th>
                        <th className="py-3 px-4">Rekomendasi Utama #1</th>
                        <th className="py-3 px-4 text-center">Alternatif</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sawData.runs.map((run) => (
                        <tr key={run.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                            {formatDateTimeIndo(run.createdAt)}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {formatDateIndo(run.startDate)} s/d {formatDateIndo(run.endDate)}
                          </td>
                          <td className="py-3 px-4 text-xs font-mono text-slate-600">
                            C1: {(run.weights.C1 * 100).toFixed(0)}%, C2: {(run.weights.C2 * 100).toFixed(0)}%, C3: {(run.weights.C3 * 100).toFixed(0)}%
                          </td>
                          <td className="py-3 px-4">
                            {run.topRank ? (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900">
                                  {run.topRank.name} ({run.topRank.code})
                                </span>
                                <PriorityBadge priority={run.topRank.priorityRecommendation} />
                              </div>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-600">
                            {run.totalAlternatives} produk
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedSawId(run.id)}
                              className="h-8 gap-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" /> Detail
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {sawData.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6">
                    <p className="text-xs text-slate-500">
                      Halaman {sawData.pagination.page} dari {sawData.pagination.totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSawPage((p) => Math.max(1, p - 1))}
                        disabled={sawData.pagination.page <= 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSawPage((p) => Math.min(sawData.pagination.totalPages, p + 1))}
                        disabled={sawData.pagination.page >= sawData.pagination.totalPages}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 2: NAIVE BAYES HISTORY */}
      {activeTab === 'nb' && (
        <Card>
          <CardContent className="p-0">
            {isNbLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : isNbError ? (
              <div className="p-6">
                <ErrorState
                  title="Gagal Memuat Riwayat Naive Bayes"
                  message={(nbError as Error)?.message}
                  onRetry={() => refetchNb()}
                />
              </div>
            ) : !nbData?.runs || nbData.runs.length === 0 ? (
              <EmptyState
                title="Belum ada riwayat model Naive Bayes"
                description="Latih model pertama Anda di menu Naive Bayes."
              />
            ) : (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4">Waktu Training</th>
                        <th className="py-3 px-4">Tipe Model</th>
                        <th className="py-3 px-4 text-center">Data Latih/Uji</th>
                        <th className="py-3 px-4 text-center">Akurasi</th>
                        <th className="py-3 px-4 text-center">Presisi</th>
                        <th className="py-3 px-4 text-center">Recall</th>
                        <th className="py-3 px-4 text-center">F1-Score</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {nbData.runs.map((run) => (
                        <tr key={run.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                            {formatDateTimeIndo(run.createdAt)}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-800 font-medium">
                            {run.modelType}
                          </td>
                          <td className="py-3 px-4 text-center text-xs text-slate-600">
                            {run.datasetSummary?.trainingCount} / {run.datasetSummary?.testingCount} sampel
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-emerald-600">
                            {formatPercent(run.metrics.accuracy * 100)}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {formatPercent(run.metrics.precision * 100)}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {formatPercent(run.metrics.recall * 100)}
                          </td>
                          <td className="py-3 px-4 text-center font-semibold text-amber-600">
                            {formatPercent(run.metrics.f1Score * 100)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedNbId(run.id)}
                              className="h-8 gap-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" /> Detail
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {nbData.pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6">
                    <p className="text-xs text-slate-500">
                      Halaman {nbData.pagination.page} dari {nbData.pagination.totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNbPage((p) => Math.max(1, p - 1))}
                        disabled={nbData.pagination.page <= 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNbPage((p) => Math.min(nbData.pagination.totalPages, p + 1))}
                        disabled={nbData.pagination.page >= nbData.pagination.totalPages}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Modal Detail SAW */}
      <Dialog open={!!selectedSawId} onOpenChange={(open) => !open && setSelectedSawId(null)}>
        <DialogHeader>
          <DialogTitle>Detail Hasil Perhitungan SAW</DialogTitle>
          <DialogDescription>ID Run: {selectedSawId}</DialogDescription>
        </DialogHeader>
        {isSawDetailLoading ? (
          <div className="py-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : sawDetail ? (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto text-sm">
            <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1">
              <p>
                <strong>Periode Data:</strong> {formatDateIndo(sawDetail.period?.startDate)} s/d{' '}
                {formatDateIndo(sawDetail.period?.endDate)}
              </p>
              <p>
                <strong>Bobot ($W$):</strong> C1: {sawDetail.weights?.C1}, C2: {sawDetail.weights?.C2}, C3: {sawDetail.weights?.C3}
              </p>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-semibold border-b">
                <tr>
                  <th className="p-2 text-center">Rank</th>
                  <th className="p-2">Kode</th>
                  <th className="p-2">Nama</th>
                  <th className="p-2 text-center">Skor ($V_i$)</th>
                  <th className="p-2 text-center">Prioritas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sawDetail.ranking?.map((r) => (
                  <tr key={r.productId}>
                    <td className="p-2 text-center font-bold">#{r.rank}</td>
                    <td className="p-2 font-mono">{r.code}</td>
                    <td className="p-2 font-medium">{r.name}</td>
                    <td className="p-2 text-center font-bold text-blue-600">{r.score.toFixed(4)}</td>
                    <td className="p-2 text-center"><PriorityBadge priority={r.priorityRecommendation} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => setSelectedSawId(null)}>
            Tutup
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Modal Detail Naive Bayes */}
      <Dialog open={!!selectedNbId} onOpenChange={(open) => !open && setSelectedNbId(null)}>
        <DialogHeader>
          <DialogTitle>Detail Metrik Evaluasi Model Naive Bayes</DialogTitle>
          <DialogDescription>ID Run: {selectedNbId}</DialogDescription>
        </DialogHeader>
        {isNbDetailLoading ? (
          <div className="py-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : nbDetail ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
                <span className="text-emerald-700 font-medium">Akurasi Pengujian</span>
                <p className="text-xl font-bold text-emerald-900 mt-1">
                  {formatPercent(nbDetail.metrics.accuracy * 100)}
                </p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3 border border-blue-200">
                <span className="text-blue-700 font-medium">F1-Score</span>
                <p className="text-xl font-bold text-blue-900 mt-1">
                  {formatPercent(nbDetail.metrics.f1Score * 100)}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 text-xs">
              <p className="font-semibold text-slate-800 mb-2">Confusion Matrix Data Uji:</p>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-slate-500 block">True Negative (TN)</span>
                  <span className="font-bold text-slate-800">{nbDetail.metrics.confusionMatrix.trueNegative}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-slate-500 block">False Positive (FP)</span>
                  <span className="font-bold text-rose-600">{nbDetail.metrics.confusionMatrix.falsePositive}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-slate-500 block">False Negative (FN)</span>
                  <span className="font-bold text-rose-600">{nbDetail.metrics.confusionMatrix.falseNegative}</span>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-slate-500 block">True Positive (TP)</span>
                  <span className="font-bold text-slate-800">{nbDetail.metrics.confusionMatrix.truePositive}</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => setSelectedNbId(null)}>
            Tutup
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
