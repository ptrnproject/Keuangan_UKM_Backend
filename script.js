// Menampilkan pesan di Console Browser
// untuk memastikan aplikasi berhasil dijalankan
console.log("APP START");

// Import fungsi initializeApp dari Firebase
// digunakan untuk menghubungkan aplikasi ke Firebase
import { initializeApp }
from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";

// Import beberapa fungsi Firestore
// untuk menyimpan dan membaca data database
import {
getFirestore,   // koneksi database Firestore
collection,     // memilih koleksi data
addDoc,         // menambah data
getDocs,        // membaca data
onSnapshot      // realtime listener
}
from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

// Konfigurasi project Firebase
// didapat dari Firebase Console
const firebaseConfig = {

  // API Key Firebase
  apiKey: "AIzaSyAH5d547HNpkwKufd2LxO99Zv3gDM10t5Q",

  // Domain autentikasi Firebase
  authDomain: "keuangan-ukm-backend.firebaseapp.com",

  // ID project Firebase
  projectId: "keuangan-ukm-backend",

  // Storage Firebase
  storageBucket: "keuangan-ukm-backend.firebasestorage.app",

  // Sender ID Firebase
  messagingSenderId: "791110604141",

  // App ID Firebase
  appId: "1:791110604141:web:ef8855e1981b678aeef664",

  // Measurement ID Analytics
  measurementId: "G-YSE27245GR"
};

// Membuat koneksi aplikasi ke Firebase
const app =
initializeApp(firebaseConfig);

// Membuat koneksi ke Firestore Database
const db =
getFirestore(app);

// Menyimpan lokasi file logo kampus
const logoKampus = "image/LOGO KAMPUS.png";

// Menampilkan pesan sukses koneksi Firebase
console.log("Firebase Connected");

// Array kosong untuk menampung data anggota
let anggota = [];

// Mengambil data pembayaran kas
// dari Local Storage browser
let pembayaranKas =
JSON.parse(localStorage.getItem("pembayaranKas")) || [];

// Mengambil data transaksi
// dari Local Storage browser
let transaksi =
JSON.parse(localStorage.getItem("transaksi")) || [];

// Nominal kas wajib per bulan
const kasPerBulan = 20000;

// Array daftar nama bulan
// digunakan untuk filter dan laporan
const daftarBulan = [

"Januari",
"Februari",
"Maret",
"April",
"Mei",
"Juni",
"Juli",
"Agustus",
"September",
"Oktober",
"November",
"Desember"

];

// Memeriksa setiap transaksi
transaksi.forEach(t => {

    // Jika transaksi belum memiliki tanggal
    if(!t.tanggal){

        // Tambahkan tanggal hari ini
        t.tanggal =
        new Date()
        .toLocaleDateString("id-ID");

    }

});

// Menyimpan ulang data ke Local Storage
saveData();

// Fungsi untuk menyimpan seluruh data
// ke Local Storage browser
function saveData(){

// Menyimpan data anggota
localStorage.setItem(
"anggota",
JSON.stringify(anggota)
);

// Menyimpan data pembayaran kas
localStorage.setItem(
"pembayaranKas",
JSON.stringify(pembayaranKas)
);

// Menyimpan data transaksi
localStorage.setItem(
"transaksi",
JSON.stringify(transaksi)
);

}

// ======================================
// FUNGSI TAMBAH ANGGOTA
// ======================================

// Fungsi asynchronous karena menggunakan Firebase (addDoc)
async function tambahAnggota(){

    // Mengambil nilai dari input dengan id "namaAnggota"
    let nama =
    document.getElementById(
    "namaAnggota"
    ).value;

    // Jika input kosong maka fungsi berhenti
    if(nama==="") return;

    // Menambahkan data anggota ke array anggota
    anggota.push({
        nama:nama
    });

    // Menyimpan data anggota ke Firebase Firestore
    await addDoc(

        // Memilih collection bernama "anggota"
        collection(db,"anggota"),

        // Data yang disimpan
        {
            nama:nama,
            tanggal:new Date()
        }

    );

    // Menyimpan data ke localStorage
    saveData();

    // Memperbarui tampilan halaman
    render();

    // Mengosongkan kembali input setelah berhasil disimpan
    document.getElementById(
    "namaAnggota"
    ).value="";

    // Menampilkan notifikasi berhasil
    alert(
    "Anggota berhasil disimpan ke Firebase"
    );

}

// Membuat fungsi bisa dipanggil dari tombol HTML
window.tambahAnggota = tambahAnggota;



// ======================================
// FUNGSI PEMBAYARAN KAS
// ======================================

function bayarKas(){

    // Mengambil nama anggota yang dipilih
    let nama =
    document.getElementById(
    "anggotaSelect"
    ).value;

    // Mengambil bulan yang sedang dipilih
    let bulan =
    document.getElementById(
    "filterBulan"
    ).value;

    // Mengambil tahun yang sedang dipilih
    let tahun =
    document.getElementById(
    "filterTahun"
    ).value;

    // Mengambil nominal pembayaran kas
    // lalu mengubahnya menjadi tipe Number
    let nominal =
    Number(
    document.getElementById(
    "nominalKas"
    ).value
    );

    // Menyimpan tanggal pembayaran hari ini
    let tanggal =
    new Date()
    .toLocaleDateString("id-ID");

    // Membuat key unik bulan-tahun
    // Contoh: Januari-2026
    let key =
    `${bulan}-${tahun}`;

    // Mengecek apakah anggota sudah membayar
    // pada bulan dan tahun yang sama
    let sudahAda =
    pembayaranKas.find(

        p =>

        p.nama===nama &&
        p.bulan===bulan &&
        p.tahun===tahun

    );

    // Jika sudah membayar
    if(sudahAda){

        // Menampilkan peringatan
        alert(
        "Sudah membayar bulan ini"
        );

        // Menghentikan proses
        return;

    }

    // Menambahkan data pembayaran kas
    pembayaranKas.push({

        nama,
        bulan,
        tahun,
        nominal,
        tanggal

    });

    // Menambahkan transaksi pemasukan otomatis
    transaksi.push({

        // Keterangan transaksi
        ket:
        `Kas ${bulan} ${tahun} - ${nama}`,

        // Nominal pemasukan
        jumlah:nominal,

        // Jenis transaksi
        jenis:"pemasukan",

        // Tanggal transaksi
        tanggal:
        new Date()
        .toLocaleDateString("id-ID")

    });

    // Menyimpan perubahan ke localStorage
    saveData();

    // Memperbarui tampilan halaman
    render();

}

// ======================================
// FUNGSI TAMBAH TRANSAKSI
// ======================================

// Fungsi untuk menambahkan transaksi
// pemasukan atau pengeluaran
function tambahTransaksi(){

    // Mengambil isi input keterangan
    let ket =
    document.getElementById(
    "keterangan"
    ).value;

    // Mengambil jumlah transaksi
    // lalu mengubahnya menjadi tipe Number
    let jumlah =
    Number(
    document.getElementById(
    "jumlah"
    ).value
    );

    // Mengambil jenis transaksi
    // (pemasukan atau pengeluaran)
    let jenis =
    document.getElementById(
    "jenis"
    ).value;

    // Menambahkan data transaksi
    // ke dalam array transaksi
    transaksi.push({

        // Keterangan transaksi
        ket,

        // Nominal transaksi
        jumlah,

        // Jenis transaksi
        jenis,

        // Menyimpan tanggal transaksi
        tanggal:
        new Date()
        .toLocaleDateString("id-ID")

    });

    // Menyimpan data ke localStorage
    saveData();

    // Memperbarui tampilan halaman
    render();

}



// ======================================
// FUNGSI RENDER
// ======================================

// Fungsi untuk memperbarui seluruh tampilan
function render(){

    // Mengambil bulan yang dipilih
    let bulan =
    document.getElementById(
    "filterBulan"
    ).value;

    // Mengambil tahun yang dipilih
    let tahun =
    document.getElementById(
    "filterTahun"
    ).value;

    // Mengambil elemen dropdown anggota
    let select =
    document.getElementById(
    "anggotaSelect"
    );

    // Mengosongkan isi dropdown terlebih dahulu
    select.innerHTML="";

    // Menampilkan semua anggota
    // ke dalam dropdown
    anggota.forEach(a=>{

        select.innerHTML +=
        `<option>${a.nama}</option>`;

    });

    // Mengambil elemen daftar
    // anggota yang sudah bayar
    let sudah =
    document.getElementById(
    "sudahBayar"
    );

    // Mengambil elemen daftar
    // anggota yang belum bayar
    let belum =
    document.getElementById(
    "belumBayar"
    );

    // Mengosongkan isi daftar
    sudah.innerHTML="";
    belum.innerHTML="";

    // Variabel penghitung anggota lunas
    let jumlahLunas=0;

    // Mengecek setiap anggota
    anggota.forEach(a=>{

        // Mencari apakah anggota
        // sudah membayar pada bulan dan tahun tertentu
        let bayar =
        pembayaranKas.find(

            p=>

            p.nama===a.nama &&
            p.bulan===bulan &&
            p.tahun===tahun

        );

        // Jika data pembayaran ditemukan
        if(bayar){

            // Menambah jumlah anggota lunas
            jumlahLunas++;

            // Menampilkan ke daftar sudah bayar
            sudah.innerHTML += `
            <li>

                <b>${a.nama}</b>

                <br>

                Rp ${bayar.nominal.toLocaleString()}

                <br>

                ${bayar.tanggal}

            </li>
            `;

        }else{

            // Jika belum membayar
            // tampilkan ke daftar belum bayar
            belum.innerHTML += `
            <li>${a.nama}</li>
            `;

        }

    });

// Menampilkan jumlah anggota yang sudah membayar
document.getElementById(
"jumlahLunas"
).innerText =
jumlahLunas;


// Menampilkan jumlah anggota yang belum membayar
// Total anggota dikurangi jumlah yang sudah lunas
document.getElementById(
"jumlahBelum"
).innerText =
anggota.length - jumlahLunas;


// Menampilkan total seluruh anggota
document.getElementById(
"totalAnggota"
).innerText =
anggota.length;


// Variabel untuk menyimpan saldo kas
let saldo = 0;


// Mengambil elemen daftar transaksi
let transaksiList =
document.getElementById(
"transaksiList"
);


// Mengosongkan isi daftar transaksi
// agar tidak terjadi duplikasi saat render ulang
transaksiList.innerHTML = "";


// Melakukan perulangan untuk setiap transaksi
transaksi.forEach(t=>{

    // Jika transaksi adalah pemasukan
    if(t.jenis==="pemasukan"){

        // Tambahkan ke saldo
        saldo += t.jumlah;

    }else{

        // Jika pengeluaran
        // Kurangi saldo
        saldo -= t.jumlah;

    }

    // Menampilkan transaksi ke halaman
    transaksiList.innerHTML += `
    <li class="transaksi-${t.jenis}">

        ${t.ket}

        <br>

        Rp ${t.jumlah.toLocaleString()}

    </li>
    `;

});


// Menampilkan saldo akhir ke dashboard
document.getElementById(
"saldo"
).innerText =
"Rp " +
saldo.toLocaleString();


// Mengambil elemen laporan bulanan
let laporan =
document.getElementById(
"laporanBulanan"
);


// Mengosongkan isi laporan sebelum ditampilkan ulang
laporan.innerHTML = "";


// Membuat objek untuk menyimpan rekap pembayaran
let rekap = {};


// Melakukan perulangan pada seluruh pembayaran kas
pembayaranKas.forEach(p=>{

    // Membuat key unik berdasarkan bulan dan tahun
    // Contoh: Januari-2026
    let key =
    `${p.bulan}-${p.tahun}`;

    // Jika key belum ada
    if(!rekap[key]){

        // Buat nilai awal 0
        rekap[key] = 0;

    }

    // Menambahkan nominal pembayaran ke rekap
    rekap[key] += p.nominal;

});


// Menampilkan hasil rekap ke halaman
for(let key in rekap){

    laporan.innerHTML += `
    <li>

        ${key}

        :

        Rp ${rekap[key].toLocaleString()}

    </li>
    `;

}

}


// Menjalankan render pertama kali
// saat aplikasi dibuka
render();


// =====================================
// FUNGSI RESET SEMUA DATA
// =====================================

function resetSemua(){

    // Menampilkan konfirmasi terlebih dahulu
    if(confirm(
        "Yakin ingin menghapus semua data?"
    )){

        // Menghapus seluruh data
        // yang tersimpan di localStorage
        localStorage.clear();

        // Me-refresh halaman
        // agar data kosong langsung terlihat
        location.reload();

    }

}

// ======================
// PDF AUDIT
// ======================

// Fungsi untuk mengubah angka menjadi format Rupiah
function formatRupiah(angka) {

    // Mengembalikan nilai dalam format Rp.
    return "Rp. " + angka.toLocaleString("en-US");

}

// Fungsi utama untuk membuat file PDF
async function generatePDF() {

    // Membuat objek PDF baru menggunakan jsPDF
    const doc = new window.jspdf.jsPDF();

    // Posisi vertikal awal penulisan
    let y = 20;

    // Jarak antar baris
    let lineHeight = 10;

    // Posisi teks laporan keuangan
    let xLabel = 14;
    let xColon = 70;
    let xValue = 75;

    // Membuat objek gambar logo UKM
    const logo = new Image();

    // Lokasi file logo UKM
    logo.src = "image/LOGO UKM.png";

    // Mengambil bulan dari combobox audit
    let bulan =
    document.getElementById(
    "auditBulan"
    ).value;

    // Mengambil tahun dari combobox audit
    let tahun =
    document.getElementById(
    "auditTahun"
    ).value;

    // Membuat kotak informasi periode
    doc.setFillColor(245,245,245);

    // Warna garis kotak
    doc.setDrawColor(200);

    // Membuat kotak rounded rectangle
    doc.roundedRect(
        10,
        45,
        190,
        25,
        3,
        3,
        "FD"
    );

    // Ukuran font informasi
    doc.setFontSize(11);

    // Menampilkan periode laporan
    doc.text(
        `Periode : ${bulan} ${tahun}`,
        15,
        55
    );

    // Menampilkan tanggal cetak laporan
    doc.text(
        `Tanggal Cetak : ${new Date().toLocaleDateString("id-ID")}`,
        15,
        63
    );

    // Mengatur posisi y
    y = 50;

    // ======================
    // HITUNG TOTAL KEUANGAN
    // ======================

    // Variabel total pemasukan
    let totalPemasukan = 0;

    // Variabel total pengeluaran
    let totalPengeluaran = 0;

    // Melakukan perulangan seluruh transaksi
    transaksi.forEach(t => {

        // Jika transaksi pemasukan
        if(t.jenis === "pemasukan"){

            totalPemasukan += t.jumlah;

        }else{

            totalPengeluaran += t.jumlah;

        }

    });

    // Menghitung saldo akhir
    let saldoAkhir =
    totalPemasukan -
    totalPengeluaran;

    // ======================
    // HEADER PDF
    // ======================

    // Warna background header
    doc.setFillColor(
        90,
        160,
        255
    );

    // Membuat kotak header
    doc.rect(
        0,
        0,
        210,
        35,
        "F"
    );

    // Menampilkan logo kampus di kanan
    doc.addImage(
        logoKampus,
        "PNG",
        175,
        5,
        25,
        25
    );

    // Menampilkan logo UKM di kiri
    doc.addImage(
        logo,
        "PNG",
        10,
        5,
        25,
        25
    );

    // Warna teks putih
    doc.setTextColor(
        255,
        255,
        255
    );

    // Font tebal
    doc.setFont(
        "helvetica",
        "bold"
    );

    // Ukuran judul
    doc.setFontSize(18);

    // Menampilkan nama UKM
    doc.text(
        "UKM BACKEND ENGINEERING",
        105,
        15,
        {align:"center"}
    );

    // Font normal
    doc.setFont(
        "helvetica",
        "normal"
    );

    // Ukuran subjudul
    doc.setFontSize(12);

    // Menampilkan subjudul laporan
    doc.text(
        "Laporan Keuangan Bulanan",
        105,
        24,
        {align:"center"}
    );

    // Mengembalikan warna teks ke hitam
    doc.setTextColor(
        0,
        0,
        0
    );

    y += 30;

    // ======================
    // RINGKASAN KEUANGAN
    // ======================

    // Menampilkan total pemasukan
    doc.text(
        "Total Pemasukan",
        xLabel,
        y
    );

    doc.text(
        ":",
        xColon,
        y
    );

    doc.text(
        formatRupiah(totalPemasukan),
        xValue,
        y
    );

    y += lineHeight;

    // Menampilkan total pengeluaran
    doc.text(
        "Total Pengeluaran",
        xLabel,
        y
    );

    doc.text(
        ":",
        xColon,
        y
    );

    // Warna merah untuk pengeluaran
    doc.setTextColor(
        255,
        0,
        0
    );

    doc.text(
        formatRupiah(totalPengeluaran),
        xValue,
        y
    );

    // Kembalikan warna hitam
    doc.setTextColor(
        0,
        0,
        0
    );

    y += lineHeight;

    // Menampilkan saldo akhir
    doc.text(
        "Saldo Keseluruhan",
        xLabel,
        y
    );

    doc.text(
        ":",
        xColon,
        y
    );

    // Warna hijau untuk saldo
    doc.setTextColor(
        0,
        150,
        0
    );

    doc.text(
        formatRupiah(saldoAkhir),
        xValue,
        y
    );

    // Kembali ke warna hitam
    doc.setTextColor(
        0,
        0,
        0
    );

    y += 15;

    // Garis pemisah
    doc.setDrawColor(180);

    doc.line(
        10,
        y,
        200,
        y
    );

    y += 10;

    // ======================
    // DETAIL PEMBAYARAN KAS
    // ======================

    doc.text(
        "DETAIL PEMBAYARAN KAS",
        14,
        y
    );

    y += 5;

    let dataSudahBayar = [];

    // Mengambil pembayaran sesuai bulan dan tahun
    pembayaranKas.forEach(p => {

        if(
            p.bulan === bulan &&
            p.tahun === tahun
        ){

            dataSudahBayar.push([
                p.nama,
                "Rp " +
                p.nominal.toLocaleString(),
                p.tanggal
            ]);

        }

    });

    // Membuat tabel pembayaran kas
    doc.autoTable({

        startY: y,

        head: [[
            "Nama",
            "Nominal",
            "Tanggal"
        ]],

        body: dataSudahBayar,

        columnStyles: {

            0:{cellWidth:65},
            1:{cellWidth:65},
            2:{cellWidth:52}

        }

    });

    // Posisi setelah tabel
    y =
    doc.lastAutoTable.finalY + 15;

    // ======================
    // DETAIL PENGELUARAN
    // ======================

    let dataPengeluaran = [];

    transaksi.forEach(t => {

        if(
            t.jenis === "pengeluaran"
        ){

            dataPengeluaran.push([

                t.tanggal || "-",

                t.ket,

                "Rp " +
                t.jumlah.toLocaleString()

            ]);

        }

    });

    doc.text(
        "DETAIL PENGELUARAN",
        14,
        y
    );

    y += 5;

    doc.autoTable({

        startY:y,

        head:[[
            "Tanggal",
            "Keterangan",
            "Nominal"
        ]],

        body:dataPengeluaran

    });

    y =
    doc.lastAutoTable.finalY + 15;

    // ======================
    // DATA TUNGGAKAN
    // ======================

    let dataBelumBayar = [];

    anggota.forEach(a => {

        let bulanBelumBayar = [];

        // Menentukan batas bulan sesuai filter
        const bulanSaatIni =
        daftarBulan.indexOf(bulan);

        for(
            let i=0;
            i<=bulanSaatIni;
            i++
        ){

            let namaBulan =
            daftarBulan[i];

            let cek =
            pembayaranKas.find(

                p =>

                p.nama===a.nama &&
                p.bulan===namaBulan &&
                p.tahun===tahun

            );

            // Jika belum membayar
            if(!cek){

                bulanBelumBayar.push(
                    namaBulan
                );

            }

        }

        let totalTunggakan =
        bulanBelumBayar.length *
        kasPerBulan;

        if(
            bulanBelumBayar.length > 0
        ){

            dataBelumBayar.push([

                a.nama,

                bulanBelumBayar.join(", "),

                "Rp " +
                totalTunggakan.toLocaleString()

            ]);

        }

    });

    doc.text(
        "ANGGOTA BELUM BAYAR",
        14,
        y
    );

    y += 5;

    // Membuat tabel tunggakan
    doc.autoTable({

        startY:y,

        head:[[
            "Nama Anggota",
            "Bulan Belum Bayar",
            "Total Tunggakan"
        ]],

        body:dataBelumBayar,

        styles:{
            fontSize:9
        }

    });

    // Menyimpan PDF
    doc.save(
        `Audit_Keuangan_${bulan}_${tahun}.pdf`
    );

}

// Fungsi utama untuk membuat file Excel
function generateExcel(){

    let bulan =
    document.getElementById(
    "auditBulan").value;

    let tahun =
    document.getElementById(
    "auditTahun").value;

    // ======================
    // HITUNG RINGKASAN
    // ======================

    let totalPemasukan = 0;
    let totalPengeluaran = 0;

    transaksi.forEach(t=>{

        if(t.jenis==="pemasukan"){

            totalPemasukan += t.jumlah;

        }else{

            totalPengeluaran += t.jumlah;

        }

    });

    let saldo =
    totalPemasukan -
    totalPengeluaran;

    // ======================
    // WORKBOOK
    // ======================

    const wb =
    XLSX.utils.book_new();

    // ======================
    // SHEET 1 : RINGKASAN
    // ======================

    const ringkasan = [

            ["UKM BACKEND ENGINEERING"],
            ["LAPORAN KEUANGAN BULANAN"],
        [""],

            ["Periode", `${bulan} ${tahun}`],
            ["Tanggal Cetak", new Date().toLocaleDateString("id-ID")],

        [""],

            ["RINGKASAN KEUANGAN"],

            ["Total Pemasukan",
            "Rp " + totalPemasukan.toLocaleString("id-ID")],

            ["Total Pengeluaran",
            "Rp " + totalPengeluaran.toLocaleString("id-ID")],

            ["Saldo Akhir",
            "Rp " + saldo.toLocaleString("id-ID")]

    ];

    const wsRingkasan =
        XLSX.utils.aoa_to_sheet(
        ringkasan
    );

    // Lebar kolom
    wsRingkasan["!cols"] = [
        { wch: 25 },
        { wch: 25 }
    ];

    // Merge judul
    wsRingkasan["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } }
    ];
    wsRingkasan["A1"].s = {

    font: {
        bold: true,
        sz: 16,
        color: { rgb: "FFFFFF" }
    },

    fill: {
        fgColor: { rgb: "2563EB" }
    },

    alignment: {
        horizontal: "center"
    }

};

wsRingkasan["A2"].s = {

    font: {
        bold: true,
        sz: 12
    },

    alignment: {
        horizontal: "center"
    }

};

    XLSX.utils.book_append_sheet(
        wb,
        wsRingkasan,
        "Ringkasan"
    );

    // ======================
    // SHEET 2 : PEMBAYARAN
    // ======================

    let pembayaranData = [];

    pembayaranKas.forEach(p=>{

        if(
            p.bulan===bulan &&
            p.tahun===tahun
        ){

            pembayaranData.push({

                Nama : p.nama,

                Nominal :
                p.nominal,

                Tanggal :
                p.tanggal

            });

        }

    });

    const wsPembayaran =
    XLSX.utils.json_to_sheet(
        pembayaranData
    );

    wsPembayaran["!cols"] = [

        { wch: 30 },
        { wch: 20 },
        { wch: 20 }

    ];

    XLSX.utils.book_append_sheet(
        wb,
        wsPembayaran,
        "Pembayaran Kas"
    );

    // ======================
    // SHEET 3 : PENGELUARAN
    // ======================

    let pengeluaranData = [];

    transaksi.forEach(t=>{

        if(
            t.jenis==="pengeluaran"
        ){

            pengeluaranData.push({

                Tanggal :
                t.tanggal,

                Keterangan :
                t.ket,

                Nominal :
                t.jumlah

            });

        }

    });

    const wsPengeluaran =
    XLSX.utils.json_to_sheet(
        pengeluaranData
    );

    wsPengeluaran["!cols"] = [

        { wch: 20 },
        { wch: 40 },
        { wch: 20 }

    ];

    XLSX.utils.book_append_sheet(
        wb,
        wsPengeluaran,
        "Pengeluaran"
    );

    // ======================
    // SHEET 4 : TUNGGAKAN
    // ======================

    let dataTunggakan = [];

    anggota.forEach(a=>{

        let bulanBelumBayar = [];

        const bulanSaatIni =
        daftarBulan.indexOf(bulan);

        for(
            let i=0;
            i<=bulanSaatIni;
            i++
        ){

            let cek =
            pembayaranKas.find(

                p=>

                p.nama===a.nama &&
                p.bulan===daftarBulan[i] &&
                p.tahun===tahun

            );

            if(!cek){

                bulanBelumBayar.push(
                daftarBulan[i]
                );

            }

        }

        if(
            bulanBelumBayar.length>0
        ){

            dataTunggakan.push({

                Nama : a.nama,

                "Bulan Belum Bayar" :
                bulanBelumBayar.join(", "),

                Tunggakan :

                bulanBelumBayar.length *
                kasPerBulan

            });

        }

    });

    const wsTunggakan =
    XLSX.utils.json_to_sheet(
        dataTunggakan
    );

    wsTunggakan["!cols"] = [

        { wch: 25 },
        { wch: 50 },
        { wch: 20 }

    ];

    XLSX.utils.book_append_sheet(
        wb,
        wsTunggakan,
        "Tunggakan"
    );

    // ======================
    // SIMPAN FILE
    // ======================

    XLSX.writeFile(

        wb,

        `Laporan_Keuangan_${bulan}_${tahun}.xlsx`

    );

}

window.tambahAnggota = tambahAnggota;
window.bayarKas = bayarKas;
window.tambahTransaksi = tambahTransaksi;
window.render = render;
window.generateExcel = generateExcel;
window.resetSemua = resetSemua;
window.generatePDF = generatePDF;
console.log("generatePDF:", typeof generatePDF);
console.log("Firebase app:", app);
console.log("Firestore db:", db);