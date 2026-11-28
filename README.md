# SPK Prioritas Restock & Klasifikasi Produk (SAW & Naive Bayes)

Frontend modern berbasis React 18, Vite, TypeScript, dan Tailwind CSS untuk **Sistem Pendukung Keputusan (SPK) Prioritas Restock dan Klasifikasi Status Persediaan Produk Menggunakan Metode Simple Additive Weighting (SAW) dan Hybrid Naive Bayes**.

---

## 1. Fitur Utama Aplikasi

1. **Dashboard Interaktif:**
   - Kartu KPI: Total Master Produk, Total Record Log Persediaan, Status Aman, Status Restock, dan Tingkat Restock (%).
   - Ringkasan Penjualan & Estimasi Pendapatan Total.
   - Grafik Batang perbandingan Penjualan & Status Stok antar Kategori.
   - Grafik Donat proporsi status AMAN vs RESTOCK.
   - Tabel statistik performa kategori produk.

2. **Manajemen Master Produk (CRUD):**
   - Pencarian real-time berdasarkan kode atau nama barang.
   - Filter dropdown berdasarkan kategori (`Food`, `Drink-coffee`, `Snack`).
   - Paginasi data dari backend.
   - Tambah produk baru dengan validasi form.
   - Edit produk.
   - Hapus produk dilengkapi modal konfirmasi destruktif.
   - Modal detail produk beserta jumlah transaksi log terkait.

3. **Data Persediaan & Log Transaksi Harian:**
   - Filter rentang tanggal awal (`startDate`) dan akhir (`endDate`).
   - Filter status (`AMAN` / `RESTOCK`).
   - Pencarian kode produk.
   - Status badge informatif (Hijau untuk AMAN, Kuning/Merah untuk RESTOCK).
   - Modal detail log mutasi stok harian.

4. **Import Data Excel:**
   - Drag-and-drop dan file picker file `.xlsx`.
   - Indikator progres upload real-time.
   - Ringkasan hasil import (Total baris, sukses, gagal, dan rincian pesan error validasi baris).
   - Riwayat batch import terdahulu.
   - Kartu panduan spesifikasi kolom Excel yang diwajibkan backend.

5. **SPK Analisis SAW (Simple Additive Weighting):**
   - Konfigurasi parameter tanggal analisis.
   - Konfigurasi bobot kriteria ($C_1$: Total Penjualan, $C_2$: Rata-rata Sisa Stok Akhir, $C_3$: Frekuensi Status Restock) dengan validasi total bobot 100%.
   - Eksekusi komputasi algoritma langsung melalui backend (`POST /api/saw/calculate`).
   - Penyorotan otomatis produk peringkat #1 (Prioritas Utama).
   - Visualisasi grafik ranking skor preferensi ($V_i$) Recharts.
   - Tab matriks komputasi: Ranking Akhir, Matriks Ternormalisasi ($R$), Matriks Keputusan ($X$), dan Penjelasan Rumus Matematis.

6. **Klasifikasi & Prediksi Naive Bayes:**
   - **Pelatihan Model:** Konfigurasi rasio data latih/uji (70/30, 80/20, dsb.) dan random seed.
   - **Dashboard Evaluasi Model:** Menampilkan metrik Akurasi, Presisi, Recall, dan F1-Score dari backend.
   - **Confusion Matrix:** True Positive, True Negative, False Positive, dan False Negative.
   - **Form Inferensi Real-time:** Input penjualan dan stok harian untuk memprediksi status `AMAN` atau `RESTOCK` disertai persentase probabilitas posterior dan rekomendasi tindakan.

7. **Riwayat Analisis:**
   - Tab Riwayat Perhitungan SAW lengkap dengan parameter bobot dan tombol inspeksi detail hasil.
   - Tab Riwayat Model Naive Bayes lengkap dengan metrik akurasi & confusion matrix.

8. **Laporan & Export PDF:**
   - Pilihan jenis laporan: Komprehensif, Khusus SAW, atau Khusus Naive Bayes.
   - Format standar dokumen resmi akademik dengan kop surat dan kolom tanda tangan penanggung jawab.
   - Tombol cetak & ekspor langsung ke PDF (`window.print()`).

---

## 2. Struktur Direktori Proyek

```
src/
├── api/                       # Service sentral komunikasi REST API (Axios)
│   ├── axios.ts               # Instance Axios, timeout, dan interceptor error
│   ├── dashboard.api.ts       # Service endpoint GET /api/dashboard
│   ├── products.api.ts        # Service CRUD master produk
│   ├── inventory.api.ts       # Service log inventaris harian
│   ├── imports.api.ts         # Service upload Excel & riwayat batch
│   ├── saw.api.ts             # Service perhitungan & riwayat SAW
│   ├── naive-bayes.api.ts     # Service training, prediksi & riwayat Naive Bayes
│   ├── health.api.ts          # Service pengecekan status server backend
│   └── mockData.ts            # Data adapter demo lokal (saat backend offline)
│
├── components/
│   ├── layout/                # Layout dashboard, Sidebar, dan Header
│   ├── shared/                # Komponen reusable (PageHeader, StatCard, StatusBadge, ConfirmDialog, dsb.)
│   └── ui/                    # Komponen UI dasar (button, input, card, badge, dialog, select, skeleton)
│
├── pages/                     # 8 Halaman aplikasi
│   ├── Dashboard/
│   ├── Products/
│   ├── Inventory/
│   ├── Import/
│   ├── SAW/
│   ├── NaiveBayes/
│   ├── History/
│   └── Reports/
│
├── routes/                    # Konfigurasi routing React Router
├── types/                     # Definisi TypeScript interface sesuai kontrak API
├── utils/                     # Formatting Rupiah, tanggal Indonesia, dan Tailwind helper
├── App.tsx                    # QueryClientProvider & BrowserRouter setup
├── main.tsx                   # Entry point aplikasi React
└── index.css                  # Konfigurasi CSS Tailwind & variabel tema
```

---

## 3. Daftar Endpoint REST API yang Diintegrasikan

Semua endpoint mengacu pada dokumentasi backend:

| Halaman | Metode | Endpoint | Deskripsi |
|---|---|---|---|
| Dashboard | `GET` | `/api/dashboard` | Ringkasan KPI, statistik penjualan & kategori |
| Master Produk | `GET` | `/api/products` | Mengambil daftar produk (search, filter, pagination) |
| Master Produk | `GET` | `/api/products/:id` | Detail 1 produk |
| Master Produk | `POST` | `/api/products` | Menambahkan produk baru |
| Master Produk | `PUT` | `/api/products/:id` | Memperbarui informasi produk |
| Master Produk | `DELETE` | `/api/products/:id` | Menghapus produk |
| Persediaan | `GET` | `/api/inventory` | Log transaksi harian (filter tanggal, status, kode) |
| Persediaan | `GET` | `/api/inventory/:id` | Detail 1 baris log transaksi |
| Import Excel | `POST` | `/api/import/excel` | Upload file Excel multipart/form-data |
| Import Excel | `GET` | `/api/import/history` | Riwayat batch import |
| Import Excel | `GET` | `/api/import/history/:id` | Detail batch import |
| SAW | `POST` | `/api/saw/calculate` | Eksekusi perankingan SAW |
| SAW | `GET` | `/api/saw/history` | Riwayat perhitungan SAW |
| SAW | `GET` | `/api/saw/results/:id` | Detail komputasi lengkap SAW |
| Naive Bayes | `POST` | `/api/naive-bayes/train` | Pelatihan model Naive Bayes & evaluasi |
| Naive Bayes | `POST` | `/api/naive-bayes/predict` | Inferensi prediksi status stok instan |
| Naive Bayes | `GET` | `/api/naive-bayes/history` | Riwayat pelatihan model |
| Naive Bayes | `GET` | `/api/naive-bayes/results/:id` | Detail metrik evaluasi model |
| System | `GET` | `/api/health` | Pengecekan status ketersediaan backend |

---

## 4. Cara Instalasi & Menjalankan Aplikasi

### Prasyarat
- Node.js versi 18+ (disarankan Node.js v20 atau v22)
- Server backend Express aktif pada port 3000 (`http://localhost:3000/api`)

### Langkah-langkah

1. **Clone / Buka Direktori Project:**
   ```bash
   cd algoritma_frontend
   ```

2. **Instal Dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment:**
   Pastikan file `.env` sudah sesuai (sudah dibuat secara default):
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_USE_MOCK=false
   ```

4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173`.

5. **Build untuk Produksi:**
   ```bash
   npm run build
   ```
   Output build produksi akan dibuat di folder `dist/` dengan optimasi chunking bundle.

---

## 5. Mode Demo / Mock Adapter (Untuk Presentasi Offline)

Jika server backend Express belum dinyalakan atau ingin melakukan presentasi di lingkungan tanpa server lokal:
- Klik tombol **"Gunakan Data Demo"** di bagian Header pojok kanan atas aplikasi, atau atur `VITE_USE_MOCK=true` pada `.env`.
- Saat mode demo aktif, banner informasi berwarna kuning akan muncul di bagian atas untuk transparansi bahwa data yang tampil adalah data simulasi pengujian UI.
- Untuk kembali menghubungkan ke backend Express asli, klik tombol toggle kembali di Header.
