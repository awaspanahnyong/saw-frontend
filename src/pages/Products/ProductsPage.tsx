import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/api/products.api';
import { Product, CreateProductDto, UpdateProductDto } from '@/types/api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { formatRupiah, formatDateIndo } from '@/utils/format';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Filter,
  ChevronLeft,
  ChevronRight,
  Package,
} from 'lucide-react';
import { toast } from 'sonner';

export function ProductsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  // Form states
  const [formData, setFormData] = useState<CreateProductDto>({
    code: '',
    name: '',
    category: 'Food',
    price: 0,
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['products', { search, category, page, limit }],
    queryFn: () =>
      getProducts({
        search: search.trim() || undefined,
        category: category && category !== 'ALL' ? category : undefined,
        page,
        limit,
      }),
  });

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      toast.success('Produk baru berhasil ditambahkan');
      setIsAddOpen(false);
      setFormData({ code: '', name: '', category: 'Food', price: 0 });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal menambahkan produk');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductDto }) => updateProduct(id, data),
    onSuccess: () => {
      toast.success('Data produk berhasil diperbarui');
      setEditingProduct(null);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal memperbarui produk');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => {
      toast.success('Produk berhasil dihapus');
      setDeletingProduct(null);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal menghapus produk');
    },
  });

  const handleOpenAdd = () => {
    setFormData({ code: '', name: '', category: 'Food', price: 0 });
    setIsAddOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      code: prod.code,
      name: prod.name,
      category: prod.category,
      price: prod.price,
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name || formData.price <= 0) {
      toast.error('Mohon lengkapi kode, nama barang, dan harga yang valid.');
      return;
    }
    createMutation.mutate(formData);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!formData.name || formData.price <= 0) {
      toast.error('Mohon isi nama barang dan harga yang valid.');
      return;
    }
    updateMutation.mutate({
      id: editingProduct.id,
      data: {
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
      },
    });
  };

  const products = data?.products || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Master Produk"
        description="Kelola daftar produk, kategori, dan harga acuan inventaris"
        actions={
          <Button onClick={handleOpenAdd} className="gap-2">
            <Plus className="h-4 w-4" /> Tambah Produk
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari kode atau nama barang..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-500" />
                <Select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="w-40"
                >
                  <option value="">Semua Kategori</option>
                  <option value="Food">Food</option>
                  <option value="Drink-coffee">Drink-coffee</option>
                  <option value="Snack">Snack</option>
                </Select>
              </div>

              {(search || category) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                    setPage(1);
                  }}
                >
                  Reset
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
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="p-6">
              <ErrorState
                title="Gagal Memuat Produk"
                message={(error as Error)?.message}
                onRetry={() => refetch()}
              />
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="Tidak ada produk ditemukan"
              description={search || category ? "Coba ubah kata kunci pencarian atau filter kategori." : "Belum ada produk terdaftar. Klik tombol Tambah Produk."}
              actionLabel={search || category ? "Reset Filter" : "Tambah Produk"}
              onAction={search || category ? () => { setSearch(''); setCategory(''); } : handleOpenAdd}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-3 px-4">Kode Barang</th>
                    <th className="py-3 px-4">Nama Barang</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4 text-right">Harga</th>
                    <th className="py-3 px-4 text-center">Log Persediaan</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">
                        {prod.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {prod.name}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" className="font-normal text-slate-700">
                          {prod.category}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900">
                        {formatRupiah(prod.price)}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">
                        {prod._count?.dailyRecords !== undefined ? `${prod._count.dailyRecords} record` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewingProduct(prod)}
                            title="Lihat Detail"
                            className="h-8 w-8 text-slate-500 hover:text-slate-800"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(prod)}
                            title="Edit Produk"
                            className="h-8 w-8 text-slate-500 hover:text-blue-600"
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingProduct(prod)}
                            title="Hapus Produk"
                            className="h-8 w-8 text-slate-500 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 sm:px-6">
              <p className="text-xs text-slate-500">
                Menampilkan halaman <span className="font-semibold text-slate-800">{pagination.page}</span> dari{' '}
                <span className="font-semibold text-slate-800">{pagination.totalPages}</span> ({pagination.total} total produk)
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

      {/* Add Product Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogHeader>
          <DialogTitle>Tambah Produk Baru</DialogTitle>
          <DialogDescription>Masukkan informasi produk untuk master persediaan</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSaveAdd} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Kode Barang</label>
            <Input
              placeholder="Contoh: FD-06"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Nama Barang</label>
            <Input
              placeholder="Contoh: Nasi Bebek Madura"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Kategori</label>
            <Select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="mt-1"
            >
              <option value="Food">Food</option>
              <option value="Drink-coffee">Drink-coffee</option>
              <option value="Snack">Snack</option>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Harga (Rp)</label>
            <Input
              type="number"
              placeholder="28000"
              value={formData.price || ''}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              className="mt-1"
              required
              min={1}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Simpan Produk
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
        <DialogHeader>
          <DialogTitle>Edit Produk: {editingProduct?.code}</DialogTitle>
          <DialogDescription>Perbarui nama, kategori, atau harga produk</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700">Kode Barang (Read-only)</label>
            <Input value={editingProduct?.code || ''} disabled className="mt-1 bg-slate-50 text-slate-500" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Nama Barang</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Kategori</label>
            <Select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="mt-1"
            >
              <option value="Food">Food</option>
              <option value="Drink-coffee">Drink-coffee</option>
              <option value="Snack">Snack</option>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Harga (Rp)</label>
            <Input
              type="number"
              value={formData.price || ''}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              className="mt-1"
              required
              min={1}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditingProduct(null)}>
              Batal
            </Button>
            <Button type="submit" isLoading={updateMutation.isPending}>
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* View Detail Modal */}
      <Dialog open={!!viewingProduct} onOpenChange={(open) => !open && setViewingProduct(null)}>
        <DialogHeader>
          <DialogTitle>Detail Produk</DialogTitle>
          <DialogDescription>Informasi lengkap entitas master produk</DialogDescription>
        </DialogHeader>
        {viewingProduct && (
          <div className="space-y-3 py-2 text-sm">
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">ID Produk</span>
              <span className="font-mono text-xs text-slate-800">{viewingProduct.id}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Kode Barang</span>
              <span className="font-semibold text-slate-900">{viewingProduct.code}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Nama Barang</span>
              <span className="font-medium text-slate-900">{viewingProduct.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Kategori</span>
              <Badge variant="secondary">{viewingProduct.category}</Badge>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Harga Jual</span>
              <span className="font-semibold text-slate-900">{formatRupiah(viewingProduct.price)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2">
              <span className="text-slate-500">Jumlah Transaksi Terkait</span>
              <span className="text-slate-800">{viewingProduct._count?.dailyRecords ?? 0} record</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Tanggal Dibuat</span>
              <span className="text-slate-800">{formatDateIndo(viewingProduct.createdAt)}</span>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setViewingProduct(null)}>
            Tutup
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={!!deletingProduct}
        onOpenChange={(open) => !open && setDeletingProduct(null)}
        title="Hapus Produk"
        description={`Apakah Anda yakin ingin menghapus produk "${deletingProduct?.name}" (${deletingProduct?.code})? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, Hapus"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deletingProduct) deleteMutation.mutate(deletingProduct.id);
        }}
      />
    </div>
  );
}
