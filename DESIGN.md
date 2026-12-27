# Desain JYMZ

Aturan tampilan untuk semua layar. Nilai warna, ukuran, dan font ada di
`src/styles/tokens.css`. Bagian yang dipakai bersama ada di `src/styles/ui-v2.css`.

## Gaya

Flat 2.0, yaitu bidang warna datar dengan beberapa tingkat ketinggian. Dasarnya
terang, warnanya kuat dan doff. Tidak ada tema gelap.

Tiap hari latihan punya satu warna. Warna itu dipakai di mana pun hari tersebut
muncul: panel di Hari ini, tab program, layar sesi, dan daftar riwayat. Ilustrasi
latihan berdiri langsung di atas warna.

| Hari | Warna | Teks |
|---|---|---|
| 1 | Oranye `#E2673A` | Ink |
| 2 | Biru `#2B57BD` | Putih |
| 3 | Hijau `#86AD45` | Ink |
| 4 | Kuning `#E3AC30` | Ink |
| 5 | Biru muda `#74ABC9` | Ink |

Pakai `dayTone(day)` dari `src/lib/dayTone.ts`. Warna selalu ditemani nomor atau
nama hari. Teks di atasnya `--on-tone`. Hari yang terbuka punya bayangan
lebih besar daripada hari lain.

## Ketinggian

Makin tinggi letaknya, makin terang permukaannya dan makin besar bayangannya.

| Tingkat | Warna | Dipakai untuk |
|---|---|---|
| Cekung | `--color-well` | Kolom isian, pilihan yang belum aktif |
| Dasar | `--color-paper` | Halaman |
| Panel | `--color-surface`, `--shadow-mid` | Kartu, menu bawah |
| Kontrol | `--color-raised`, `--shadow-low` | Tombol kedua, chip |
| Dialog | `--color-surface`, `--shadow-high` | Dialog dan lembar bawah |

Tombol turun 1px dan kehilangan bayangan saat ditekan.

## Huruf

- Judul dan angka besar memakai IBM Plex Sans Condensed 700.
- Teks lain memakai IBM Plex Sans, minimal 14px, dan 16px untuk isi.
- Tidak ada huruf kapital semua atau label kecil di atas judul.

## Bentuk

- Semua sudut tajam, tanpa lengkungan. `--radius-card` dan `--radius-control`
  bernilai 0.
- Tombol utama berwarna ink, satu untuk tiap bagian.
- Satu panel tidak berisi panel lain.
- Daftar angka memakai kelas `facts`, bukan deretan kartu statistik.
- Tanpa gradient, efek kaca, dan efek mengilap.

## Ikon

Material Symbols Sharp tebal 600, satu keluarga untuk semua layar. Hanya ikon yang
dipakai yang disalin ke `src/lib/icons.ts`. Ikon baru diambil dari paket npm
`@material-symbols/svg-600`, folder `sharp`.

## Gambar latihan

Selalu lewat `ExerciseFigure.vue`. Gambar berasal dari server luar, jadi tinggi
wadahnya tetap dan panel harus tetap rapi saat gambar gagal dimuat.

## Navigasi

- Mulai 1024px menu ada di atas dengan ikon dan nama.
- Di bawah 1024px menu ada di bawah layar dan hanya berisi ikon. Menu aktif berupa
  kotak ink dengan ikon putih. Namanya tetap dibaca pembaca layar.
- Di ponsel, layar sesi memakai seluruh layar tanpa menu.

## Aksesibilitas

- Kontras teks minimal 4,5 banding 1. Warna hari tidak dipakai untuk teks. Pakai
  `--color-signal-strong` untuk menu yang aktif.
- Tepi tombol, chip, dan kolom isian memakai `--color-edge`, minimal 3 banding 1.
- Ikon minimal 20px, dan ikon menu 28px.
- Sasaran sentuh minimal 44px, garis fokus 3px berwarna ink.
- Gerak dimatikan saat perangkat meminta gerak minimal.

## Bahasa

Kalimat memakai bahasa Indonesia sehari-hari. Istilah gym dan aplikasi yang lazim
dalam bahasa Inggris tidak diterjemahkan: push, pull, legs, reps, rest, chest,
barbell, download, link, feedback. Nama otot dan alat diambil dari
`src/lib/planOptions.ts` dan `src/lib/profileOptions.ts`.

Label tidak memakai tanda kurung, titik dua, atau
simbol dan.
