// ===================== NOTIFICATION SYSTEM =====================
class NotificationManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        if (!document.getElementById('toast-container')) {
            const container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
            this.container = container;
        }
    }

    show(type, title, description, duration = 3000) {
        const toastId = `toast-${Date.now()}`;
        const icons = {
            success: '✓',
            error: '✕',
            warning: '!',
            info: 'ℹ'
        };

        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
      <div class="toast-icon">${icons[type]}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${description ? `<div class="toast-desc">${description}</div>` : ''}
      </div>
    `;

        this.container.appendChild(toast);

        if (duration > 0) {
            setTimeout(() => {
                toast.style.animation = 'slideInRight 0.3s ease reverse';
                setTimeout(() => toast.remove(), 300);
            }, duration);
        }

        return toastId;
    }

    success(title, desc) { this.show('success', title, desc); }
    error(title, desc) { this.show('error', title, desc); }
    warning(title, desc) { this.show('warning', title, desc); }
    info(title, desc) { this.show('info', title, desc); }
}

const toast = new NotificationManager();

// ===================== MODAL SYSTEM =====================
class Modal {
    constructor(id, title) {
        this.id = id;
        this.title = title;
        this.element = null;
        this.init();
    }

    init() {
        if (!document.getElementById(`modal-${this.id}`)) {
            const modal = document.createElement('div');
            modal.id = `modal-${this.id}`;
            modal.className = 'modal-overlay';
            modal.innerHTML = `
        <div class="modal">
          <div class="modal-header">
            <h2 class="modal-title">${this.title}</h2>
            <button class="modal-close" onclick="closeModal('${this.id}')">&times;</button>
          </div>
          <div class="modal-body" id="modal-body-${this.id}"></div>
          <div class="modal-footer" id="modal-footer-${this.id}"></div>
        </div>
      `;
            document.body.appendChild(modal);
            this.element = document.getElementById(`modal-${this.id}`);
        }
    }

    setContent(content) {
        const body = document.getElementById(`modal-body-${this.id}`);
        if (body) body.innerHTML = content;
    }

    setFooter(content) {
        const footer = document.getElementById(`modal-footer-${this.id}`);
        if (footer) footer.innerHTML = content;
    }

    open() {
        if (this.element) {
            this.element.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    close() {
        if (this.element) {
            this.element.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    remove() {
        if (this.element) {
            this.element.remove();
        }
    }
}

function closeModal(id) {
    const modal = document.getElementById(`modal-${id}`);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ===================== FORM VALIDATION =====================
class FormValidator {
    static rules = {
        required: (value) => value ? true : 'Wajib diisi',
        email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? true : 'Format email tidak valid',
        phone: (value) => /^(\+62|0)[0-9]{9,12}$/.test(value.replace(/\D/g, '')) ? true : 'Nomor telepon tidak valid',
        min: (min) => (value) => value.length >= min ? true : `Minimal ${min} karakter`,
        max: (max) => (value) => value.length <= max ? true : `Maksimal ${max} karakter`,
        number: (value) => !isNaN(value) ? true : 'Hanya angka',
    };

    static validate(form) {
        const errors = {};
        const inputs = form.querySelectorAll('[data-validate]');

        inputs.forEach(input => {
            const rules = input.dataset.validate.split('|');
            const value = input.value.trim();

            rules.forEach(rule => {
                let validator = this.rules[rule];
                if (!validator) return;

                const result = typeof validator === 'function' ? validator(value) : validator(value);

                if (result !== true) {
                    if (!errors[input.name]) errors[input.name] = [];
                    errors[input.name].push(result);
                }
            });

            // Visual feedback
            if (errors[input.name]) {
                input.classList.add('is-error');
            } else {
                input.classList.remove('is-error');
            }
        });

        return Object.keys(errors).length === 0 ? null : errors;
    }

    static showErrors(form, errors) {
        if (!errors) return;

        Object.entries(errors).forEach(([name, messages]) => {
            const input = form.querySelector(`[name="${name}"]`);
            if (input && input.parentElement) {
                let errorDiv = input.nextElementSibling;
                if (!errorDiv || !errorDiv.classList.contains('form-error')) {
                    errorDiv = document.createElement('div');
                    errorDiv.className = 'form-error';
                    input.parentElement.appendChild(errorDiv);
                }
                errorDiv.textContent = messages[0];
            }
        });
    }

    static clearErrors(form) {
        const inputs = form.querySelectorAll('[data-validate]');
        inputs.forEach(input => {
            input.classList.remove('is-error');
            const errorDiv = input.nextElementSibling;
            if (errorDiv && errorDiv.classList.contains('form-error')) {
                errorDiv.remove();
            }
        });
    }
}

// ===================== TABLE UTILITIES =====================
class TableManager {
    constructor(tableId) {
        this.table = document.getElementById(tableId);
        this.data = [];
        this.filteredData = [];
        this.currentPage = 1;
        this.pageSize = 10;
    }

    setData(data) {
        this.data = data;
        this.filteredData = [...data];
        this.currentPage = 1;
    }

    filter(predicate) {
        this.filteredData = this.data.filter(predicate);
        this.currentPage = 1;
    }

    search(query, fields) {
        const q = query.toLowerCase();
        this.filteredData = this.data.filter(row => {
            return fields.some(field => {
                const value = row[field]?.toString().toLowerCase() || '';
                return value.includes(q);
            });
        });
        this.currentPage = 1;
    }

    sort(field, direction = 'asc') {
        this.filteredData.sort((a, b) => {
            if (typeof a[field] === 'number') {
                return direction === 'asc' ? a[field] - b[field] : b[field] - a[field];
            }
            const aVal = a[field]?.toString().toLowerCase() || '';
            const bVal = b[field]?.toString().toLowerCase() || '';
            return direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        });
    }

    getPaginatedData() {
        const start = (this.currentPage - 1) * this.pageSize;
        const end = start + this.pageSize;
        return this.filteredData.slice(start, end);
    }

    getPageCount() {
        return Math.ceil(this.filteredData.length / this.pageSize);
    }

    nextPage() {
        if (this.currentPage < this.getPageCount()) {
            this.currentPage++;
            return true;
        }
        return false;
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            return true;
        }
        return false;
    }

    goToPage(page) {
        if (page >= 1 && page <= this.getPageCount()) {
            this.currentPage = page;
            return true;
        }
        return false;
    }
}

// ===================== TIME UTILITIES =====================
function formatDate(date, locale = 'id-ID') {
    return new Date(date).toLocaleDateString(locale, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateTime(date, locale = 'id-ID') {
    const d = new Date(date);
    return d.toLocaleDateString(locale, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getRelativeTime(date) {
    const now = new Date();
    const past = new Date(date);
    const diff = Math.floor((now - past) / 1000);

    if (diff < 60) return 'Baru saja';
    if (diff < 3600) return `${Math.floor(diff / 60)} menit yang lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam yang lalu`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} hari yang lalu`;
    return formatDate(past);
}

// ===================== API MOCK DATA =====================
const mockData = {
    vendors: [
        { id: 1, name: 'PT Berkah Nusantara', region: 'Jawa Barat', status: 'danger', riskScore: 87, satisfaction: 2.2, reports: 94, activeSchools: 48 },
        { id: 2, name: 'CV Maju Sejahtera', region: 'Jawa Tengah', status: 'warn', riskScore: 54, satisfaction: 3.3, reports: 37, activeSchools: 31 },
        { id: 3, name: 'UD Gizi Prima Bali', region: 'Bali', status: 'safe', riskScore: 12, satisfaction: 4.4, reports: 4, activeSchools: 22 },
    ],
    reports: [
        { id: '0892', name: 'Siti Rahayu', school: 'SDN 3 Denpasar', region: 'Bali', desc: 'Makanan tiba sudah basi dan berbau', rating: 3, type: ['Kualitas Makanan', 'Keterlambatan'], date: new Date(Date.now() - 3600000), status: 'processing' },
        { id: '0841', name: 'Budi Jaya', school: 'SMPN 5 Semarang', region: 'Jawa Tengah', desc: 'Porsi tidak sesuai standar gizi', rating: 3, type: ['Porsi'], date: new Date(Date.now() - 7200000), status: 'completed' },
        { id: '0795', name: 'Dewi Pratiwi', school: 'SDN 1 Ubud', region: 'Bali', desc: 'Makanan sangat enak dan bergizi', rating: 5, type: ['Pujian'], date: new Date(Date.now() - 86400000), status: 'completed' },
    ],
    notifications: [
        { id: 1, type: 'warning', title: 'Laporan RPT-0892 sedang diinvestigasi', desc: 'Tim BGN telah menghubungi vendor', date: new Date(Date.now() - 7200000), read: false },
        { id: 2, type: 'info', title: 'Analisis Gizi Menu Hari Ini Siap', desc: 'AI telah menganalisis menu hari ini', date: new Date(Date.now() - 21600000), read: false },
        { id: 3, type: 'success', title: 'Laporan RPT-0841 telah diselesaikan', desc: 'Laporan telah diarsipkan', date: new Date(Date.now() - 86400000), read: false },
    ]
};

// ===================== LOCAL STORAGE UTILITIES =====================
const Storage = {
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    get(key, fallback = null) {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    },
    remove(key) {
        localStorage.removeItem(key);
    },
    clear() {
        localStorage.clear();
    }
};

// ===================== CLOCK UPDATE =====================
function updateClock() {
    const elements = document.querySelectorAll('#live-time');
    const now = new Date();
    const formatted = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    elements.forEach(el => el.textContent = formatted);
}

updateClock();
setInterval(updateClock, 1000);

// ===================== EXPORT UTILITIES =====================
function exportToCSV(data, filename = 'export.csv') {
    const headers = Object.keys(data[0] || {});
    const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => JSON.stringify(row[h])).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.click();
    toast.success('Export Berhasil', `File ${filename} telah diunduh`);
}

function exportToJSON(data, filename = 'export.json') {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.click();
    toast.success('Export Berhasil', `File ${filename} telah diunduh`);
}

// ===================== DEBUG HELPER =====================
const DEBUG = {
    log(label, data) {
        console.log(`[${label}]`, data);
    },
    table(data) {
        console.table(data);
    },
    time(label) {
        console.time(label);
    },
    timeEnd(label) {
        console.timeEnd(label);
    }
};
