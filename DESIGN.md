# Desain JYMZ

Aturan tampilan untuk semua layar. Nilai warna, ukuran, dan font ada di
`src/styles/tokens.css`. Bagian yang dipakai bersama ada di `src/styles/ui-v2.css`.

## Gaya

Flat 2.0, yaitu bidang warna datar dengan beberapa tingkat ketinggian. Dasarnya
grafit gelap dan semua warnanya doff.

Tiap hari latihan punya satu warna. Warna itu dipakai di mana pun hari tersebut
muncul: panel di Hari ini, tab program, layar sesi, dan daftar riwayat. Ilustrasi
latihan berdiri langsung di atas warna.

| Hari | Warna |
|---|---|
| 1 | Karat `#87442B` |
| 2 | Baja `#37566B` |
| 3 | Zaitun `#56623B` |
| 4 | Kuningan `#7A5F2F` |
| 5 | Besi `#565A60` |

Pakai `dayTone(day)` dari `src/lib/dayTone.ts`. Warna selalu ditemani nomor atau
nama hari. Teks di atasnya `--on-tone`. Hari yang tidak terbuka memakai
`--tone-low`, yang lebih gelap dan lebih rendah.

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

- Sudut panel 6px dan sudut kontrol 4px. Tidak ada tombol pil.
- Tombol utama berwarna tulang `--color-ink`, satu untuk tiap bagian.
- Satu panel tidak berisi panel lain.
- Daftar angka memakai kelas `facts`, bukan deretan kartu statistik.
- Tanpa gradient, efek kaca, dan efek mengilap.

## Ikon

Phosphor dengan ketebalan `bold`, yang diatur sekali di `src/main.ts`. Bentuk
`fill` hanya untuk menu yang aktif, tombol mulai, dan kunci yang terpasang.

## Gambar latihan

Selalu lewat `ExerciseFigure.vue`. Gambar berasal dari server luar, jadi tinggi
wadahnya tetap dan panel harus tetap rapi saat gambar gagal dimuat.

## Navigasi

- Mulai 1024px menu ada di atas. Di bawah itu menu ada di bawah layar.
- Di ponsel, layar sesi memakai seluruh layar tanpa menu.

## Aksesibilitas

- Kontras teks minimal 4,5 banding 1. Warna hari tidak dipakai untuk teks. Pakai
  `--color-signal-strong` untuk menu yang aktif.
- Sasaran sentuh minimal 44px, garis fokus 3px berwarna tulang.
- Gerak dimatikan saat perangkat meminta gerak minimal.

## Bahasa

Bahasa Indonesia sehari-hari. Label tidak memakai tanda kurung, titik dua, atau
simbol dan.
