import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInventory } from '@/api/inventory.api';
import { DailyRecord, StockStatus } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { formatDateIndo, formatNumber, formatRupiah } from '@/utils/format';
import {
  Search,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Layers,
} from 'lucide-react';

export function InventoryPage() {
  const [productCode, setProductCode] = useState('');
  const [status, setStatus] = useState<StockStatus | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  const [selectedRecord, setSelectedRecord] = useState<DailyRecord | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['inventory', { productCode, status, startDate, endDate, page, limit }],
    queryFn: () =>
      getInventory({
        productCode: productCode.trim() || undefined,
        status: status ? (status as StockStatus) : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page,
        limit,
      }),
  });

  const records = data?.records || [];
  const pagination = data?.pagination;

  const handleResetFilter = () => {
    setProductCode('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasFilter = !!(productCode || status || startDate || endDate);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Log Persediaan & Penjualan"
        description="Riwayat transaksi harian, stok awal, penjualan, stok akhir, dan status restock"
      />

      {/* Filter Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
            <div>
              <label className="text-xs font-semibold text-slate-700">Kode Barang</label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Contoh: FD-01"
                  value={productCode}
                  onChange={(e) => {
                    setProductCode(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Status Persediaan</label>
              <Select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as StockStatus | '');
                  setPage(1);
                }}
                className="mt-1"
              >
                <option value="">Semua Status</option>
                <option value="AMAN">AMAN</option>
                <option value="RESTOCK">RESTOCK</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Dari Tanggal</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Sampai Tanggal</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>

            <div>
              {hasFilter && (
                <Button
                  variant="outline"
                  onClick={handleResetFilter}
                  className="w-full gap-1.5 text-xs font-medium"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Filter
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Section */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-6">
              <ErrorState
                title="Gagal Memuat Data Persediaan"
                message={(error as Error)?.message}
                onRetry={() => refetch()}
              />
            </div>
          ) : records.length === 0 ? (
            <EmptyState
              title="Tidak ada catatan persediaan"
              description={hasFilter ? "Coba sesuaikan filter pencarian atau tanggal Anda." : "Belum ada transaksi persediaan yang diimpor ke sistem."}
              actionLabel={hasFilter ? "Reset Filter" : undefined}
              onAction={hasFilter ? handleResetFilter : undefined}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Kode</th>
                    <th className="py-3 px-4">Nama Barang</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4 text-center">Stok Awal</th>
                    <th className="py-3 px-4 text-center">Terjual</th>
                    <th className="py-3 px-4 text-center">Stok Akhir</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {formatDateIndo(rec.date)}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">
                        {rec.product?.code || '-'}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {rec.product?.name || '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-xs">
                        {rec.product?.category || '-'}
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-700">
                        {rec.openingStock}
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-blue-600">
                        {rec.sold}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-900">
                        {rec.closingStock}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <StatusBadge status={rec.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedRecord(rec)}
                          className="h-8 w-8 text-slate-500 hover:text-slate-900"
                          title="Lihat Detail Log"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6">
              <p className="text-xs text-slate-500">
                Menampilkan halaman <span className="font-semibold text-slate-800">{pagination.page}</span> dari{' '}
                <span className="font-semibold text-slate-800">{pagination.totalPages}</span> ({pagination.total} total baris)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1 || isFetching}
                  className="h-8 px-2.5 gap-1"
                >
                  <ChevronLeft className="h-4 w-4" /> Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages || isFetching}
                  className="h-8 px-2.5 gap-1"
                >
                  Berikutnya <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Record Modal */}
      <Dialog open={!!selectedRecord} onOpenChange={(open) => !open && setSelectedRecord(null)}>
        <DialogHeader>
          <DialogTitle>Detail Log Persediaan Harian</DialogTitle>
          <DialogDescription>Rincian mutasi stok dan status restock per tanggal</DialogDescription>
        </DialogHeader>
        {selectedRecord && (
          <div className="space-y-3 py-2 text-sm">
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Tanggal Log</span>
              <span className="font-semibold text-slate-900">{formatDateIndo(selectedRecord.date)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Kode & Nama Produk</span>
              <span className="font-medium text-slate-900">
                {selectedRecord.product?.code} - {selectedRecord.product?.name}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Kategori</span>
              <span className="text-slate-800">{selectedRecord.product?.category}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Harga Satuan</span>
              <span className="text-slate-800">{formatRupiah(selectedRecord.product?.price)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Stok Awal</span>
              <span className="font-semibold text-slate-900">{selectedRecord.openingStock} unit</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Jumlah Terjual</span>
              <span className="font-semibold text-blue-600">{selectedRecord.sold} unit</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Stok Akhir</span>
              <span className="font-semibold text-slate-900">{selectedRecord.closingStock} unit</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Status Klasifikasi</span>
              <StatusBadge status={selectedRecord.status} />
            </div>
            {selectedRecord.importBatch && (
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Asal File Import</span>
                <span className="text-xs text-slate-700">{selectedRecord.importBatch.filename}</span>
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setSelectedRecord(null)}>
            Tutup
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
