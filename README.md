# Campus Lost & Found

Prototype web untuk mencatat barang hilang dan temuan di lingkungan kampus.

## Menjalankan dan membagikan aplikasi

Untuk mencoba di komputer sendiri, buka `index.html` di browser modern. Untuk dipakai pengguna lain melalui GitHub Desktop:

1. Tambahkan folder proyek ini sebagai local repository di GitHub Desktop.
2. Commit perubahan yang ingin diterbitkan.
3. Pilih **Publish repository** di GitHub Desktop untuk mengunggah repository ke akun GitHub.
4. Di halaman repository GitHub, buka **Settings → Pages**, pilih branch `main` dan folder `/ (root)` sebagai sumber publikasi, lalu simpan.
5. Setelah GitHub Pages selesai menerbitkan situs, buka URL yang ditampilkan di pengaturan Pages dan bagikan URL HTTPS itu kepada pengguna.

GitHub Pages membuat situs dapat diakses publik di internet, termasuk saat repository privat pada paket yang mendukungnya. Pada GitHub Free, repository untuk Pages harus publik. Jangan hanya mengunggah `index.html`; file halaman, gaya, JavaScript, manifest, ikon, dan service worker perlu ikut berada bersama. Folder `sources/` dan instruksi lokal `AGENTS.md` sengaja dikecualikan dari Git.

Setelah dibuka melalui HTTPS, browser dapat memasang aplikasi ini ke layar utama dan menyimpan app shell agar halaman tetap bisa dibuka saat offline. Service Worker memerlukan HTTPS (atau localhost saat pengembangan); LocalStorage tetap berfungsi ketika file dibuka langsung, tetapi pemasangan/offline PWA tidak aktif pada `file://`.

Data tersimpan otomatis di LocalStorage pada origin dan profil browser masing-masing. Artinya data pengguna A tidak dibagikan atau disinkronkan ke pengguna B. Jika beberapa orang memakai profil browser yang sama, mereka akan melihat data yang sama pada profil itu. Menghapus data situs dari pengaturan browser juga akan menghapus catatan lokal tersebut.

Gunakan **Muat data contoh** untuk mengisi lima catatan awal. Form **Catat barang** menambahkan data; pencarian menerima kode barang dan memakai Linear Search; tombol **Nama A–Z / Z–A** mengurutkan nama dengan Bubble Sort. Status bisa diubah langsung pada tabel. Saat barang berjenis **Hilang** diubah menjadi **Ditemukan**, jenisnya otomatis berubah menjadi **Temuan** dengan status **Menunggu pemilik**, sehingga muncul pada daftar temuan. Menu `···` menyediakan bersihkan pencarian dan hapus semua data. Tombol **Selesai melihat** membersihkan filter dan kembali ke atas; tutup tab untuk keluar dari prototype.

## Batas implementasi

`app.js`, `index.html`, dan `styles.css` adalah lapisan aplikasi web. Data demo disimpan di LocalStorage. Untuk membuat UI berjalan, JavaScript juga menerapkan Linear Search dan Bubble Sort; algoritma browser itu **bukan** kode C.

Implementasi C untuk tugas ada di `c-core/campus_find.h` dan `c-core/campus_find.c`. Di sana `struct Barang` menyimpan data, `linear_search_code` mencari kode secara berurutan, dan `bubble_sort_name` mengurutkan array berdasarkan nama. Modul ini belum dihubungkan ke halaman web. Integrasi berikutnya dapat memakai Emscripten untuk mengompilasi modul menjadi WebAssembly lalu menambahkan jembatan JavaScript; LocalStorage tetap menjadi tugas lapisan web.

## Catatan proyek

- Data bertahan saat halaman dibuka lagi pada browser dan profil yang sama.
- Hapus semua data hanya menghapus catatan prototype pada browser/profil yang sedang digunakan.
- Kode barang harus unik. Pencarian kode tidak membedakan huruf besar dan kecil pada prototype web.
- Modul C membandingkan kode secara persis dan nama mengikuti pengurutan byte `strcmp` (urutan karakter UTF-8/aksen mungkin berbeda dari aturan alfabet Indonesia).

