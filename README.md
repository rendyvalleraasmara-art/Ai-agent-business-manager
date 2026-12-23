# AgentFlow Business Manager — Android PWA

Website responsif yang dapat dipasang di layar utama Android (PWA) setelah dideploy melalui HTTPS.

## Jalankan lokal
1. Install Node.js 20 atau lebih baru.
2. Salin `.env.example` menjadi `.env`.
3. Isi `OPENAI_API_KEY` di `.env` (jangan pernah taruh API key di frontend atau membagikannya).
4. Jalankan `npm install` lalu `npm start`.
5. Buka `http://localhost:3000`.

## Deploy agar dapat diakses dari Android melalui link publik
1. Buat akun di Render.com dan buat Web Service dari repository GitHub yang berisi folder project ini.
2. Build command: `npm install`; Start command: `npm start`.
3. Tambahkan Environment Variables `OPENAI_API_KEY` dan `OPENAI_MODEL` (contoh `gpt-4.1-mini`).
4. Setelah deploy, buka URL HTTPS dari Render di Chrome Android. Pilih tombol **Pasang App** atau menu Chrome → **Tambahkan ke layar utama**.

`render.yaml` disediakan sebagai konfigurasi awal. API key hanya disimpan di server hosting. Biaya penggunaan API AI dan ketentuan hosting mengikuti penyedia masing-masing.

## Batasan dan keamanan
- Sistem ini memanggil model AI untuk CEO planner dan agent spesialis. Ini bukan agent yang dapat melakukan tindakan eksternal seperti mempublikasikan iklan atau mengirim WhatsApp.
- Tidak ada login multi-user pada starter ini. Jangan gunakan untuk menyimpan data sensitif pelanggan sebelum menambahkan autentikasi, pembatasan penggunaan, dan kebijakan privasi.
- Service worker menyediakan cache dasar untuk shell website; permintaan AI tetap memerlukan internet.
