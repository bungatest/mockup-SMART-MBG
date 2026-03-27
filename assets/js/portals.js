// ===================== PORTAL MANAGERS =====================

// Admin Portal Manager
const AdminPortal = {
    currentPage: 'dashboard',

    init() {
        this.setupNavigation();
        this.setupPageHandlers();
        this.setupFormHandlers();
    },

    setupNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const pageId = item.getAttribute('onclick')?.match(/'(\w+)'/)?.[1];
                if (pageId) this.showPage(pageId, item);
            });
        });
    },

    showPage(id, navItem) {
        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        if (navItem) navItem.classList.add('active');

        // Update active page
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        const page = document.getElementById(`admin-page-${id}`);
        if (page) page.classList.add('active');

        // Update header
        const titles = {
            dashboard: { title: 'Dashboard BGN', subtitle: 'Pembaruan: ' },
            vendor: { title: 'Data Vendor', subtitle: '312 vendor terdaftar' },
            laporan: { title: 'Buat Laporan', subtitle: 'Laporkan permasalahan terkait program MBG' },
            ai: { title: 'Analisis Gizi AI', subtitle: 'Analisis kandungan gizi menu MBG secara otomatis' }
        };

        if (titles[id]) {
            document.getElementById('admin-page-title').textContent = titles[id].title;
            if (id === 'dashboard') {
                document.getElementById('admin-page-sub').innerHTML = titles[id].subtitle + '<span id="live-time"></span>';
                updateClock();
            } else {
                document.getElementById('admin-page-sub').textContent = titles[id].subtitle;
            }
        }

        this.currentPage = id;
        window.scrollTo(0, 0);

        // Re-initialize page-specific features
        if (id === 'vendor') this.initVendorPage();
        if (id === 'laporan') this.initReportPage();
    },

    setupPageHandlers() {
        // Vendor table filtering
        document.querySelectorAll('.filter-pill').forEach(pill => {
            pill.addEventListener('click', function (e) {
                e.currentTarget.closest('.table-filters').querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                toast.info('Filter diterapkan', `Menampilkan: ${this.textContent}`);
            });
        });

        // Table actions (view, edit)
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const icon = btn.querySelector('svg');
                const isView = icon?.getAttribute('d')?.includes('M15 12a3 3');

                if (isView) {
                    toast.info('Detail Vendor', 'Membuka profil lengkap vendor');
                } else {
                    toast.info('Edit Vendor', 'Membuka form edit data');
                }
            });
        });
    },

    initVendorPage() {
        const exportBtn = document.querySelector('#admin-page-vendor .btn-ghost');
        if (exportBtn && !exportBtn.hasListener) {
            exportBtn.addEventListener('click', () => {
                exportToCSV(mockData.vendors, 'vendors-' + new Date().getTime() + '.csv');
            });
            exportBtn.hasListener = true;
        }
    },

    initReportPage() {
        const form = document.querySelector('#admin-page-laporan form') || document.querySelector('.chip-group').closest('form');
        if (form) {
            this.setupReportForm();
        }
    },

    setupFormHandlers() {
        // Star rating
        document.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', function () {
                const rating = Array.from(this.parentElement.children).indexOf(this) + 1;
                this.parentElement.querySelectorAll('.star').forEach((s, i) => {
                    s.classList.toggle('active', i < rating);
                });
            });
        });

        // Chips toggle
        document.querySelectorAll('.chip-group').forEach(group => {
            group.querySelectorAll('.chip').forEach(chip => {
                chip.addEventListener('click', function (e) {
                    e.preventDefault();
                    this.classList.toggle('neg-sel');
                    this.classList.toggle('pos-sel');
                });
            });
        });
    },

    setupReportForm() {
        const submitBtn = document.querySelector('#admin-page-laporan .btn-primary');
        if (submitBtn && !submitBtn.hasListener) {
            submitBtn.addEventListener('click', async (e) => {
                e.preventDefault();

                // Collect form data
                const formData = {
                    name: document.querySelector('input[placeholder="Masukkan nama lengkap"]')?.value,
                    phone: document.querySelector('input[placeholder="+62 8xx xxxx xxxx"]')?.value,
                    provincia: document.querySelector('.form-select')?.value,
                    school: document.querySelector('input[placeholder="Cari nama sekolah..."]')?.value,
                    description: document.querySelector('.form-textarea')?.value,
                };

                // Basic validation
                if (!formData.name || !formData.phone || !formData.school || !formData.description) {
                    toast.error('Validasi Gagal', 'Semua field harus diisi');
                    return;
                }

                // Show loading
                const originalText = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<div class="spinner"></div> Mengirim...';

                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1500));

                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;

                toast.success('Laporan Terkirim', 'Laporan Anda telah berhasil dikirim ke sistem');

                // Reset form
                document.querySelectorAll('.form-input, .form-textarea').forEach(input => {
                    input.value = '';
                });
            });
            submitBtn.hasListener = true;
        }
    }
};

// User Portal Manager
const UserPortal = {
    currentPage: 'beranda',

    init() {
        this.setupNavigation();
        this.setupFormHandlers();
    },

    setupNavigation() {
        document.querySelectorAll('.user-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const pageId = item.getAttribute('onclick')?.match(/'(\w+)'/)?.[1];
                if (pageId) this.showPage(pageId, item);
            });
        });
    },

    showPage(id, navItem) {
        // Update active nav item
        document.querySelectorAll('.user-nav-item').forEach(n => n.classList.remove('active'));
        if (navItem) navItem.classList.add('active');

        // Update active page
        document.querySelectorAll('.user-page').forEach(p => p.classList.remove('active'));
        const page = document.getElementById(`user-page-${id}`);
        if (page) page.classList.add('active');

        this.currentPage = id;
        window.scrollTo(0, 0);
    },

    setupFormHandlers() {
        const submitBtn = document.querySelector('#user-page-laporan .btn-primary');
        if (submitBtn && !submitBtn.hasListener) {
            submitBtn.addEventListener('click', async (e) => {
                e.preventDefault();

                const form = submitBtn.closest('form') || document.querySelector('#user-page-laporan');
                const formInputs = form.querySelectorAll('.form-input, .form-textarea');

                const formData = {};
                formInputs.forEach(input => {
                    formData[input.name || input.placeholder] = input.value;
                });

                if (!formData['name'] || !formData['desc']) {
                    toast.error('Validasi Gagal', 'Nama dan deskripsi harus diisi');
                    return;
                }

                // Show loading
                const originalText = submitBtn.innerHTML;
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<div class="spinner"></div> Mengirim...';

                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1500));

                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;

                toast.success('Laporan Terkirim', 'Terima kasih atas laporan Anda! Tim akan memverifikasinya segera.');

                // Reset form
                formInputs.forEach(input => input.value = '');
            });
            submitBtn.hasListener = true;
        }
    }
};

// BGN Portal Manager
const BgnPortal = {
    currentPage: 'overview',

    init() {
        this.setupNavigation();
        this.setupPageHandlers();
    },

    setupNavigation() {
        document.querySelectorAll('.bgn-tab').forEach((tab, index) => {
            tab.addEventListener('click', (e) => {
                const pageId = tab.getAttribute('onclick')?.match(/'(\w+)'/)?.[1];
                if (pageId) this.showPage(pageId, tab);
            });
        });

        document.querySelectorAll('.bgn-side-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const pages = ['overview', 'realtime', 'eskalasi', 'ai'];
                if (pages[index]) this.showPage(pages[index], btn);
            });
        });
    },

    showPage(id, element) {
        // Update active tab & button
        document.querySelectorAll('.bgn-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.bgn-side-btn').forEach(b => b.classList.remove('active'));

        if (element) {
            if (element.classList.contains('bgn-tab')) {
                element.classList.add('active');
            }
            element.classList.add('active');
        }

        const pageMap = {
            'overview': 0,
            'realtime': 1,
            'eskalasi': 2,
            'ai': 3
        };

        if (pageMap[id] !== undefined) {
            document.querySelectorAll('.bgn-tab')[pageMap[id]].classList.add('active');
            document.querySelectorAll('.bgn-side-btn')[pageMap[id]].classList.add('active');
        }

        // Update active page
        document.querySelectorAll('.bgn-page').forEach(p => p.classList.remove('active'));
        const page = document.getElementById(`bgn-page-${id}`);
        if (page) page.classList.add('active');

        this.currentPage = id;
        window.scrollTo(0, 0);

        // Page-specific initialization
        if (id === 'eskalasi') this.initEskalasi();
    },

    setupPageHandlers() {
        // Real-time updates simulation
        if (document.getElementById('bgn-page-realtime')) {
            setInterval(() => {
                const feeds = document.querySelectorAll('.bgn-alert-item');
                if (Math.random() > 0.7 && feeds.length > 0) {
                    const randomFeed = feeds[Math.floor(Math.random() * feeds.length)];
                    if (randomFeed) {
                        randomFeed.style.opacity = '0.7';
                        setTimeout(() => randomFeed.style.opacity = '1', 500);
                    }
                }
            }, 5000);
        }
    },

    initEskalasi() {
        const inspectBtns = document.querySelectorAll('#bgn-page-eskalasi .bgn-btn-primary');
        inspectBtns.forEach(btn => {
            if (!btn.hasListener) {
                btn.addEventListener('click', () => {
                    toast.warning('Inspeksi Darurat', 'Jadwal inspeksi lapangan sedang dipersiapkan...');
                });
                btn.hasListener = true;
            }
        });

        const lihatBtns = document.querySelectorAll('#bgn-page-eskalasi .bgn-btn-ghost');
        lihatBtns.forEach(btn => {
            if (!btn.hasListener) {
                btn.addEventListener('click', () => {
                    toast.info('Detail Vendor', 'Membuka profil dan riwayat vendor');
                });
                btn.hasListener = true;
            }
        });
    }
};

// ===================== GLOBAL PORTAL SWITCHER =====================
function switchPortal(id, btn) {
    // Hide all portals
    document.querySelectorAll('.portal').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.portal-btn').forEach(b => b.classList.remove('active'));

    // Show selected portal
    const portal = document.getElementById(`portal-${id}`);
    if (portal) {
        portal.classList.add('active');
        if (btn) btn.classList.add('active');
    }

    // Initialize portal
    if (id === 'admin') AdminPortal.init();
    if (id === 'user') UserPortal.init();
    if (id === 'bgn') BgnPortal.init();

    window.scrollTo(0, 0);
}

// ===================== PAGE DELEGATED FUNCTIONS =====================
// For compatibility with inline onclick handlers
function showAdminPage(id, el) {
    AdminPortal.showPage(id, el);
}

function showUserPage(id, el) {
    UserPortal.showPage(id, el);
}

function showBgnPage(id, el) {
    BgnPortal.showPage(id, el);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    AdminPortal.init();
    console.log('✓ SMART-MBG Platform initialized');
});
