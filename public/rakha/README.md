# NUMERIQ — Prototype Demo

**Understand the Pattern, Personalize the Learning.**

Prototype web app untuk presentasi kompetisi Business Model Canvas. Semua fitur berjalan sebagai **simulasi frontend** dengan **data fiktif** — tidak ada backend, pembayaran, atau hasil yang tervalidasi. NUMERIQ bukan alat diagnosis diskalkulia.

## Cara membuka

Buka `index.html` langsung di browser (Chrome/Edge). Tidak perlu instalasi atau internet, kecuali untuk memuat font (tanpa internet, font sistem dipakai).

Progres demo tersimpan di browser (localStorage). Untuk kembali ke data awal: **Mode demo → Atur ulang data demo**.

## Skenario presentasi (± 5 menit)

Tombol **Panduan demo** di kanan atas membuka semua langkah di bawah dengan satu klik.

1. **Admin Sekolah** — Lisensi (Starter 10/20 kursi) → tambah/undang guru → daftarkan siswa & kode tautan wali → laporan per fase.
2. **Guru (Ibu Rina)** — Ringkasan → Siswa Fase B → profil **Raka** → tab *Pola kesalahan* (E-PV3 ×3) → *Inspeksi BKT* → **Kelompok Adaptif** (Raka & Salsabila di Place Value Fase B) → tugaskan modul.
3. **Siswa (Raka)** — kerjakan *Asesmen Lanjutan Fase B* → mainkan modul *Nilai Tempat sampai Ribuan* (blok basis sepuluh).
4. **Orang tua (Pak Hendra)** — hubungkan anak dengan kode `BC-4A-2718` + tanggal lahir 14-08-2016 → persetujuan wali → perkembangan & laporan.
5. Kembali ke **Guru** — Remediasi menampilkan estimasi Raka naik; di Kelompok Adaptif Raka ditandai "kebutuhan berubah".

## Data demo

| Peran | Persona |
|---|---|
| Admin | Ibu Sari Wulandari (Kepala Sekolah) |
| Guru | Ibu Rina (Fase A & B), Pak Dimas (Fase B & C) |
| Siswa | 10 siswa: Alya, Kevin, Daffa (A) · Raka, Salsabila, Fajar (B) · Nadia, Citra, Bima, Keisha (C) |
| Orang tua | Ibu Dewi (wali Alya, sudah terhubung) · Pak Hendra (wali Raka, belum terhubung) |

Pasangan untuk demo pengelompokan: **Raka + Salsabila** (Place Value, Fase B) dan **Nadia + Citra** (Operasi Pecahan, Fase C). Fajar memperlihatkan status *Perlu Review Guru* dan *Evidence Belum Cukup*.

## Yang bisa diubah

- **Harga simulasi** — `NQ.PRICING` di `js/data.js`. Ganti dengan angka rancangan BMC tim.
- **Nama sekolah/siswa** — `NQ.SCHOOL` dan `STUDENTS` di `js/data.js`.
- **Parameter BKT & ambang status** — `E.BKT` dan `E.THRESH` di `js/engine.js` (default L0 0,30 · T 0,15 · G 0,20 · S 0,10; dikuasai ≥ 0,85; perlu penguatan < 0,60; minimal 3 bukti).
- **Bank soal & modul** — `NQ.ITEMBANK` dan `NQ.MODULES` di `js/data.js`.

## Struktur

```
index.html          halaman utama (buka ini)
numeriq.html        versi untuk dipublikasikan sebagai Claude Artifact
css/numeriq.css     seluruh gaya
assets/img/         logo NUMERIQ (logo-numeriq, logo-mark) dan ilustrasi persona-* & scene-*
                    (ganti file dengan nama yang sama untuk memperbarui gambar)
js/data.js          katalog fase/domain/KC, kode pola kesalahan, bank soal, modul, data fiktif
js/engine.js        BKT, analisis pola kesalahan, adaptive grouping, mutasi data
js/activities.js    Ten Frame, Number Line, Base-Ten Blocks, Response Choice, Visual Story Problem
js/landing.js       landing page
js/admin.js, teacher.js, student.js, parent.js   empat dashboard
js/app.js           shell, navigasi, role switcher, panduan demo
```

Kompetensi, butir soal, dan kode pola kesalahan adalah draft internal yang perlu divalidasi ahli.
