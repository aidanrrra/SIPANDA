
/* ==========================================
   SIPANDA - FRONTEND DAN API
   TAHAP 9C: DASHBOARD WARGA
========================================== */

// PENTING: GUNAKAN URL WEB APP MILIKMU YANG SUDAH ADA
const API_URL = "https://script.google.com/macros/s/AKfycbyotSR6IakRpSDObOZoGjjQBcJEoHLEICu4y5uszRFM5xBSmjou6zn-PWLRVuqLMCtF/exec";


// ==========================================
// 1. FUNGSI MENGHUBUNGKAN WEBSITE KE BACKEND
// ==========================================

async function kirimKeBackend(aksi, data = {}) {
    if (API_URL === "TEMPEL_URL_WEB_APP_MILIKMU_DI_SINI") {
        throw new Error("URL Web App belum dimasukkan.");
    }

    const respons = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            aksi: aksi,
            data: data
        })
    });

    const teks = await respons.text();

    let hasil;

    try {
        hasil = JSON.parse(teks);
    } catch (error) {
        throw new Error("Jawaban server tidak dapat dibaca.");
    }

    if (!hasil.berhasil) {
        throw new Error(hasil.pesan || "Permintaan gagal.");
    }

    return hasil.data;
}


// ==========================================
// 2. MENGAMBIL ELEMEN HTML
// ==========================================

const modalAkun = document.getElementById("modalAkun");
const judulModal = document.getElementById("judulModal");
const deskripsiModal = document.getElementById("deskripsiModal");
const kolomNama = document.getElementById("kolomNama");
const tombolAkun = document.getElementById("tombolAkun");
const teksPindah = document.getElementById("teksPindah");
const formAkun = document.getElementById("formAkun");
const pesanAkun = document.getElementById("pesanAkun");

let modeAkun = "login";


// ==========================================
// 3. FORM LOGIN
// ==========================================

function tampilkanLogin() {
    modeAkun = "login";

    modalAkun.classList.add("active");

    judulModal.textContent = "Masuk Akun";

    deskripsiModal.textContent =
        "Silakan masuk untuk menggunakan layanan SIPANDA.";

    kolomNama.classList.add("hidden");

    document.getElementById("nama").required = false;

    tombolAkun.textContent = "Masuk";

    teksPindah.innerHTML =
        'Belum memiliki akun? <a href="#" onclick="tampilkanDaftar(); return false;">Daftar sekarang</a>';

    formAkun.reset();

    pesanAkun.textContent = "";
}


// ==========================================
// 4. FORM PENDAFTARAN
// ==========================================

function tampilkanDaftar() {
    modeAkun = "daftar";

    modalAkun.classList.add("active");

    judulModal.textContent = "Daftar Akun";

    deskripsiModal.textContent =
        "Buat akun warga untuk menggunakan layanan SIPANDA.";

    kolomNama.classList.remove("hidden");

    document.getElementById("nama").required = true;

    tombolAkun.textContent = "Daftar Sekarang";

    teksPindah.innerHTML =
        'Sudah memiliki akun? <a href="#" onclick="tampilkanLogin(); return false;">Masuk di sini</a>';

    formAkun.reset();

    pesanAkun.textContent = "";
}


// ==========================================
// 5. MENUTUP MODAL
// ==========================================

function tutupModal() {
    modalAkun.classList.remove("active");
    formAkun.reset();
    pesanAkun.textContent = "";
}

modalAkun.addEventListener("click", function(event) {
    if (event.target === modalAkun) {
        tutupModal();
    }
});


// ==========================================
// 6. PROSES LOGIN DAN PENDAFTARAN
// ==========================================

formAkun.addEventListener("submit", async function(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const kataSandi = document.getElementById("kataSandi").value;

    tombolAkun.disabled = true;
    tombolAkun.textContent = "Memproses...";

    pesanAkun.style.color = "#b45309";
    pesanAkun.textContent = "Menghubungkan ke server SIPANDA...";

    try {
        if (modeAkun === "daftar") {

            const hasil = await kirimKeBackend("daftar", {
                nama: nama,
                email: email,
                kataSandi: kataSandi
            });

            pesanAkun.style.color = "#15803d";
            pesanAkun.textContent =
                hasil.pesan || "Pendaftaran berhasil. Silakan masuk.";

            formAkun.reset();

            setTimeout(function() {
                tampilkanLogin();
            }, 1800);

        } else {

            const hasil = await kirimKeBackend("login", {
                email: email,
                kataSandi: kataSandi
            });

            if (!hasil.token) {
                throw new Error("Token login tidak ditemukan.");
            }

            sessionStorage.setItem("sipanda_token", hasil.token);
            sessionStorage.setItem("sipanda_nama", hasil.nama);
            sessionStorage.setItem("sipanda_email", hasil.email);
            sessionStorage.setItem("sipanda_peran", hasil.peran);

            pesanAkun.style.color = "#15803d";
            pesanAkun.textContent =
                "Login berhasil! Selamat datang, " + hasil.nama + ".";

            setTimeout(async function() {
                tutupModal();
                await bukaDashboard();
            }, 800);
        }

    } catch (error) {

        pesanAkun.style.color = "#dc2626";
        pesanAkun.textContent = error.message;

        console.error("Kesalahan SIPANDA:", error);

    } finally {

        tombolAkun.disabled = false;

        tombolAkun.textContent =
            modeAkun === "login" ? "Masuk" : "Daftar Sekarang";
    }
});


// ==========================================
// 7. MEMBUKA DASHBOARD SESUAI PERAN
// ==========================================

async function bukaDashboard() {
    const token = sessionStorage.getItem("sipanda_token");
    const nama = sessionStorage.getItem("sipanda_nama");
    const peran = sessionStorage.getItem("sipanda_peran");

    if (!token || !peran) {
        kembaliKeBeranda();
        return;
    }

    document.getElementById("halamanPublik").classList.add("hidden");
    document.getElementById("halamanDashboard").classList.remove("hidden");

    document.getElementById("tombolPublik").classList.add("hidden");
    document.getElementById("menuPublik").classList.add("hidden");
    document.getElementById("tombolDashboard").classList.remove("hidden");

    document.getElementById("namaNavbar").textContent = nama || "Pengguna";

    document.getElementById("sapaanWarga").textContent =
        "Halo, " + (nama || "Pengguna") + "!";

   document.getElementById("dashboardWarga").classList.add("hidden");if (peran === "warga")document.getElementById("dashboardAdmin").classList.add("hidden");
document.getElementById("welcomeBannerWarga").classList.add("hidden");

    if (peran === "warga") {

        document.getElementById("dashboardWarga").classList.remove("hidden");
	document.getElementById("welcomeBannerWarga").classList.remove("hidden");

        try {
            await muatPengajuanWarga();
        } catch (error) {
            tampilkanKesalahanSesi(error);
        }

   
    } else if (peran === "admin") {

        document.getElementById("dashboardAdmin").classList.remove("hidden");

        const sapaanAdmin = document.getElementById("sapaanAdmin");

        if (sapaanAdmin) {
            sapaanAdmin.textContent = "Halo, " + nama + "!";
        }

        await muatPengajuanAdmin();

    } else {
        kembaliKeBeranda();
    }


}


// ==========================================
// 8. MEMUAT DAFTAR PENGAJUAN WARGA
// ==========================================

async function muatPengajuanWarga() {
    const token = sessionStorage.getItem("sipanda_token");

    const tabel = document.getElementById("tabelPengajuan");

    tabel.innerHTML =
        '<tr><td colspan="7" class="empty-table">Sedang memuat data...</td></tr>';

    try {
        const hasil = await kirimKeBackend("pengajuanWarga", {
            token: token
        });

        const daftar = hasil.dataPengajuan || [];

        
animasiAngka("jumlahPengajuan", daftar.length);

animasiAngka(
    "jumlahMenunggu",
    daftar.filter(item => item.status === "Menunggu Verifikasi").length
);

animasiAngka(
    "jumlahDiproses",
    daftar.filter(item => item.status === "Sedang Diproses").length
);

animasiAngka(
    "jumlahSelesai",
    daftar.filter(item => item.status === "Selesai").length
);

        tampilkanTabelPengajuan(daftar);

        document.getElementById("pesanTabel").textContent =
            "Data pengajuan berhasil diperbarui.";

        document.getElementById("pesanTabel").style.color = "#15803d";

    } catch (error) {

        tabel.innerHTML =
            '<tr><td colspan="7" class="empty-table">Gagal memuat data pengajuan.</td></tr>';

        document.getElementById("pesanTabel").textContent = error.message;
        document.getElementById("pesanTabel").style.color = "#dc2626";

        throw error;
    }
}


// ==========================================
// 9. MENAMPILKAN DATA KE TABEL
// ==========================================

function tampilkanTabelPengajuan(daftar) {
    const tabel = document.getElementById("tabelPengajuan");

    if (!daftar || daftar.length === 0) {
        tabel.innerHTML =
            '<tr><td colspan="7" class="empty-table">Kamu belum memiliki pengajuan surat.</td></tr>';
        return;
    }

    tabel.innerHTML = "";

    daftar.forEach(function(item, index) {
        const baris = document.createElement("tr");

        const kolom = [
            index + 1,
            item.nomorPengajuan,
            item.jenisSurat,
            formatTanggal(item.tanggalPengajuan),
            "",
            item.catatanAdmin || "-",
            ""
        ];

        kolom.forEach(function(nilai, nomorKolom) {
            const td = document.createElement("td");

            if (nomorKolom === 4) {
                const label = document.createElement("span");
                label.className = "status-label " + kelasStatus(item.status);
                label.textContent = item.status || "-";
                td.appendChild(label);

            } else if (nomorKolom === 6) {
                const tombol = document.createElement("button");
                tombol.className = "btn-riwayat";
                tombol.textContent = "Lihat";
                tombol.addEventListener("click", function() {
                    lihatRiwayat(item.idPengajuan, item.nomorPengajuan);
                });
                td.appendChild(tombol);

            } else {
                td.textContent = nilai;
            }

            baris.appendChild(td);
        });

        tabel.appendChild(baris);
    });
}


// ==========================================
// 10. MEMBUAT WARNA STATUS
// ==========================================

function kelasStatus(status) {
    switch (status) {
        case "Menunggu Verifikasi":
            return "status-menunggu";

        case "Sedang Diproses":
            return "status-proses";

        case "Selesai":
            return "status-selesai";

        case "Perlu Perbaikan":
            return "status-perbaikan";

        case "Ditolak":
            return "status-ditolak";

        default:
            return "";
    }
}


// ==========================================
// 11. FORMAT TANGGAL
// ==========================================

function formatTanggal(tanggal) {
    if (!tanggal) {
        return "-";
    }

    const waktu = new Date(tanggal);

    if (isNaN(waktu.getTime())) {
        return "-";
    }

    return waktu.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}


// ==========================================
// 12. MENGIRIM PENGAJUAN SURAT
// ==========================================

document.getElementById("formPengajuan").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const token = sessionStorage.getItem("sipanda_token");

        const jenisSurat =
            document.getElementById("jenisSurat").value;

        const keperluan =
            document.getElementById("keperluan").value.trim();

        const tombol = document.getElementById("tombolAjukan");
        const pesan = document.getElementById("pesanPengajuan");

        tombol.disabled = true;
        tombol.textContent = "Mengirim...";

        pesan.style.color = "#b45309";
        pesan.textContent = "Sedang menyimpan pengajuan surat...";

        try {
            const hasil = await kirimKeBackend("ajukanSurat", {
                token: token,
                jenisSurat: jenisSurat,
                keperluan: keperluan
            });

            pesan.style.color = "#15803d";

            pesan.textContent =
                "Berhasil! Nomor pengajuan kamu: " +
                hasil.nomorPengajuan;
tampilkanNotifikasi(
    "Pengajuan Berhasil!",
    "Nomor pengajuan kamu: " + hasil.nomorPengajuan,
    "success"
);

            document.getElementById("formPengajuan").reset();

            await muatPengajuanWarga();

        } catch (error) {

            pesan.style.color = "#dc2626";
            pesan.textContent = error.message;
tampilkanNotifikasi(
    "Pengajuan Gagal",
    error.message,
    "error"
);

        } finally {

            tombol.disabled = false;
            tombol.textContent = "Kirim Pengajuan";
        }
    }
);


// ==========================================
// 13. MELIHAT RIWAYAT STATUS
// ==========================================

async function lihatRiwayat(idPengajuan, nomorPengajuan) {
    const token = sessionStorage.getItem("sipanda_token");

    const bagian = document.getElementById("bagianRiwayat");
    const isi = document.getElementById("isiRiwayat");

    bagian.classList.remove("hidden");

    document.getElementById("nomorRiwayat").textContent =
        "Nomor pengajuan: " + nomorPengajuan;

    isi.textContent = "Sedang mengambil riwayat pengajuan...";

    bagian.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const hasil = await kirimKeBackend("riwayatWarga", {
            token: token,
            idPengajuan: idPengajuan
        });

        const daftar = hasil.riwayat || [];

        isi.innerHTML = "";

        if (daftar.length === 0) {
            isi.textContent =
                "Belum ada perubahan status. Pengajuan masih menunggu proses pemeriksaan.";
            return;
        }

        daftar.forEach(function(item) {
            const wadah = document.createElement("div");
            wadah.className = "riwayat-item";

            const judul = document.createElement("h4");
            judul.textContent =
                (item.statusLama || "Status awal") +
                " → " + item.statusBaru;

            const tanggal = document.createElement("p");
            tanggal.textContent =
                "Tanggal: " + formatTanggal(item.tanggalPerubahan);

            const catatan = document.createElement("p");
            catatan.textContent =
                "Catatan: " + (item.catatan || "-");

            const admin = document.createElement("p");
            admin.textContent =
                "Admin: " + (item.admin || "-");

            wadah.appendChild(judul);
            wadah.appendChild(tanggal);
            wadah.appendChild(catatan);
            wadah.appendChild(admin);

            isi.appendChild(wadah);
        });

    } catch (error) {

        isi.textContent = "Gagal mengambil riwayat: " + error.message;
    }
}


function tutupRiwayat() {
    document.getElementById("bagianRiwayat").classList.add("hidden");
}


// ==========================================
// 14. MENANGANI KESALAHAN SESI
// ==========================================

function tampilkanKesalahanSesi(error) {
    document.getElementById("pesanTabel").textContent =
        error.message;

    document.getElementById("pesanTabel").style.color = "#dc2626";

    if (
        error.message.toLowerCase().includes("sesi") ||
        error.message.toLowerCase().includes("token")
    ) {
        sessionStorage.removeItem("sipanda_token");
        sessionStorage.removeItem("sipanda_nama");
        sessionStorage.removeItem("sipanda_email");
        sessionStorage.removeItem("sipanda_peran");

        alert("Sesi login tidak berlaku. Silakan masuk kembali.");

        kembaliKeBeranda();
    }
}


// ==========================================
// 15. LOGOUT
// ==========================================

async function keluarAkun() {
    const token = sessionStorage.getItem("sipanda_token");

    try {
        if (token) {
            await kirimKeBackend("logout", {
                token: token
            });
        }
    } catch (error) {
        console.error("Logout server:", error);
    }

    sessionStorage.removeItem("sipanda_token");
    sessionStorage.removeItem("sipanda_nama");
    sessionStorage.removeItem("sipanda_email");
    sessionStorage.removeItem("sipanda_peran");

    kembaliKeBeranda();
}


// ==========================================
// 16. KEMBALI KE HALAMAN BERANDA
// ==========================================

function kembaliKeBeranda() {
    document.getElementById("halamanPublik").classList.remove("hidden");
    document.getElementById("halamanDashboard").classList.add("hidden");

    document.getElementById("tombolPublik").classList.remove("hidden");
    document.getElementById("menuPublik").classList.remove("hidden");
    document.getElementById("tombolDashboard").classList.add("hidden");

    document.getElementById("bagianRiwayat").classList.add("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==========================================
// 17. MEMERIKSA SESI SAAT WEBSITE DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {
    const token = sessionStorage.getItem("sipanda_token");

    if (token) {
        await bukaDashboard();
    }
});

/* ==========================================
   SIPANDA - DASHBOARD ADMIN
   TAHAP 9D
========================================== */

let dataPengajuanAdmin = [];
let idPengajuanAdminAktif = "";

// 1. MEMUAT DATA PENGAJUAN
async function muatPengajuanAdmin() {
    const pesan = document.getElementById("pesanAdmin");
    const tabel = document.getElementById("tabelPengajuanAdmin");

    try {
        if (pesan) pesan.textContent = "Memuat data pengajuan...";
        if (tabel) tabel.innerHTML = "";

        const token = sessionStorage.getItem("sipanda_token");

        const hasil = await kirimKeBackend("pengajuanAdmin", {
            token: token
        });

        dataPengajuanAdmin = hasil.dataPengajuan || [];

        tampilkanStatistikAdmin();
        tampilkanTabelPengajuanAdmin();
        pasangEventAdmin();

        if (pesan) {
            pesan.textContent = dataPengajuanAdmin.length
                ? "Data pengajuan berhasil dimuat."
                : "Belum ada pengajuan surat.";
        }

    } catch (error) {
        console.error("Gagal memuat dashboard admin:", error);

        if (pesan) {
            pesan.textContent = "Gagal memuat data: " + error.message;
        }
    }
}


// 2. MENAMPILKAN STATISTIK
function tampilkanStatistikAdmin() {
    const total = dataPengajuanAdmin.length;

    const menunggu = dataPengajuanAdmin.filter(
        item => item.status === "Menunggu Verifikasi"
    ).length;

    const diproses = dataPengajuanAdmin.filter(
        item => item.status === "Sedang Diproses"
    ).length;

    const selesai = dataPengajuanAdmin.filter(
        item => item.status === "Selesai"
    ).length;

    
animasiAngka("adminJumlahTotal", total);
animasiAngka("adminJumlahMenunggu", menunggu);
animasiAngka("adminJumlahDiproses", diproses);
animasiAngka("adminJumlahSelesai", selesai);
}


// 3. MEMASANG EVENT TOMBOL DAN FILTER
function pasangEventAdmin() {
    const pencarian = document.getElementById("cariPengajuanAdmin");
    const filter = document.getElementById("filterStatusAdmin");
    const tombolMuat = document.querySelector(
        '[onclick="muatPengajuanAdmin()"]'
    );

    if (pencarian && !pencarian.dataset.terpasang) {
        pencarian.addEventListener("input", tampilkanTabelPengajuanAdmin);
        pencarian.dataset.terpasang = "ya";
    }

    if (filter && !filter.dataset.terpasang) {
        filter.addEventListener("change", tampilkanTabelPengajuanAdmin);
        filter.dataset.terpasang = "ya";
    }

    if (tombolMuat && !tombolMuat.dataset.terpasang) {
        tombolMuat.addEventListener("click", muatPengajuanAdmin);
        tombolMuat.dataset.terpasang = "ya";
        tombolMuat.removeAttribute("onclick");
    }

    const form = document.getElementById("formStatusAdmin");

    if (form && !form.dataset.terpasang) {
        form.addEventListener("submit", simpanStatusPengajuanAdmin);
        form.dataset.terpasang = "ya";
    }
}


// 4. MENAMPILKAN TABEL PENGAJUAN
function tampilkanTabelPengajuanAdmin() {
    const tabel = document.getElementById("tabelPengajuanAdmin");
    const pencarian = document.getElementById("cariPengajuanAdmin");
    const filter = document.getElementById("filterStatusAdmin");

    if (!tabel) return;

    const kataKunci = pencarian ? pencarian.value.toLowerCase() : "";
    const statusFilter = filter ? filter.value : "";

    const hasilFilter = dataPengajuanAdmin.filter(item => {
        const cocokKata =
            String(item.nomorPengajuan || "").toLowerCase().includes(kataKunci) ||
            String(item.namaWarga || "").toLowerCase().includes(kataKunci) ||
            String(item.jenisSurat || "").toLowerCase().includes(kataKunci);

        const cocokStatus = !statusFilter || item.status === statusFilter;

        return cocokKata && cocokStatus;
    });

    tabel.innerHTML = "";

    if (hasilFilter.length === 0) {
        const baris = document.createElement("tr");
        const kolom = document.createElement("td");

        kolom.colSpan = 7;
        kolom.textContent = "Tidak ada pengajuan yang ditemukan.";

        baris.appendChild(kolom);
        tabel.appendChild(baris);
        return;
    }

    hasilFilter.forEach(item => {
        const baris = document.createElement("tr");

        const nilai = [
            item.nomorPengajuan,
            item.namaWarga,
            item.jenisSurat,
            formatTanggal(item.tanggalPengajuan),
            item.status
        ];

        nilai.forEach(teks => {
            const kolom = document.createElement("td");
            kolom.textContent = teks || "-";
            baris.appendChild(kolom);
        });

        const kolomCatatan = document.createElement("td");
        kolomCatatan.textContent = item.catatanAdmin || "-";
        baris.appendChild(kolomCatatan);

        const kolomAksi = document.createElement("td");
        const tombol = document.createElement("button");

        tombol.type = "button";
        tombol.textContent = "Detail";
        tombol.className = "btn-primary";

        tombol.addEventListener("click", () => {
            bukaDetailPengajuanAdmin(item.idPengajuan);
        });

        kolomAksi.appendChild(tombol);
        baris.appendChild(kolomAksi);

        tabel.appendChild(baris);
    });
}


// 5. MEMBUKA DETAIL PENGAJUAN
function bukaDetailPengajuanAdmin(idPengajuan) {
    const item = dataPengajuanAdmin.find(
        data => String(data.idPengajuan) === String(idPengajuan)
    );

    if (!item) return;

    idPengajuanAdminAktif = item.idPengajuan;

    document.getElementById("detailNomorAdmin").textContent =
        item.nomorPengajuan || "-";

    document.getElementById("detailNamaAdmin").textContent =
        item.namaWarga || "-";

    document.getElementById("detailEmailAdmin").textContent =
        item.emailWarga || "-";

    document.getElementById("detailJenisAdmin").textContent =
        item.jenisSurat || "-";

    document.getElementById("detailTanggalAdmin").textContent =
        formatTanggal(item.tanggalPengajuan);

    document.getElementById("detailStatusAdmin").textContent =
        item.status || "-";

    document.getElementById("detailKeperluanAdmin").textContent =
        item.keperluan || "-";

    document.getElementById("detailCatatanLamaAdmin").textContent =
        item.catatanAdmin || "-";

    document.getElementById("statusBaruAdmin").value =
        item.status || "Menunggu Verifikasi";

    document.getElementById("catatanBaruAdmin").value =
        item.catatanAdmin || "";

    document.getElementById("pesanStatusAdmin").textContent = "";

    document.getElementById("detailPengajuanAdmin")
        .classList.remove("hidden");
}


// 6. MENUTUP DETAIL PENGAJUAN
function tutupDetailPengajuanAdmin() {
    document.getElementById("detailPengajuanAdmin")
        .classList.add("hidden");

    idPengajuanAdminAktif = "";
}


// 7. MENYIMPAN PERUBAHAN STATUS
async function simpanStatusPengajuanAdmin(event) {
    event.preventDefault();

    if (!idPengajuanAdminAktif) {
        alert("Pilih pengajuan terlebih dahulu.");
        return;
    }

    const tombol = document.getElementById("tombolSimpanStatus");
    const pesan = document.getElementById("pesanStatusAdmin");

    const statusBaru =
        document.getElementById("statusBaruAdmin").value;

    const catatan =
        document.getElementById("catatanBaruAdmin").value.trim();

    try {
        tombol.disabled = true;
        tombol.textContent = "Menyimpan...";

        const hasil = await kirimKeBackend("ubahStatus", {
            token: sessionStorage.getItem("sipanda_token"),
            idPengajuan: idPengajuanAdminAktif,
            statusBaru: statusBaru,
            catatan: catatan
        });

        pesan.textContent = hasil.pesan || "Status berhasil diperbarui.";

        const idTerpilih = idPengajuanAdminAktif;

        await muatPengajuanAdmin();

        bukaDetailPengajuanAdmin(idTerpilih);

        document.getElementById("pesanStatusAdmin").textContent =
            hasil.pesan || "Status berhasil diperbarui.";

    } catch (error) {
        console.error("Gagal memperbarui status:", error);
        pesan.textContent = "Gagal menyimpan: " + error.message;

    } finally {
        tombol.disabled = false;
        tombol.textContent = "Simpan Perubahan";
    }
}



/* =========================================
   SIPANDA - SLOW MOTION SCROLL REVEAL
   BERANDA + DASHBOARD WARGA + ADMIN
========================================= */

(function () {

    function aktifkanScrollReveal() {

        const elemen = document.querySelectorAll(
            '#halamanPublik section, ' +
            '.hero-content, ' +
            '.hero-image, ' +
            '.service-card, ' +
            '.feature-card, ' +
            '.about-content, ' +
            '.illustration-card, ' +
            '.welcome-banner, ' +
            '.stat-card, ' +
            '.dashboard-card, ' +
            '.content-card, ' +
            '.admin-stat-card, ' +
            '.admin-table-section, ' +
            '.admin-detail-section'
        );

        if (!('IntersectionObserver' in window)) {
            elemen.forEach(item => {
                item.classList.add('scroll-reveal', 'is-visible');
            });
            return;
        }

        const observer = new IntersectionObserver((entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add('is-visible');

                } else {

                    entry.target.classList.remove('is-visible');

                }

            });

        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -5% 0px'
        });

        elemen.forEach(item => {

            item.classList.add('scroll-reveal');
            observer.observe(item);

        });

    }

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            aktifkanScrollReveal
        );

    } else {

        aktifkanScrollReveal();

    }

})();

/* =========================================
   SIPANDA - FUNGSI POP-UP NOTIFICATION
========================================= */

function tampilkanNotifikasi(judul, pesan, tipe = "success") {

    let container = document.getElementById("sipandaToastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "sipandaToastContainer";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
    }

    const notifikasi = document.createElement("div");
    notifikasi.className = "sipanda-toast " + tipe;

    let ikon = "✓";

    if (tipe === "error") {
        ikon = "×";
    } else if (tipe === "warning") {
        ikon = "!";
    }

    const ikonWadah = document.createElement("div");
    ikonWadah.className = "sipanda-toast-icon";
    ikonWadah.textContent = ikon;

    const isi = document.createElement("div");
    isi.className = "sipanda-toast-content";

    const judulElemen = document.createElement("strong");
    judulElemen.textContent = judul;

    const pesanElemen = document.createElement("p");
    pesanElemen.textContent = pesan;

    isi.appendChild(judulElemen);
    isi.appendChild(pesanElemen);

    const tombolTutup = document.createElement("button");
    tombolTutup.className = "sipanda-toast-close";
    tombolTutup.type = "button";
    tombolTutup.textContent = "×";
    tombolTutup.setAttribute("aria-label", "Tutup notifikasi");

    notifikasi.appendChild(ikonWadah);
    notifikasi.appendChild(isi);
    notifikasi.appendChild(tombolTutup);

    container.appendChild(notifikasi);

    function tutupNotifikasi() {
        notifikasi.classList.remove("show");

        setTimeout(function() {
            notifikasi.remove();

            if (container && container.children.length === 0) {
                container.remove();
            }
        }, 400);
    }

    tombolTutup.addEventListener("click", tutupNotifikasi);

    requestAnimationFrame(function() {
        notifikasi.classList.add("show");
    });

    setTimeout(tutupNotifikasi, 4500);
}

/* =========================================
   SIPANDA - ANIMASI ANGKA STATISTIK
========================================= */

function animasiAngka(idElemen, angkaTujuan) {

    const elemen = document.getElementById(idElemen);

    if (!elemen) return;

    const target = Number(angkaTujuan) || 0;
    const durasi = 1200;
    const mulai = performance.now();

    elemen.textContent = "0";

    function hitungSekarang(waktu) {

        const progres = Math.min((waktu - mulai) / durasi, 1);

        // Efek gerakan melambat menjelang angka akhir
        const gerakan = 1 - Math.pow(1 - progres, 3);

        const angkaSaatIni = Math.floor(gerakan * target);

        elemen.textContent = angkaSaatIni.toLocaleString("id-ID");

        if (progres < 1) {
            requestAnimationFrame(hitungSekarang);
        } else {
            elemen.textContent = target.toLocaleString("id-ID");
        }
    }

    requestAnimationFrame(hitungSekarang);
}

