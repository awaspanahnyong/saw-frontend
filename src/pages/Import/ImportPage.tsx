import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadExcel, getImportHistory } from '@/api/imports.api';
import { ImportExcelResponse } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { formatDateIndo, formatDateTimeIndo, formatNumber } from '@/utils/format';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Info,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

export function ImportPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [importResult, setImportResult] = useState<ImportExcelResponse | null>(null);

  // Import history query
  const { data: historyData, isLoading: isHistoryLoading, refetch: refetchHistory } = useQuery({
    queryKey: ['importHistory'],
    queryFn: () => getImportHistory({ page: 1, limit: 10 }),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadExcel(file, (progress) => setUploadProgress(progress)),
    onSuccess: (data) => {
      setImportResult(data);
      toast.success(
        `Import berhasil! ${data.successRows} baris data diproses.${data.failedRows > 0 ? ` (${data.failedRows} baris gagal)` : ''}`
      );
      setSelectedFile(null);
      setUploadProgress(0);
      queryClient.invalidateQueries({ queryKey: ['importHistory'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
    onError: (err: any) => {
      setUploadProgress(0);
      toast.error(err.message || 'Gagal memproses file Excel.');
    },
  });

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast.error('Format file harus berupa spreadsheet Excel (.xlsx atau .xls)');
      return;
    }
    setSelectedFile(file);
    setImportResult(null);
  };

  const handleStartUpload = () => {
    if (!selectedFile) return;
    uploadMutation.mutate(selectedFile);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import Data Excel"
        description="Unggah file data penjualan dan mutasi stok harian untuk pembaruan inventaris"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload Zone */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Unggah File Spreadsheet (.xlsx)</CardTitle>
              <CardDescription>
                Pilih atau seret file Excel transaksi penjualan dan stok untuk diproses ke database.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Drop area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-slate-900 bg-slate-50'
                    : selectedFile
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls"
                  className="hidden"
                  onChange={handleFileInputChange}
                />
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    selectedFile ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {selectedFile ? <FileSpreadsheet className="h-7 w-7" /> : <UploadCloud className="h-7 w-7" />}
                </div>

                <div className="mt-4">
                  {selectedFile ? (
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ukuran: {(selectedFile.size / 1024).toFixed(1)} KB • Siap diproses
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Klik untuk memilih file, atau seret & jatuhkan file di sini
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Mendukung file Microsoft Excel (.xlsx)</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              {uploadMutation.isPending && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>Memproses file dan validasi baris...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-slate-900 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                {selectedFile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    disabled={uploadMutation.isPending}
                  >
                    Batal
                  </Button>
                )}
                <Button
                  onClick={handleStartUpload}
                  disabled={!selectedFile || uploadMutation.isPending}
                  isLoading={uploadMutation.isPending}
                  className="gap-2"
                >
                  <FileCheck className="h-4 w-4" /> Proses Import Sekarang
                </Button>
              </div>

              {/* Import Results Banner */}
              {importResult && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span>Hasil Eksekusi Import: {importResult.filename}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg bg-white p-3 border border-emerald-100 shadow-2xs">
                      <p className="text-xs text-slate-500">Total Baris</p>
                      <p className="text-lg font-bold text-slate-800">{importResult.totalRows}</p>
                    </div>
                    <div className="rounded-lg bg-white p-3 border border-emerald-100 shadow-2xs">
                      <p className="text-xs text-slate-500">Berhasil Disimpan</p>
                      <p className="text-lg font-bold text-emerald-600">{importResult.successRows}</p>
                    </div>
                    <div className="rounded-lg bg-white p-3 border border-emerald-100 shadow-2xs">
                      <p className="text-xs text-slate-500">Gagal / Dilewati</p>
                      <p className="text-lg font-bold text-rose-600">{importResult.failedRows}</p>
                    </div>
                  </div>

                  {importResult.errors && importResult.errors.length > 0 && (
                    <div className="mt-4 border-t border-emerald-200 pt-3">
                      <p className="text-xs font-semibold text-rose-800 mb-2">Detail Kesalahan Baris:</p>
                      <ul className="space-y-1 text-xs text-rose-700 max-h-32 overflow-y-auto">
                        {importResult.errors.map((err, i) => (
                          <li key={i} className="flex items-start gap-1">
                            <span>•</span>
                            <span>
                              {err.row ? `Baris ${err.row}: ` : ''}
                              {err.column ? `[${err.column}] ` : ''}
                              {err.message}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Import History Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Riwayat Batch Import</CardTitle>
              <CardDescription>Daftar seluruh file yang pernah diunggah ke database</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isHistoryLoading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : historyData?.batches.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Belum ada riwayat file yang diimport.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-4">Nama File</th>
                        <th className="py-3 px-4 text-center">Total Baris</th>
                        <th className="py-3 px-4 text-center">Berhasil</th>
                        <th className="py-3 px-4 text-center">Gagal</th>
                        <th className="py-3 px-4 text-right">Waktu Import</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {historyData?.batches.map((batch) => (
                        <tr key={batch.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-medium text-slate-900 flex items-center gap-2">
                            <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span className="truncate max-w-[200px]">{batch.filename}</span>
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            {formatNumber(batch.totalRows)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                              {formatNumber(batch.successRows)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {batch.failedRows > 0 ? (
                              <span className="inline-flex rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                                {batch.failedRows}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">0</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-xs text-slate-500">
                            {formatDateTimeIndo(batch.importedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Specification & Guidelines Sidebar */}
        <div className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Info className="h-4 w-4 text-blue-600" /> Spesifikasi Kolom Excel
              </CardTitle>
              <CardDescription className="text-xs">
                Format kolom yang diwajibkan oleh backend Express:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600">
              <ol className="space-y-2 list-decimal list-inside font-medium text-slate-700">
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Tanggal</code> (Format YYYY-MM-DD / Date)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Kode Barang</code> (misal: DC-01, FD-05)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Nama Barang</code> (Nama produk)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Kategori Barang</code> (Food, Drink-coffee, Snack)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Jumlah Terjual</code> (Integer ≥ 0)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Stok Awal</code> (Integer ≥ 0)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Stok Akhir</code> (Stok Awal - Terjual)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Harga Barang (Rp)</code> (Harga produk)</li>
                <li><code className="text-slate-900 bg-slate-100 px-1 py-0.5 rounded">Status Restock</code> (AMAN / RESTOCK)</li>
              </ol>

              <div className="mt-4 rounded-lg bg-amber-50 p-3 border border-amber-200 text-amber-800">
                <p className="font-semibold text-[11px] mb-1">Catatan Penting:</p>
                <p className="text-[11px] leading-relaxed">
                  Backend akan memvalidasi konsistensi nilai stok: <code>Stok Akhir = Stok Awal - Jumlah Terjual</code>.
                  Pastikan nama kolom ke-9 persis tertulis <code>Status Restock</code>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
