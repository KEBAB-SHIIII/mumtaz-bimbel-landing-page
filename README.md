# Bimbel Mumtaz Sampit — Aplikasi Web React & Vite

Implementasi antarmuka web profil, pendaftaran les privat guru datang ke rumah, tautan Portal Orang Tua, serta widget Chatbot Asisten AI untuk Bimbel Mumtaz Sampit menggunakan React 18 dan Vite.

> **Status:** aplikasi frontend SPA berbasis komponen React dengan struktur Vite. Menggunakan kontak resmi WhatsApp `+62 877-4248-6612`, alamat `Jl. H. Ikap 1 No.43, Sampit`, surel `bimbelmumtaz01@gmail.com`, dan jam operasional `Senin-Minggu, 08.00 - 21.00`.

## Alur utama

1. Pengunjung membuka halaman utama yang dirender oleh [`src/App.jsx`](./src/App.jsx) dan menavigasi bagian halaman maupun Portal Orang Tua melalui [`Navbar.jsx`](./src/components/Navbar.jsx).
2. Hook [`useLandingAnimations.js`](./src/hooks/useLandingAnimations.js) menginisialisasi `IntersectionObserver` untuk menjalankan animasi kemunculan dua arah (`bidirectional scroll reveal`) serta penghitung angka statistik pada bagian Tentang Kami.
3. Pengunjung meninjau testimoni wali murid di [`TestimoniSection.jsx`](./src/components/TestimoniSection.jsx), lima kartu program pada [`ProgramSection.jsx`](./src/components/ProgramSection.jsx), empat poin keunggulan pada [`KeunggulanSection.jsx`](./src/components/KeunggulanSection.jsx), dokumentasi kegiatan pada [`GaleriSection.jsx`](./src/components/GaleriSection.jsx), dan daftar pertanyaan umum pada [`FaqSection.jsx`](./src/components/FaqSection.jsx).
4. Pada [`KontakSection.jsx`](./src/components/KontakSection.jsx), orang tua memilih program lalu mengisi nama, alamat rumah, dan catatan jadwal untuk mengirim formulir pendaftaran langsung ke WhatsApp Admin (`wa.me/6287742486612`).
5. Di pojok kanan bawah tersedia dua tombol mengambang yang tidak saling bertabrakan: tombol cepat WhatsApp pada [`FloatingWhatsApp.jsx`](./src/components/FloatingWhatsApp.jsx) dan widget Asisten AI pada [`ChatbotWidget.jsx`](./src/components/ChatbotWidget.jsx).
6. Chatbot mengirim pertanyaan (input bebas 1–500 karakter maupun 5 Quick Reply yang tetap dapat dipilih ulang) secara *stateless* ke endpoint `POST /v1/assistant/ask` melalui [`src/services/assistantApi.js`](./src/services/assistantApi.js) dengan timeout `25 detik`, merender tombol CTA dinamis (`action_label` & `action_url`), menyediakan fallback WhatsApp saat error, serta menyimpan riwayat chat di `sessionStorage` (`mumtaz_assistant_chat_history`) dengan tombol `Reset`.

## Struktur direktori

```text
bimbel-mumtaz-react/
├── public/
│   ├── favicon.ico
│   └── assets/
│       └── images/
│           ├── logo-mumtaz.png
│           └── ... (ikon program, hero, testimoni, dan galeri)
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── HeroSection.jsx
│   │   ├── AboutSection.jsx
│   │   ├── TestimoniSection.jsx
│   │   ├── ProgramSection.jsx
│   │   ├── KeunggulanSection.jsx
│   │   ├── GaleriSection.jsx
│   │   ├── FaqSection.jsx
│   │   ├── KontakSection.jsx
│   │   ├── Footer.jsx
│   │   ├── FloatingWhatsApp.jsx
│   │   └── ChatbotWidget.jsx
│   ├── hooks/
│   │   └── useLandingAnimations.js
│   ├── services/
│   │   └── assistantApi.js
│   ├── styles/
│   │   ├── tailwind.css
│   │   ├── style.css
│   │   ├── components.css
│   │   ├── animations.css
│   │   └── chatbot.css
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Stack

- **Frontend:** React 18.3, React DOM 18.3, Vite 6.
- **Styling:** Tailwind CSS v4 ([`src/styles/tailwind.css`](./src/styles/tailwind.css)) dipadukan dengan stylesheet modular pada [`src/styles/style.css`](./src/styles/style.css), [`src/styles/components.css`](./src/styles/components.css), [`src/styles/animations.css`](./src/styles/animations.css), dan [`src/styles/chatbot.css`](./src/styles/chatbot.css).
- **Integrasi AI:** REST API *stateless* `POST /v1/assistant/ask` (tanpa API key di frontend) melalui [`src/services/assistantApi.js`](./src/services/assistantApi.js).
- **Tipografi & Aset:** Google Fonts `Manrope` dan `Inter`, logo resmi di [`public/assets/images/logo-mumtaz.png`](./public/assets/images/logo-mumtaz.png), serta ikon SVG inline.

## Konfigurasi Environment & Menjalankan Proyek

1. Masuk ke direktori proyek dan pasang dependensi:
   ```powershell
   npm install
   ```
2. Salin `.env.example` menjadi `.env` (file `.env` sudah masuk `.gitignore`):
   ```env
   VITE_AI_API_URL=https://service-mumtaz-ai.proudgrass-089840c0.indonesiacentral.azurecontainerapps.io
   ```
   *(Jika `VITE_AI_API_URL` tidak diset saat build, [`src/services/assistantApi.js`](./src/services/assistantApi.js) tetap memakai URL production sebagai fallback. Pastikan variabel ini juga diatur di dashboard hosting seperti Vercel bila memakai endpoint lain.)*
3. Jalankan server pengembangan lokal di port `5173` (sesuai origin CORS backend):
   ```powershell
   npm run dev
   ```
4. Untuk membuat paket produksi di dalam folder `dist/`:
   ```powershell
   npm run build
   ```
5. Untuk memperbarui nomor WhatsApp Admin, sesuaikan konstanta `OFFICIAL_WA_NUMBER` di [`src/components/Footer.jsx`](./src/components/Footer.jsx) dan `ADMIN_WHATSAPP_URL` di [`src/services/assistantApi.js`](./src/services/assistantApi.js).
