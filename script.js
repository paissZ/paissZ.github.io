/**
 * SIPANDU PRO v3.0 - Logic Core (Final Version)
 * Fitur: 
 * 1. Dual Grafik (Trend & Distribusi)
 * 2. Filter Kota & Reset
 * 3. Validasi Nama Strict (Regex)
 * 4. Login Split Screen
 */

// ================= 1. DATA SEKOLAH (DATABASE HARDCODED) =================
const schoolsData = [
    { 
        id: 1, npsn: "20501715", name: "SMK 1 Sidoarjo", city: "Sidoarjo", 
        type: "SMK Negeri", accreditation: "A", year: "1975",
        image: "assets/img/SMK 1 SIDOARJO PIC.jpg", video: "assets/video/profil.mp4", 
        desc: "SMK Pusat Keunggulan dengan fasilitas lengkap standar industri.",
        majors: ["Teknik Kendaraan Ringan", "Teknik Audio Video", "Teknik Pemesinan", "Teknik Instalasi Tenaga Listrik", "Teknik Pendingin dan Tata Udara", "Bisnis Konstruksi dan Properti", "Desain Pemodelan dan Informasi Bangunan"],
        address: "l. Monginsidi No.71, Sidokumpul, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61218"
    },
    { 
        id: 2, npsn: "20524311", name: "SMA 1 Blitar", city: "Blitar", 
        type: "SMA Negeri", accreditation: "A", year: "22 Agustus 1955",
        image: "assets/img/SMA 1 BLITAR PIC.jpg", video: "assets/video/profil.mp4", 
        desc: "SMA tertua di Blitar dengan prestasi akademik tinggi.",
        majors: ["IPA", "IPS"],
        address: "Jl. Ahmad Yani No.112, Sanawetan, Kec. Sananwetan, Kota Blitar, Jawa Timur 66131"
    },
    { 
        id: 3, npsn: "20533803", name: "SMK Telkom Malang", city: "Malang", 
        type: "SMK Swasta", accreditation: "A", year: "14 Juni 1992",
        image: "assets/img/SMK TELKOM MALANG.jpeg", video: "assets/video/profil.mp4", 
        desc: "Pelopor SMK IT di Indonesia, fokus pada RPL dan TKJ.",
        majors: [ "Teknik Komputer dan Jaringan", "Rekayasa Perangkat Lunak"],
        address: "Jl. Danau Ranau , Sawojajar, Kec. Kedungkandang, Kota Malang, Jawa Timur 65139"
    },
    { 
        id: 4, npsn: "20532248", name: "SMA 5 Surabaya", city: "Surabaya", 
        type: "SMA Negeri", accreditation: "A", year: "18 Oktober 1957",
        image: "assets/img/SMA 5 SURABAYA.jpeg", video: "assets/video/profil.mp4", 
        desc: "Sekolah favorit di pusat kota dengan kurikulum merdeka.",
        majors: ["IPA", "IPS"],
        address: "Jl. Kusuma Bangsa No.21, Ketabang, Kec. Genteng, Surabaya, Jawa Timur 60272"
    },
    { 
        id: 5, npsn: "20534397", name: "SMK PGRI 1 Kediri", city: "Kediri", 
        type: "SMK Swasta", accreditation: "A", year: "2 Mei 1984",
        image: "assets/img/SMK PGRI 1 KEDIRI PIC.jpg", video: "assets/video/profil.mp4", 
        desc: "Mencetak lulusan siap kerja di industri teknik otomotif.",
        majors: ["Teknik Pemesinan", "Teknik Instalasi Tenaga Listrik", "Teknik Kendaraan Ringan", "Teknik Komputer dan Jaringan", "Teknik Sepeda Motor", "Teknik Body Kendaraan Ringan", "Teknik Ototronik", "Desain Komunikasi Visual"],
        address: "Jl. Himalaya No.06, Sukorame, Kec. Mojoroto, Kota Kediri, Jawa Timur 64114"
    }
];

// State User & Inbox
let currentUser = { isLoggedIn: false, role: 'guest', name: 'Guest', idNumber: '' };
let inbox = [];

// ================= 2. INITIALIZATION & EVENTS =================
$(document).ready(function() {
    // Load Data Awal
    renderSchoolGrid(schoolsData);
    populateCityFilter();
    initCharts(); // Load kedua grafik (Garis & Donat)

    // --- A. VALIDASI INPUT NAMA (Regex Strict: Hanya Huruf) ---
    $('#loginNama').on('input', function() {
        const regex = /^[a-zA-Z\s]*$/; // Hanya huruf a-z, A-Z, dan spasi
        const val = $(this).val();
        const btn = $('#btnSubmitSiswa');
        const err = $('#errorNama');
        const icon = $('#nameValidationIcon');

        if (!regex.test(val)) {
            // Jika ada angka/simbol
            $(this).addClass('input-error animate-shake');
            err.css('opacity', 1); // Tampilkan pesan error
            btn.prop('disabled', true); // Matikan tombol submit
            icon.html('<i class="fa-solid fa-circle-xmark text-red-500"></i>').removeClass('hidden');
            
            // Hapus animasi shake setelah selesai biar bisa trigger lagi
            setTimeout(() => $(this).removeClass('animate-shake'), 500);
        } else {
            // Jika valid (huruf saja)
            $(this).removeClass('input-error');
            err.css('opacity', 0);
            
            if (val.length > 2) {
                btn.prop('disabled', false); // Nyalakan tombol
                icon.html('<i class="fa-solid fa-circle-check text-green-500"></i>').removeClass('hidden');
            } else {
                btn.prop('disabled', true); // Matikan jika terlalu pendek
                icon.addClass('hidden');
            }
        }
    });

    // --- B. VALIDASI INPUT ANGKA (NIK & NPSN) ---
    $('#loginNik, #loginNpsn').on('input', function() {
        // Ganti karakter non-angka dengan string kosong
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    // --- C. HANDLER TOMBOL LOGIN ---
    // 1. Tombol Tutup / Guest
    $('#btnCloseLogin').click(() => { 
        closeLoginOverlay(); 
        setGuestMode(); 
    });

    // 2. Submit Login Siswa
    $('#loginStudentForm').submit(function(e) {
        e.preventDefault();
        const nama = $('#loginNama').val();
        const nik = $('#loginNik').val();
        
        // Double check
        if(nik.length !== 16) { 
            alert("NIK harus 16 digit!"); 
            return; 
        }
        loginUser('student', nama, nik);
    });

    // 3. Submit Login Sekolah
    $('#loginSchoolForm').submit(function(e) {
        e.preventDefault();
        const npsn = $('#loginNpsn').val();
        
        // Cari sekolah berdasarkan NPSN
        const s = schoolsData.find(x => x.npsn === npsn);
        
        if(s) {
            loginUser('school', s.name, npsn);
        } else {
            alert("NPSN tidak terdaftar dalam database!");
        }
    });

    // --- D. SYSTEM FILTER SEKOLAH ---
    function applyFilter() {
        const search = $('#searchInput').val().toLowerCase();
        const city = $('#filterCity').val();
        
        const filtered = schoolsData.filter(s => {
            const matchSearch = s.name.toLowerCase().includes(search);
            const matchCity = city === 'all' || s.city === city;
            return matchSearch && matchCity;
        });
        renderSchoolGrid(filtered);
    }

    $('#searchInput').on('keyup', applyFilter);
    $('#filterCity').on('change', applyFilter);

    // Tombol Reset Filter
    $('#btnResetFilter').click(function() {
        $('#searchInput').val('');
        $('#filterCity').val('all');
        renderSchoolGrid(schoolsData); // Tampilkan semua
    });

    // --- E. MODAL HANDLER ---
    $('#closeModal, #modalBackdrop').click(() => {
        $('#detailModal').fadeOut();
        $('#mVideo')[0].pause(); // Stop video saat tutup
    });
    
    // --- F. FORM LAYANAN HANDLER ---
    $('#serviceForm').submit(function(e) {
        e.preventDefault();
        
        const prio = $('input[name="prio"]:checked').val();
        const layanan = $('#formServiceType option:selected').text();
        const sekolah = $('#formSchoolSelect').val();
        
        // Tampilkan Alert Sukses
        alert(`SUKSES!\nPengajuan '${layanan}' ke '${sekolah}' berhasil dikirim.\nPrioritas: ${prio}`);
        
        // Masukkan ke Inbox (Simulasi Server Response)
        inbox.unshift({
            sender: "Sistem SIPANDU",
            title: "Pengajuan Diterima",
            msg: `Layanan: ${layanan}\nSekolah Tujuan: ${sekolah}\nPrioritas: ${prio}\n\nStatus: Sedang Diverifikasi oleh Admin Sekolah.`,
            time: "Baru saja"
        });
        renderInbox();
        
        // Tampilkan Badge Notifikasi
        $('#msgBadge').removeClass('hidden');
        
        // Reset Form
        this.reset();
        // Isi ulang data diri agar user tidak perlu mengetik ulang
        $('#formNama').val(currentUser.name);
        $('#formNik').val(currentUser.idNumber);
        
        // Pindah ke halaman Pesan
        switchSection('pesan');
    });
});

// ================= 3. LOGIC FUNCTIONS =================

// Populate Dropdown Kota secara Dinamis
function populateCityFilter() {
    // Ambil daftar kota unik dari data sekolah
    const cities = [...new Set(schoolsData.map(s => s.city))];
    
    cities.forEach(c => {
        $('#filterCity').append(`<option value="${c}">${c}</option>`);
    });
}

// Render Grid Sekolah
function renderSchoolGrid(data) {
    const c = $('#schoolGrid');
    c.empty();
    
    if (data.length === 0) {
        c.html('<div class="col-span-3 text-center text-gray-500 py-10 border border-dashed border-gray-700 rounded-lg">Data tidak ditemukan. Coba kata kunci lain.</div>');
        return;
    }
    
    data.forEach(s => {
        c.append(`
            <div class="glass-card rounded-xl overflow-hidden border border-white/10 hover:border-neonBlue transition group flex flex-col">
                <div class="h-48 relative overflow-hidden">
                    <img src="${s.image}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700" onerror="this.src='https://via.placeholder.com/400x200?text=Foto+Sekolah'">
                    <div class="absolute bottom-2 right-2 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-white border border-white/20">
                        <i class="fa-solid fa-map-marker-alt text-neonBlue mr-1"></i>${s.city}
                    </div>
                </div>
                <div class="p-5 flex-1 flex flex-col">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="font-bold text-white text-lg leading-tight group-hover:text-neonBlue transition">${s.name}</h3>
                        <span class="text-[10px] bg-white/10 px-2 py-1 rounded text-gray-300 border border-white/10">${s.type}</span>
                    </div>
                    <p class="text-gray-400 text-xs mb-4 line-clamp-2">${s.desc}</p>
                    <button onclick="openDetail(${s.id})" class="mt-auto w-full py-2 bg-slate-800 border border-white/10 text-white text-sm rounded hover:bg-neonBlue hover:text-slate-900 transition font-bold">
                        Lihat Detail
                    </button>
                </div>
            </div>
        `);
    });
}

// Buka Modal Detail
window.openDetail = function(id) {
    const s = schoolsData.find(x => x.id === id);
    
    // Isi Data Modal
    $('#mName').text(s.name);
    $('#mDesc').text(s.desc);
    $('#mNpsn').text(s.npsn);
    $('#mAkred').text(s.accreditation);
    $('#mYear').text(s.year);
    $('#mAddress').text(s.address);
    $('#mImage').attr('src', s.image);
    $('#mVideo source').attr('src', s.video);
    $('#mVideo')[0].load();

    // Render Tags Jurusan
    const majors = $('#mMajors').empty();
    s.majors.forEach(m => {
        majors.append(`<span class="text-[10px] bg-neonBlue/10 text-neonBlue border border-neonBlue/30 px-2 py-1 rounded flex items-center gap-1"><i class="fa-solid fa-tag"></i> ${m}</span>`);
    });

    // Tampilkan Modal
    $('#detailModal').fadeIn().css('display', 'flex');
}

// --- MULTI CHARTS SYSTEM (Grafik Garis + Donat) ---
function initCharts() {
    // 1. CHART TREN (LINE - NAIK TURUN)
    const ctxTrend = document.getElementById('chartTrend').getContext('2d');
    
    // Reset jika sudah ada chart sebelumnya (untuk refresh)
    if (window.myTrendChart) window.myTrendChart.destroy();

    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    // Data Dummy Naik Turun
    const dataDaftar = [45, 30, 60, 40, 80, 50, 90, 29, 55, 40, 30, 70];
    const dataMutasi = [5, 8, 15, 10, 20, 12, 15, 10, 18, 12, 8, 15];

    window.myTrendChart = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Pendaftaran Siswa',
                    data: dataDaftar,
                    borderColor: '#00f3ff', // Warna Neon Blue
                    backgroundColor: 'rgba(0, 243, 255, 0.1)',
                    borderWidth: 2,
                    tension: 0.4, // Garis melengkung halus
                    fill: true,
                    pointBackgroundColor: '#00f3ff',
                    pointRadius: 3
                },
                {
                    label: 'Mutasi Siswa',
                    data: dataMutasi,
                    borderColor: '#bc13fe', // Warna Neon Purple
                    backgroundColor: 'rgba(188, 19, 254, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#bc13fe',
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: 'white' } },
                tooltip: { 
                    mode: 'index', 
                    intersect: false,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)' 
                }
            },
            scales: {
                y: { 
                    grid: { color: 'rgba(255,255,255,0.05)' }, 
                    ticks: { color: '#9ca3af' }, 
                    beginAtZero: true 
                },
                x: { 
                    grid: { display: false }, 
                    ticks: { color: '#9ca3af' } 
                }
            },
            interaction: { mode: 'nearest', axis: 'x', intersect: false }
        }
    });

    // 2. CHART DISTRIBUSI (DOUGHNUT - DONAT)
    const ctxDist = document.getElementById('chartDistribution').getContext('2d');
    if (window.myDistChart) window.myDistChart.destroy();

    window.myDistChart = new Chart(ctxDist, {
        type: 'doughnut',
        data: {
            labels: ['Pendaftaran Baru', 'Mutasi Siswa', 'Legalisir Ijazah', 'Surat Ket. Lulus', 'Beasiswa'],
            datasets: [{
                data: [583, 150, 320, 120, 77], // Data dummy komposisi
                backgroundColor: [
                    '#00f3ff', // Blue
                    '#bc13fe', // Purple
                    '#facc15', // Yellow
                    '#ef4444', // Red
                    '#22c55e'  // Green
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { 
                    position: 'right', 
                    labels: { color: 'white', padding: 15, boxWidth: 12 } 
                }
            },
            cutout: '65%' // Lubang tengah donat
        }
    });
}

// --- SYSTEM AUTHENTICATION (Session JS) ---
function closeLoginOverlay() { 
    $('#loginOverlay').addClass('-translate-y-full opacity-0'); 
    setTimeout(() => { 
        $('#loginOverlay').addClass('hidden'); 
        $('body').removeClass('overflow-hidden'); 
    }, 500); 
}

function openLoginModal() { 
    $('#loginOverlay').removeClass('hidden -translate-y-full opacity-0'); 
    $('body').addClass('overflow-hidden'); 
}

function setGuestMode() { 
    currentUser = {isLoggedIn:false, role:'guest', name:'Tamu'}; 
    updateUI(); 
}

function loginUser(role, name, id) { 
    currentUser = {isLoggedIn:true, role, name, idNumber:id}; 
    closeLoginOverlay(); 
    updateUI(); 
    alert(`Selamat Datang, ${name}!`); 
}

function doLogout() { 
    if(confirm('Apakah Anda yakin ingin keluar?')) location.reload(); 
}

function updateUI() {
    // Update Navbar Info
    $('#navUserName').text(currentUser.name);
    $('#navUserRole').text(currentUser.role === 'student' ? 'SISWA' : (currentUser.role === 'school' ? 'ADMIN SEKOLAH' : 'PENGUNJUNG'));
    
    if(currentUser.isLoggedIn) {
        // Tampilkan menu user login
        $('#navUserInfo, #menuLayanan, #menuPesan, #menuLogout').removeClass('hidden').addClass('flex');
        $('#btnLoginNav').addClass('hidden');
        
        // Auto-fill form jika siswa
        if(currentUser.role === 'student') { 
            $('#formNama').val(currentUser.name); 
            $('#formNik').val(currentUser.idNumber); 
        }
    } else {
        // Sembunyikan menu user login
        $('#navUserInfo, #menuLayanan, #menuPesan, #menuLogout').addClass('hidden');
        $('#btnLoginNav').removeClass('hidden');
    }
    
    // Populate ulang select sekolah (memastikan data fresh)
    $('#formSchoolSelect').empty();
    schoolsData.forEach(s => $('#formSchoolSelect').append(`<option value="${s.name}">${s.name}</option>`));
}

// --- NAVIGASI HALAMAN (SPA) ---
window.switchSection = function(id) {
    $('.page-section').addClass('hidden'); 
    $('#'+id).removeClass('hidden'); 
    window.scrollTo(0,0);
    
    // Hapus badge notifikasi jika membuka pesan
    if(id === 'pesan') $('#msgBadge').addClass('hidden');
}

// --- PROTEKSI FITUR ---
window.checkLoginBeforeAction = function() {
    if(!currentUser.isLoggedIn) { 
        if(confirm("Fitur ini membutuhkan Login. Masuk sekarang?")) openLoginModal(); 
    } else {
        switchSection('layanan');
    }
}

// Akses Cepat dari Modal Detail
window.quickApplyFromModal = function() {
    $('#detailModal').fadeOut();
    if(!currentUser.isLoggedIn) { 
        if(confirm("Login untuk melanjutkan pengajuan?")) openLoginModal(); 
    } else {
        // Set dropdown sekolah sesuai yang dibuka di modal
        $('#formSchoolSelect').val($('#mName').text()); 
        switchSection('layanan');
    }
}

// Render Inbox
function renderInbox() {
    const c = $('#inboxContainer').empty();
    if(inbox.length === 0) {
        c.html('<div class="text-center text-gray-500 py-10 border border-dashed border-gray-700 rounded-lg">Belum ada pesan masuk.</div>');
    } else {
        inbox.forEach(m => {
            c.append(`
                <div class="glass-card p-4 rounded border border-white/10 hover:bg-white/5 transition">
                    <div class="flex justify-between mb-1">
                        <strong class="text-neonBlue flex items-center gap-2">
                            <i class="fa-solid fa-envelope-open-text"></i> ${m.sender}
                        </strong>
                        <span class="text-xs text-gray-500">${m.time}</span>
                    </div>
                    <div class="font-bold text-white mb-1">${m.title}</div>
                    <div class="text-sm text-gray-300 whitespace-pre-line bg-slate-800/50 p-3 rounded">${m.msg}</div>
                </div>
            `);
        });
    }
}