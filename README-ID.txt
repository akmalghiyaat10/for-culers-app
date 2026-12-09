# FOR CULERS — Cloudflare Pages + API-Football

Proyek ini mengubah file HTML For Culers menjadi situs Cloudflare Pages dan memindahkan API key dari browser ke Cloudflare Pages Functions.

## Isi proyek

- `index.html` — aplikasi For Culers (fitur lama dipertahankan).
- `functions/api/football/[[path]].js` — proxy aman ke API-Football.
- `_routes.json` — menjalankan Pages Function hanya untuk jalur API.
- `wrangler.toml` — konfigurasi direktori output Pages.

## PENTING: amankan API Key lama

File HTML sumber sebelumnya berisi API key langsung di kode browser. Karena key tersebut sudah pernah berada di HTML, anggap key lama telah terekspos. **Nonaktifkan/regenerasi key lama di dashboard API-Sports dan gunakan key baru.** Jangan menaruh key baru di `index.html`.

## Cara deploy

Cloudflare Pages Functions perlu di-deploy bersama folder `functions`. Cara paling mudah adalah memakai Git integration:

1. Ekstrak ZIP ini.
2. Upload seluruh isi folder `for-culers-cloudflare` ke repository GitHub baru. Pastikan folder `functions` ikut ter-upload, bukan hanya `index.html`.
3. Di Cloudflare Dashboard buka **Workers & Pages** → **Create** → **Pages** → **Connect to Git** (nama menu bisa sedikit berbeda).
4. Pilih repository For Culers.
5. Framework preset: **None**.
6. Build command: kosongkan / tidak perlu build.
7. Build output directory: `.` (titik).
8. Deploy.

Jika dashboard tidak menampilkan pilihan Pages, gunakan menu Workers & Pages lalu buat aplikasi Pages dari repository GitHub. Jangan pilih Worker biasa untuk langkah Git Pages ini.

## Pasang API Key sebagai Secret

Setelah project Pages dibuat:

1. Buka project For Culers di Cloudflare.
2. Masuk **Settings** → **Variables and Secrets**.
3. Di bagian **Environment variables**, pilih **Add**.
4. Nama: `API_FOOTBALL_KEY`.
5. Isi value dengan API key BARU dari API-Sports.
6. Pilih tipe **Secret** / **Encrypt** (jangan Plaintext jika tersedia).
7. Simpan. Lakukan untuk **Production** dan **Preview** bila keduanya akan dipakai.
8. Buka **Deployments**, lalu lakukan **Retry deployment** atau buat deployment baru agar secret terbaca.

## Tes

Buka alamat situs setelah deploy. Untuk tes proxy, buka:

`https://ALAMAT-SITUS-KAMU/api/football/fixtures?team=529&season=2026`

Jika berhasil, respons JSON berisi `response`, `results`, dan `paging`. Jika muncul pesan `API_FOOTBALL_KEY belum dipasang`, Secret belum tersimpan pada environment deployment yang sedang dibuka.

## Data yang sudah dihubungkan di HTML ini

- Jadwal dan hasil pertandingan Barcelona (`fixtures`).
- Klasemen LaLiga dan UEFA Champions League (`standings`).

Proxy juga sudah mengizinkan endpoint yang umum diperlukan untuk pengembangan lanjutan: detail fixture, line-up, statistik pertandingan, events, skuad, pemain, dan top scorers. UI yang belum mempunyai layar untuk data tersebut tidak otomatis bertambah hanya dengan mengaktifkan endpoint.

## Catatan data

- Musim yang dipakai saat ini adalah `2026` pada `API_SEASON`.
- API-Football tidak otomatis menyediakan berita dan rumor transfer seperti feed editorial. Bagian News For Culers tetap menggunakan konten yang sudah ada.
- Jika kompetisi tertentu belum tersedia di paket API atau jadwal musimnya belum dipublikasikan, API dapat mengembalikan data kosong.
