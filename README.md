# CorpDirectory 📱

Aplikasi mobile berbasis React Native (Expo) untuk menampilkan data direktori perusahaan dan lokasi menggunakan REST API publik secara dinamis.

* **Sumber API:** [JSONPlaceholder Users API](https://jsonplaceholder.typicode.com/users)
* **Method & Format:** `GET` — Array of Objects

---

## 🎯 Poin Pemenuhan Rubrik Tugas

### Level 1 — Core Features (Wajib)
- [x] **Asynchronous Fetching:** Menggunakan `async / await` & Native `fetch()`.
- [x] **Lifecycle Control:** Menggunakan `useEffect([])` dipanggil sekali saat *mount*.
- [x] **3 Kondisi UI (UI States):**
  1. **Loading State:** Menampilkan indikator `ActivityIndicator`.
  2. **Error State:** Menampilkan pesan error + Tombol **"Coba Lagi"** (*Retry*).
  3. **Success State:** Menampilkan list data menggunakan `FlatList`.
- [x] **Safe Error Handling:** Menggunakan `try / catch / finally` (Loading dimatikan di blok `finally`).
- [x] **Rich Item Card:** Menampilkan visual gambar gedung, nama perusahaan, PIC, dan kota.

### Level 2 & 3 — Fitur Tambahan (Bonus Nilai)
- [x] **Search / Filter:** Filter data instan berdasarkan nama perusahaan.
- [x] **Pull-to-Refresh:** Usap layar ke bawah untuk memuat ulang data.
- [x] **Empty State:** Tampilan khusus jika hasil pencarian tidak ditemukan.
- [x] **Sorting (A-Z):** Tombol pengurut abjad Ascending & Descending.
- [x] **Detail Modal:** Klik kartu untuk melihat informasi lengkap & koordinat GPS.

---

## 📸 Bukti Screen Capture (3 UI States)

| 1. Loading State | 2. Success State | 3. Error State (+ Retry) |
| :---: | :---: | :---: |
| ![Loading](<img width="720" height="1600" alt="LoadingCus" src="https://github.com/user-attachments/assets/ee39a73b-9af4-453e-90a7-4380b9ba41fa" />
) | ![Success](<img width="720" height="1600" alt="SuksesPru" src="https://github.com/user-attachments/assets/f17dd4f6-864b-460b-94c1-3747deb08b4b" />
) | ![Error](<img width="720" height="1600" alt="gagal" src="https://github.com/user-attachments/assets/86191e99-a7c4-40c9-aee4-d8894c59a57b" />
) |
