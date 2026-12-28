# P7-Hardening - Praktikum 7 Web Service Engineering

Hardening RESTful API Express.js: keamanan (Helmet, CORS, Rate Limit), logging (morgan ke file),
global error handler, environment variable (.env), serta endpoint monitoring (health dan metrics).

- Nama: Zakiah Khairani
- NIM: 240104040161
- Kelas: TI 24 B
- Mata kuliah: Web Service Engineering (Dosen: Muhayat, M.IT)
- Resource: `/api/students` (data mahasiswa, disimpan dalam memori)

## Menjalankan
```bash
npm ci
copy .env.example .env      # Windows (macOS/Linux: cp .env.example .env)
npm start                   # http://localhost:3000
```

## Konfigurasi (.env)
| Variabel | Fungsi | Contoh |
|---|---|---|
| PORT | Port server | 3000 |
| NODE_ENV | Mode (development, production, test) | development |
| RATE_LIMIT | Maksimum request per jendela waktu | 100 |
| RATE_WINDOW_MINUTES | Lama jendela rate limit (menit) | 15 |
| CORS_ORIGIN | Origin yang diizinkan CORS | http://localhost:5173 |

`.env` tidak ikut repository (ada di `.gitignore`); gunakan `.env.example` sebagai template.

## Endpoint
| Method | Endpoint | Deskripsi | Status |
|---|---|---|---|
| GET | /api/students | Semua data mahasiswa | 200 |
| GET | /api/students/:id | Data berdasarkan ID | 200 / 404 |
| POST | /api/students | Tambah data (validasi wajib) | 201 / 400 |
| PUT | /api/students/:id | Ubah data | 200 / 400 / 404 |
| DELETE | /api/students/:id | Hapus data | 204 / 404 |
| GET | /api/info | Metadata API dan identitas | 200 |
| GET | /api/health | Status API, uptime, environment | 200 |
| GET | /api/metrics | Uptime, jumlah request, memori | 200 |
| GET | /api/error-test | Simulasi error 500 (hanya non-production) | 500 |
| ANY | endpoint tidak dikenal | Handler 404 global | 404 |

Body POST/PUT: `{"nim":"240104040999","nama":"Budi Santoso","kelas":"TI 24 A"}` (ketiganya wajib, teks tidak kosong).

Format respons: sukses `{"status":"success","data":...}`; kegagalan klien (4xx, termasuk 429) `{"status":"fail","message":...}`;
kesalahan server (5xx) `{"status":"error","message":...}`.

## Lapisan keamanan dan observability
- **Helmet**: security headers (Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, dll.); X-Powered-By dihapus.
- **CORS**: hanya origin pada `CORS_ORIGIN`.
- **Rate limit**: `RATE_LIMIT` request per `RATE_WINDOW_MINUTES` menit; melebihi batas dijawab 429 beserta header RateLimit dan Retry-After.
- **Batas body**: JSON maksimal 10kb (413 jika lebih).
- **Logging**: morgan format `combined` ke `logs/access.log` dan format `dev` ke konsol.
- **Global error handler**: seluruh error menjadi JSON konsisten; stack trace hanya di log server; pada production pesan error internal disembunyikan.
- **Monitoring**: `/api/health` (uptime check) dan `/api/metrics`.

## Struktur
```
.env  .env.example  .gitignore  README.md  package.json
logs/access.log
src/app.js
src/routes/students.routes.js
src/controllers/students.controller.js
src/middlewares/{errorHandler,logger,limiter}.js
src/utils/env.js
src/data/students.data.js
```

## Contoh log (logs/access.log)
```
127.0.0.1 - - [08/Dec/2026:06:01:39 +0000] "GET /api/students HTTP/1.1" 200 176 "-" "PostmanRuntime"
127.0.0.1 - - [08/Dec/2026:06:01:39 +0000] "GET /api/students/99 HTTP/1.1" 404 61 "-" "PostmanRuntime"
```

## Batas
Data dalam memori (hilang saat restart), tanpa autentikasi, rate limit berbasis memori per IP.
Rate limit membantu terhadap lonjakan request sederhana, bukan perlindungan DDoS terdistribusi.
