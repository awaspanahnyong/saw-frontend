import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { trainNaiveBayes, predictNaiveBayes } from '@/api/naive-bayes.api';
import {
  NaiveBayesTrainResponse,
  NaiveBayesPredictResponse,
  NaiveBayesPredictRequest,
} from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatNumber, formatPercent } from '@/utils/format';
import {
  BrainCircuit,
  Cpu,
  Target,
  Sparkles,
  Layers,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import { toast } from 'sonner';

export function NaiveBayesPage() {
  const queryClient = useQueryClient();

  // Training parameters
  const [trainingRatio, setTrainingRatio] = useState(0.8);
  const [randomSeed, setRandomSeed] = useState(42);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'sold',
    'openingStock',
    'category',
  ]);

  const [trainResult, setTrainResult] = useState<NaiveBayesTrainResponse | null>(null);

  // Prediction Form State
  const [predictForm, setPredictForm] = useState<NaiveBayesPredictRequest>({
    sold: 10,
    openingStock: 12,
    closingStock: 2,
    category: 'Food',
  });
  const [predictResult, setPredictResult] = useState<NaiveBayesPredictResponse | null>(null);

  // Train Model Mutation
  const trainMutation = useMutation({
    mutationFn: trainNaiveBayes,
    onSuccess: (data) => {
      setTrainResult(data);
      toast.success(
        `Model Naive Bayes berhasil dilatih! Akurasi: ${(data.metrics.accuracy * 100).toFixed(2)}%`
      );
      queryClient.invalidateQueries({ queryKey: ['naiveBayesHistory'] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal melatih model Naive Bayes.');
    },
  });

  // Predict Status Mutation
  const predictMutation = useMutation({
    mutationFn: predictNaiveBayes,
    onSuccess: (data) => {
      setPredictResult(data);
      toast.success(`Prediksi berhasil: ${data.prediction.status}`);
    },
    onError: (err: any) => {
      toast.error(err.message || 'Gagal melakukan inferensi prediksi.');
    },
  });

  const handleRunTrain = (e: React.FormEvent) => {
    e.preventDefault();
    trainMutation.mutate({
      trainingRatio,
      randomSeed,
      featureColumns: selectedFeatures,
    });
  };

  const handleRunPredict = (e: React.FormEvent) => {
    e.preventDefault();
    if (predictForm.sold < 0 || predictForm.openingStock < 0) {
      toast.error('Nilai stok dan penjualan tidak boleh negatif.');
      return;
    }
    // Calculate closingStock automatically if not specified: opening - sold
    const payload = {
      ...predictForm,
      closingStock: predictForm.closingStock ?? (predictForm.openingStock - predictForm.sold),
      modelRunId: trainResult?.runId || undefined,
    };
    predictMutation.mutate(payload);
  };

  const cm = trainResult?.metrics.confusionMatrix;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Klasifikasi & Prediksi Naive Bayes"
        description="Pelatihan model Hybrid Naive Bayes (Gaussian-Categorical) dan pengujian inferensi status restock secara langsung"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Training & Evaluation (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Training Configuration Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Cpu className="h-4 w-4 text-slate-700" /> Konfigurasi Pelatihan Model
              </CardTitle>
              <CardDescription>
                Tentukan proporsi data latih/uji dan inisialisasi random seed untuk evaluasi model.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRunTrain} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Rasio Data Latih (Training Ratio)</label>
                    <Select
                      value={trainingRatio.toString()}
                      onChange={(e) => setTrainingRatio(parseFloat(e.target.value))}
                      className="mt-1"
                    >
                      <option value="0.7">70% Training / 30% Testing</option>
                      <option value="0.75">75% Training / 25% Testing</option>
                      <option value="0.8">80% Training / 20% Testing (Rekomendasi)</option>
                      <option value="0.85">85% Training / 15% Testing</option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Random Seed</label>
                    <Input
                      type="number"
                      value={randomSeed}
                      onChange={(e) => setRandomSeed(parseInt(e.target.value) || 42)}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Fitur Prediktor yang Digunakan</label>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 font-medium border border-slate-200">
                      ✓ Jumlah Terjual (Gaussian)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 font-medium border border-slate-200">
                      ✓ Stok Awal (Gaussian)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 font-medium border border-slate-200">
                      ✓ Kategori Barang (Categorical)
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={trainMutation.isPending}
                    isLoading={trainMutation.isPending}
                    className="gap-2"
                  >
                    <Play className="h-4 w-4" /> Latih & Evaluasi Model
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Model Evaluation Metrics Cards */}
          {trainResult ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Metrik Evaluasi Model ({trainResult.modelType})
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <StatCard
                    title="Akurasi"
                    value={formatPercent(trainResult.metrics.accuracy * 100)}
                    description="Persentase tebakan benar"
                    className="border-emerald-200 bg-emerald-50/20"
                  />
                  <StatCard
                    title="Presisi"
                    value={formatPercent(trainResult.metrics.precision * 100)}
                    description="Ketepatan prediksi RESTOCK"
                    className="border-blue-200 bg-blue-50/20"
                  />
                  <StatCard
                    title="Recall"
                    value={formatPercent(trainResult.metrics.recall * 100)}
                    description="Sensitivitas deteksi restock"
                    className="border-indigo-200 bg-indigo-50/20"
                  />
                  <StatCard
                    title="F1-Score"
                    value={formatPercent(trainResult.metrics.f1Score * 100)}
                    description="Harmoni presisi & recall"
                    className="border-amber-200 bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Confusion Matrix Table */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Confusion Matrix (Testing Set)</CardTitle>
                  <CardDescription>
                    Hasil pengujian pada {trainResult.datasetSummary.testingCount} sampel data uji
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full max-w-md mx-auto text-center border-collapse text-xs">
                      <thead>
                        <tr>
                          <th className="border-b border-r border-slate-200 p-2 text-slate-400 font-normal">
                            Aktual \ Prediksi
                          </th>
                          <th className="border-b border-slate-200 p-2 font-semibold text-emerald-700 bg-emerald-50/50">
                            Prediksi AMAN
                          </th>
                          <th className="border-b border-slate-200 p-2 font-semibold text-amber-700 bg-amber-50/50">
                            Prediksi RESTOCK
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th className="border-r border-b border-slate-200 p-2 text-left font-semibold text-emerald-700 bg-emerald-50/30">
                            Aktual AMAN
                          </th>
                          <td className="border-r border-b border-slate-200 p-3 font-bold text-slate-800 bg-white">
                            <span className="text-base font-bold text-emerald-600">{cm?.trueNegative ?? 0}</span>
                            <span className="block text-[10px] text-slate-400 font-normal">True Negative (TN)</span>
                          </td>
                          <td className="border-b border-slate-200 p-3 text-slate-800 bg-rose-50/30">
                            <span className="text-base font-bold text-rose-600">{cm?.falsePositive ?? 0}</span>
                            <span className="block text-[10px] text-slate-400 font-normal">False Positive (FP)</span>
                          </td>
                        </tr>
                        <tr>
                          <th className="border-r border-slate-200 p-2 text-left font-semibold text-amber-700 bg-amber-50/30">
                            Aktual RESTOCK
                          </th>
                          <td className="border-r border-slate-200 p-3 text-slate-800 bg-rose-50/30">
                            <span className="text-base font-bold text-rose-600">{cm?.falseNegative ?? 0}</span>
                            <span className="block text-[10px] text-slate-400 font-normal">False Negative (FN)</span>
                          </td>
                          <td className="p-3 font-bold text-slate-800 bg-white">
                            <span className="text-base font-bold text-amber-600">{cm?.truePositive ?? 0}</span>
                            <span className="block text-[10px] text-slate-400 font-normal">True Positive (TP)</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200">
                    <p>
                      <strong>Dataset Summary:</strong> Total {trainResult.datasetSummary.totalSamples} baris •{' '}
                      {trainResult.datasetSummary.trainingCount} data latih ({(trainResult.datasetSummary.trainingRatio * 100).toFixed(0)}%) •{' '}
                      {trainResult.datasetSummary.testingCount} data uji
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
              <BrainCircuit className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-700">Model Belum Dilatih</p>
              <p className="text-xs text-slate-400 mt-1">
                Klik tombol "Latih & Evaluasi Model" di atas untuk melihat akurasi, presisi, dan confusion matrix.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Instant Prediction Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-600" /> Form Prediksi Status Restock
              </CardTitle>
              <CardDescription>
                Masukkan data penjualan dan stok untuk mengklasifikasi status persediaan secara instan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRunPredict} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Kategori Barang</label>
                  <Select
                    value={predictForm.category}
                    onChange={(e) => setPredictForm({ ...predictForm, category: e.target.value })}
                    className="mt-1"
                  >
                    <option value="Food">Food</option>
                    <option value="Drink-coffee">Drink-coffee</option>
                    <option value="Snack">Snack</option>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Stok Awal (Unit)</label>
                    <Input
                      type="number"
                      value={predictForm.openingStock}
                      onChange={(e) =>
                        setPredictForm({ ...predictForm, openingStock: parseInt(e.target.value) || 0 })
                      }
                      className="mt-1"
                      min={0}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Jumlah Terjual (Unit)</label>
                    <Input
                      type="number"
                      value={predictForm.sold}
                      onChange={(e) =>
                        setPredictForm({ ...predictForm, sold: parseInt(e.target.value) || 0 })
                      }
                      className="mt-1"
                      min={0}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Stok Akhir (Opsional - Default: Stok Awal - Terjual)
                  </label>
                  <Input
                    type="number"
                    value={predictForm.closingStock ?? (predictForm.openingStock - predictForm.sold)}
                    onChange={(e) =>
                      setPredictForm({ ...predictForm, closingStock: parseInt(e.target.value) || 0 })
                    }
                    className="mt-1"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={predictMutation.isPending}
                  isLoading={predictMutation.isPending}
                  className="w-full gap-2"
                >
                  <Sparkles className="h-4 w-4" /> Klasifikasikan Status Stok
                </Button>
              </form>

              {/* Prediction Result Display */}
              {predictResult && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Hasil Prediksi Klasifikasi
                    </span>
                    <StatusBadge status={predictResult.prediction.status} />
                  </div>

                  {/* Probabilities Breakdown */}
                  <div>
                    <span className="text-xs font-semibold text-slate-700">Probabilitas Posterior ($P$):</span>
                    <div className="mt-2 space-y-2">
                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Peluang AMAN
                          </span>
                          <span className="font-mono">
                            {(predictResult.prediction.probabilities.AMAN * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-emerald-500"
                            style={{
                              width: `${(predictResult.prediction.probabilities.AMAN * 100).toFixed(1)}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-amber-500" /> Peluang RESTOCK
                          </span>
                          <span className="font-mono">
                            {(predictResult.prediction.probabilities.RESTOCK * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-amber-500"
                            style={{
                              width: `${(predictResult.prediction.probabilities.RESTOCK * 100).toFixed(1)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation message */}
                  <div className="rounded-lg bg-white p-3 border border-slate-200/80 text-xs">
                    <span className="font-semibold text-slate-800 block mb-1">Rekomendasi Tindakan:</span>
                    <p className="text-slate-600">{predictResult.prediction.recommendation}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Theory note */}
          <Card className="border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-slate-500" /> Teori Naive Bayes
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-2">
              <p>
                Model Hybrid Naive Bayes menggabungkan distribusi <strong>Gaussian (Normal)</strong> untuk fitur kontinu (Jumlah Terjual & Stok Awal) serta distribusi <strong>Kategorikal</strong> untuk kategori produk.
              </p>
              <p className="font-mono text-[11px] bg-slate-50 p-2 rounded text-slate-700">
                P(C_k | X) ∝ P(C_k) ∏ P(x_i | C_k)
              </p>
              <p className="text-[11px] text-slate-500">
                Kelas keputusan (AMAN / RESTOCK) dipilih berdasarkan probabilitas posterior terbesar (Maximum A Posteriori / MAP).
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
