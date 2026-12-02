<p align="center">
  <img src="https://raw.githubusercontent.com/Maamoru/Mamoru-FE/main/src/assets/brand/logo-full.png" alt="Mamoru Logo" width="200" />
</p>

<h1 align="center">Mamoru-BE — Backend API &amp; IoT MQTT-to-SSE Bridge</h1>

<p align="center">
  Layanan backend REST API, autentikasi, analitik tumbuh kembang anak, serta jembatan real-time <strong>MQTT → Server-Sent Events (SSE)</strong> yang menghubungkan kontroler fisik ESP32 dengan aplikasi web <strong>Mamoru</strong>.
</p>

<p align="center">
  <a href="https://api.maamoru.my.id/health">Live Health Check</a> ·
  <a href="https://maamoru.my.id">Live Frontend</a> ·
  <a href="https://youtu.be/e2guijHJPCM">Video Demo (YouTube)</a> ·
  <a href="https://github.com/Maamoru/Mamoru-FE">Frontend</a> ·
  <a href="https://github.com/Maamoru/Mamoru-Game-1-2">IoT Game 1 &amp; 2</a> ·
  <a href="https://github.com/Maamoru/Mamoru-Game-3">IoT Game 3</a>
</p>

---

## Arsitektur & Peran Layanan

1. **Autentikasi & Manajemen Sesi (`Better Auth`):** Mendukung pendaftaran/login Email & Password serta Google OAuth dengan *secure HTTP-only session cookies*.
2. **Domain Data Anak & Orang Tua (`Prisma 7 + PostgreSQL`):** Menggunakan konvensi tabel `Ms*` (master) dan `Tr*` (transactional):
   - `MsUser`, `MsAccount`, `TrSession`, `TrVerification`
   - `MsChild` (profil anak, maskot, bintang, streak, skor 4 pilar, lencana, target durasi harian)
   - `MsParentSetting` (nama pendamping, toggle suara/voiceover, `parentPinEnabled`, `parentPin` 4 digit)
   - `TrGameSession` (riwayat sesi bermain, skor, akurasi, durasi, bintang)
   - `TrObservationNote` (catatan observasi orang tua)
   - `TrContactMessage` (pesan dari halaman Kontak)
3. **IoT Bridge (`MQTT → SSE`):**
   - Berlangganan topik MQTT dari perangkat ESP32 (`mamoru/device/+/button` dan `mamoru/device/+/status`).
   - Melacak status *online/offline* perangkat keras secara real-time (heartbeat 45 detik + dukungan MQTT Last Will and Testament).
   - Meneruskan event tombol fisik (`PRESS` / `RELEASE`) secara real-time ke browser melalui endpoint SSE `GET /api/game/events`.
   - Memublikasikan notifikasi sesi selesai ke `mamoru/session/{mode}/completed` agar LED status ESP32 berkedip selebrasi.

---

## Daftar Endpoint API

| Method | Endpoint | Auth | Deskripsi |
| --- | --- | --- | --- |
| `GET` | `/health` | Publik | Status kesehatan server, PostgreSQL, dan koneksi MQTT broker |
| `GET` | `/api/docs` | Publik | Dokumentasi OpenAPI / Swagger UI |
| `*` | `/api/auth/*` | Publik | Endpoint Better Auth (sign-up, sign-in, sign-out, session, OAuth) |
| `POST` | `/api/contact` | Publik | Kirim pesan dari halaman Kontak |
| `GET` | `/api/children` | Wajib | Daftar profil anak milik orang tua beserta riwayat sesi & catatan |
| `POST` | `/api/children` | Wajib | Buat profil anak baru |
| `PATCH` | `/api/children/:id` | Wajib | Perbarui profil anak, minat favorit, atau batas durasi |
| `DELETE` | `/api/children/:id` | Wajib | Hapus profil anak |
| `POST` | `/api/children/:id/notes` | Wajib | Tambah catatan observasi orang tua |
| `POST` | `/api/game/sessions` | Wajib | Simpan hasil sesi game, hitung bintang, streak, lencana, & update 4 pilar |
| `GET` | `/api/game/device-status` | Wajib | Status kesiapan MQTT, status online ESP32, heartbeat terakhir, & mode runtime |
| `GET` | `/api/game/events` | Wajib | Stream **Server-Sent Events (SSE)** event tombol fisik (`event: button`) |
| `GET` | `/api/leaderboard` | Wajib | Peringkat bintang (`?period=week\|month\|all`) |
| `GET` | `/api/settings` | Wajib | Ambil pengaturan orang tua & status PIN |
| `PATCH` | `/api/settings` | Wajib | Perbarui batas durasi, toggle suara/voiceover, serta PIN 4 digit |

---

## Kontrak Topik MQTT

| Arah | Topik | Payload JSON | Keterangan |
| --- | --- | --- | --- |
| ESP32 → Backend | `mamoru/device/{deviceId}/button` | `{"button":"RED","action":"PRESS"}` | Event tombol warna (`RED`, `BLUE`, `YELLOW`, `GREEN`) dengan aksi `PRESS` / `RELEASE` |
| ESP32 → Backend | `mamoru/device/{deviceId}/status` | `{"deviceId":"mamoru-btn-01","online":true,"rssi":-58,"uptimeMs":15000}` | Heartbeat berkala (15 detik) & LWT (`"online":false`) saat terputus |
| Backend → ESP32 | `mamoru/session/{mode}/completed` | `{"sessionId":"...","childId":"...","gameMode":"TEAJI","score":42,"starsEarned":13}` | Pemicu selebrasi LED pada perangkat fisik |

---

## Tech Stack

- **Runtime:** Node.js (ESM) + TypeScript 5
- **Framework:** Express 5
- **ORM & Database:** Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL
- **Auth:** Better Auth
- **Validasi:** Zod
- **IoT Protocol:** `mqtt` (MQTT.js) + Server-Sent Events (SSE)

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** `>= 20`
- **PostgreSQL** `>= 15`
- **MQTT Broker** (opsional untuk mode `demo`, wajib untuk mode `production` dengan ESP32 — mis. Mosquitto / EMQX)

### Langkah Instalasi

```bash
# 1. Clone repository
git clone https://github.com/Maamoru/Mamoru-BE.git
cd Mamoru-BE

# 2. Install dependensi
npm install

# 3. Salin file environment dan lengkapi kredensial
cp .env.example .env
```

Daftar Environment Variables (`.env.example`):
```env
NODE_ENV=development
APP_MODE=demo
HOST=0.0.0.0
PORT=4001
DATABASE_URL=postgresql://mamoru:change-me@127.0.0.1:5432/mamoru
CORS_ORIGIN=http://localhost:5173
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters
BETTER_AUTH_URL=http://localhost:4001
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MQTT_BROKER_URL=mqtt://127.0.0.1:1883
MQTT_USERNAME=
MQTT_PASSWORD=
MQTT_CLIENT_ID=mamoru-be-dev
```

```bash
# 4. Generate Prisma client & sinkronisasi skema database
npx prisma generate
npx prisma db push

# 5. Jalankan development server
npm run dev

# 6. Build produksi
npm run build
npm start
```

---

## Deployment

Backend di-deploy menggunakan **Coolify** (auto-deploy dari branch `main`) dan aktif di **[https://api.maamoru.my.id](https://api.maamoru.my.id)**.
