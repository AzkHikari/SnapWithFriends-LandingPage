# Panduan Integrasi Live Analitik & Transaksi (Desktop Photobooth App ↔ Website SWF)

Dokumen ini menjelaskan cara menyambungkan **Aplikasi Desktop Photobooth** langsung ke backend **Website Snap With Friends** agar seluruh data transaksi, omzet, prediksi, dan rekomendasi berjalan **secara live (bukan CSV manual)**.

> Mode **CSV ASAH** tetap tersedia secara terpisah lewat switcher `Live` / `CSV ASAH` di `/admin` → tab **Analitik & Data**.

---

## 1. Autentikasi
Semua endpoint `/api/booth/*` memakai **`GALLERY_API_KEY` yang sama** dengan endpoint upload foto `/api/booth/sessions`:

```http
x-booth-api-key: <GALLERY_API_KEY>
```
atau:
```http
Authorization: Bearer <GALLERY_API_KEY>
```

---

## 2. Kirim Transaksi dari Desktop App ke Website (`POST /api/booth/transactions`)

Dipanggil otomatis setiap kali sesi berbayar di booth selesai (atau secara batch dari antrean SQLite lokal saat operator menekan **Sync Sekarang**).
Endpoint bersifat **idempotent** berdasarkan `idTransaksi` / `id` (aman dipanggil ulang saat retry sync — tidak akan menimbulkan duplikat).

### Contoh Kirim 1 Transaksi
```http
POST https://www.swfriends.my.id/api/booth/transactions
Content-Type: application/json
x-booth-api-key: <GALLERY_API_KEY>

{
  "id": "APP-SWF-13276",
  "timestamp": "2026-12-19T14:30:00+07:00",
  "kategori": "Pemasukan",
  "subKategori": "Walk-in Booth",
  "itemDeskripsi": "Cetak Strip 2x6 (2 lembar)",
  "sessionCode": "SWF-13276",
  "eventName": "Wisuda UI",
  "printCount": 2,
  "unitPrice": 25000,
  "voucherCode": "MAHASISWA10",
  "discount": 5000,
  "paymentMethod": "QRIS",
  "amount": 45000
}
```

### Contoh Batch Sync dari SQLite (Maksimal 500 transaksi/request)
```json
{
  "transactions": [
    {
      "id": "APP-20261219-001",
      "tanggal": "2026-12-19",
      "jam": "14:10",
      "itemDeskripsi": "Photo Strip 2x6",
      "sessionCode": "SWF-20101",
      "jenisAcara": "Acara Kampus",
      "qty": 1,
      "paymentMethod": "QRIS",
      "nominalIdr": 30000
    },
    {
      "id": "APP-20261219-002",
      "tanggal": "2026-12-19",
      "jam": "14:25",
      "itemDeskripsi": "Photo Strip 2x6 + Retake",
      "sessionCode": "SWF-20102",
      "jenisAcara": "Acara Kampus",
      "qty": 2,
      "voucherCode": "PROMO5K",
      "discount": 5000,
      "paymentMethod": "Tunai",
      "nominalIdr": 55000
    }
  ]
}
```

### Response Sukses (`HTTP 200 OK`)
```json
{
  "ok": true,
  "inserted": 2,
  "updated": 0,
  "totalLive": 14,
  "syncedIds": ["APP-20261219-001", "APP-20261219-002"]
}
```

---

## 3. Tarik Ringkasan Analitik ke Desktop App (`GET /api/booth/analytics`)

Digunakan jika Desktop App ingin menampilkan ringkasan KPI, prediksi bulan depan, dan rekomendasi langsung di layar operator App.

```http
GET https://www.swfriends.my.id/api/booth/analytics?mode=live
x-booth-api-key: <GALLERY_API_KEY>
```

Parameter opsional:
- `mode`: `auto` *(default — otomatis pakai Live jika ada data, fallback CSV jika kosong)* | `live` | `csv`
- `month`: `all` *(default)* | `YYYY-MM` (misal `2026-12`)

---

## 4. Rekomendasi Paket Publik untuk Website (`GET /api/recommendations`)

Endpoint publik tanpa autentikasi yang **hanya** mengembalikan rekomendasi paket & add-on per jenis acara (tanpa mengekspos data pemasukan/pengeluaran internal), siap dikonsumsi oleh halaman publik website atau chatbot AI.

```http
GET https://www.swfriends.my.id/api/recommendations
```

---

## 5. Export Data Live ke CSV (Untuk Tim Data Science)
Dari `/admin` → tab **Analitik & Data** → **Integrasi & CSV** → **Export Data Live ke CSV** (`GET /api/admin/analytics?format=csv&mode=live`), admin bisa mengunduh seluruh gabungan transaksi live (Desktop App + Admin Web) dalam format 15 kolom standar `data_dictionary.md`.
