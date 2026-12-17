# SWF Source Assets Inventory

Folder ini menyimpan seluruh aset mentah dan referensi sumber untuk proyek website **Snap With Friend (SWF)**.

## Struktur Folder

```text
assets/
├── logo/           # Logo resmi SWF (dari Google Drive)
├── frames/         # 4 template frame photobooth double 2x6 strip
├── photos/
│   ├── strips/     # Sampel 12 hasil cetak photo strip asli (photorex_*.jpg)
│   ├── raw/        # Sampel 4 foto raw jepretan booth asli (raw_*.jpg)
│   └── drive-manifest.json  # Daftar lengkap 292 file foto di Google Drive
└── moodboard/      # Referensi mood & palet warna (monochrome backlit silver-glow)
```

## Sumber Eksternal

* **Google Drive — Logo:** https://drive.google.com/drive/folders/1JAV4in-Gcp5xVNa0UFBGUXFsWmTI5Qo0?usp=drive_link
  * `logo-swf-with-text-no-bg.png` *(Disarankan untuk Navbar & Footer web — 24 KB, transparan)*
  * `logo-swf-no-bg.png` *(Ikon/mark transparan)*
  * `logo-swf-black-bg-feeds.png` *(Versi feed/OG)*
  * `logo-swf-black-bg.png` *(Resolusi super besar 10458×10458 px — jangan langsung pakai di web tanpa resize)*
  * `screen-swf.png` *(Referensi tampilan layar kiosk SWF)*
  * *(2 file vektor `.cdr` tetap tersedia di Google Drive jika butuh ekspor ulang ke SVG)*
* **Google Drive — Hasil Foto:** https://drive.google.com/drive/folders/1pACB-p3Xs1FLnoEZigJAZkH2LK35GPDS
  * Total terdeteksi: **292 file** (`42` photo strips `photorex_*.jpg` + `250` raw shots `raw_*.jpg`).
  * Diunduh sampel kurasi (12 photo strips + 4 raw shots) agar repo tetap ringan dan siap dipakai untuk Hero & Galeri. Seluruh daftar ID tersimpan di `photos/drive-manifest.json` bila ingin menambah/mengganti foto tertentu.
