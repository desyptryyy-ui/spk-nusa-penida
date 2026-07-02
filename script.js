// ================================================================
// SPK WISATA NUSA PENIDA - SAW + Content-Based Filtering (CBF)
// ================================================================

// ==================== STATE ====================
let alternatives = [];
let weights = { c1: 30, c2: 25, c3: 20, c4: 15, c5: 10 };
let types = { c1: 'benefit', c2: 'benefit', c3: 'benefit', c4: 'benefit', c5: 'cost' };
let results = null;
let myChart = null;

// ==================== DATA DEFAULT ====================
const defaultAlternatives = [
    { id: 'A1', name: 'Crystal Bay', c1: 9, c2: 7, c3: 8, c4: 8, c5: 10000 },
    { id: 'A2', name: 'Kelingking Beach', c1: 10, c2: 6, c3: 7, c4: 7, c5: 10000 },
    { id: 'A3', name: "Angel's Billabong", c1: 8, c2: 8, c3: 6, c4: 8, c5: 0 },
    { id: 'A4', name: 'Broken Beach', c1: 8, c2: 7, c3: 8, c4: 7, c5: 0 },
    { id: 'A5', name: 'Atuh Beach', c1: 7, c2: 6, c3: 5, c4: 8, c5: 10000 }
];

const defaultWeights = { c1: 30, c2: 25, c3: 20, c4: 15, c5: 10 };
const defaultTypes = { c1: 'benefit', c2: 'benefit', c3: 'benefit', c4: 'benefit', c5: 'cost' };

const labelMap = {
    c1: 'Keindahan Alam',
    c2: 'Fasilitas Wisata',
    c3: 'Aksesibilitas',
    c4: 'Keamanan',
    c5: 'Biaya Masuk'
};
const descMap = {
    c1: 'Semakin tinggi, semakin indah',
    c2: 'Semakin tinggi, semakin lengkap',
    c3: 'Semakin tinggi, semakin mudah',
    c4: 'Semakin tinggi, semakin aman',
    c5: 'Semakin rendah, semakin murah'
};
const iconMap = {
    c1: 'fa-mountain',
    c2: 'fa-utensils',
    c3: 'fa-road',
    c4: 'fa-shield-alt',
    c5: 'fa-wallet'
};

const images = {
    'A1': 'https://awsimages.detik.net.id/community/media/visual/2022/10/28/crystal-bay-nusa-penida-2.jpeg?w=1024',
    'A2': 'https://cdn.prod.website-files.com/66fab24d6dde4d79b3b50865/679b498a2ba4e00fb4ecac62_Kelingking%20Beach%20Itinerary.webp',
    'A3': 'https://www.baliagatour.co.id/wp-content/uploads/2025/06/Keunikan-Pantai-Angel-Billabong-Nusa-Penida.jpg',
    'A4': 'https://themanduls.com/wp-content/uploads/2024/11/Broken-Beach-Nusa-Penida-2-scaled.jpg',
    'A5': 'http://caprinusa.com/admin/uploads/page/atuh-beach-nusa-penida-03947.jpg'
};

const locations = {
    'A1': 'Desa Sakti',
    'A2': 'Desa Bunga Mekar',
    'A3': 'Desa Bunga Mekar',
    'A4': 'Desa Bunga Mekar',
    'A5': 'Desa Pejukutan'
};

// ==================== CBF DATA ====================
const featureKeys = ["pantai", "tebing", "kolam", "snorkeling", "pemandangan"];
const features = {
    "A1": { pantai: 1, tebing: 0, kolam: 0, snorkeling: 1, pemandangan: 1 },
    "A2": { pantai: 1, tebing: 1, kolam: 0, snorkeling: 0, pemandangan: 1 },
    "A3": { pantai: 0, tebing: 1, kolam: 1, snorkeling: 0, pemandangan: 1 },
    "A4": { pantai: 0, tebing: 1, kolam: 1, snorkeling: 0, pemandangan: 1 },
    "A5": { pantai: 1, tebing: 0, kolam: 0, snorkeling: 0, pemandangan: 1 }
};
const featureEmojis = { pantai: '🏖️', tebing: '🧗', kolam: '🏊', snorkeling: '🤿', pemandangan: '🌅' };
const featureLabels = { pantai: 'Pantai', tebing: 'Tebing', kolam: 'Kolam Alami', snorkeling: 'Snorkeling', pemandangan: 'Pemandangan' };

// ==================== DOM ====================
const cardGrid = document.getElementById('cardGrid');
const weightContainer = document.getElementById('weightContainer');
const weightBar = document.getElementById('weightBar');
const totalWeightLabel = document.getElementById('totalWeightLabel');
const weightStatus = document.getElementById('weightStatus');
const btnHitung = document.getElementById('btnHitung');
const btnTambah = document.getElementById('btnTambah');
const btnResetDefault = document.getElementById('btnResetDefault');
const btnResetAll = document.getElementById('btnResetAll');
const btnExport = document.getElementById('btnExport');
const btnPrint = document.getElementById('btnPrint');
const btnAccordion = document.getElementById('btnAccordion');
const accordionBody = document.getElementById('accordionBody');
const accordionIcon = document.getElementById('accordionIcon');
const sectionHasil = document.getElementById('sectionHasil');
const loadingOverlay = document.getElementById('loadingOverlay');
const toastContainer = document.getElementById('toastContainer');
const statTotal = document.getElementById('statTotal');
const cbfResults = document.getElementById('cbfResults');

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editIndex = document.getElementById('editIndex');
const editName = document.getElementById('editName');
const editC1 = document.getElementById('editC1');
const editC2 = document.getElementById('editC2');
const editC3 = document.getElementById('editC3');
const editC4 = document.getElementById('editC4');
const editC5 = document.getElementById('editC5');
const btnEditClose = document.getElementById('btnEditClose');
const btnEditCancel = document.getElementById('btnEditCancel');

// ==================== THEME ====================
function initTheme() {
    document.documentElement.classList.add('dark');
}

// ==================== TOAST ====================
function toast(msg, type = 'info', dur = 3500) {
    const colors = { success: 'bg-emerald-600', error: 'bg-rose-600', warning: 'bg-amber-600', info: 'bg-blue-600' };
    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast-item ${colors[type]} text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 pointer-events-auto min-w-[240px] toast-in`;
    el.innerHTML = `<i class="fas ${icons[type]}"></i><span class="text-sm font-medium">${msg}</span>`;
    toastContainer.appendChild(el);
    setTimeout(() => {
        el.className = el.className.replace('toast-in', 'toast-out');
        setTimeout(() => { if (el.parentNode) el.remove(); }, 400);
    }, dur);
}

// ==================== RENDER KARTU ====================
function renderCards() {
    cardGrid.innerHTML = '';
    alternatives.forEach((a, i) => {
        const img = images[a.id] || 'assets/img/nusapenida.jpg';
        const loc = locations[a.id] || 'Nusa Penida';
        const card = document.createElement('div');
        card.className = 'dest-card group';
        card.innerHTML = `
            <div class="thumb" style="background-image:url('${img}')">
                <span class="badge">${a.id}</span>
                <div class="overlay">
                    <h4>${a.name}</h4>
                    <span><i class="fas fa-map-pin mr-1"></i>${loc}</span>
                </div>
            </div>
            <div class="body">
                <div class="stats">
                    <div class="stat-item"><span class="num">${a.c1}</span><span class="label">keindahan</span></div>
                    <div class="stat-item"><span class="num">${a.c2}</span><span class="label">fasilitas</span></div>
                    <div class="stat-item"><span class="num">${a.c3}</span><span class="label">aksesibilitas</span></div>
                    <div class="stat-item"><span class="num">${a.c4}</span><span class="label">keamanan</span></div>
                </div>
                <div class="flex items-center justify-between">
                    <span class="price ${a.c5 === 0 ? 'free' : ''}">${a.c5 === 0 ? '🎉 Gratis' : 'Rp ' + a.c5.toLocaleString()}</span>
                    <button class="btn-edit text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 px-3 py-1 rounded-xl text-sm font-medium transition-all" data-index="${i}">
                        <i class="fas fa-pen mr-1"></i> Edit
                    </button>
                </div>
            </div>
        `;
        cardGrid.appendChild(card);
    });
    statTotal.textContent = alternatives.length;
    document.querySelectorAll('.btn-edit').forEach(b => {
        b.addEventListener('click', function() {
            const idx = parseInt(this.dataset.index);
            editAlternative(idx);
        });
    });
}

// ==================== EDIT ====================
function editAlternative(idx) {
    openEditModal(idx);
}

function openEditModal(idx) {
    const a = alternatives[idx];
    editIndex.value = idx;
    editName.value = a.name;
    editC1.value = a.c1;
    editC2.value = a.c2;
    editC3.value = a.c3;
    editC4.value = a.c4;
    editC5.value = a.c5;

    editModal.classList.remove('hidden');
    // Force a reflow for transition
    void editModal.offsetWidth;
    editModal.classList.remove('opacity-0');
    editModal.querySelector('.transform').classList.remove('scale-95');
    editModal.querySelector('.transform').classList.add('scale-100');
}

function closeEditModal() {
    editModal.classList.add('opacity-0');
    editModal.querySelector('.transform').classList.remove('scale-100');
    editModal.querySelector('.transform').classList.add('scale-95');
    setTimeout(() => {
        editModal.classList.add('hidden');
    }, 300);
}

function genCode(idx) { return 'A' + (idx + 1); }

// ==================== RESET ====================
function resetAll() {
    alternatives = JSON.parse(JSON.stringify(defaultAlternatives));
    weights = JSON.parse(JSON.stringify(defaultWeights));
    types = JSON.parse(JSON.stringify(defaultTypes));
    results = null;
    if (myChart) { myChart.destroy(); myChart = null; }
    sectionHasil.classList.add('hidden', 'opacity-0', 'translate-y-6');
    cbfResults.innerHTML = `
        <div class="text-center text-slate-400 dark:text-slate-500 py-8 col-span-3">
            <i class="fas fa-hand-pointer text-3xl mb-2 block"></i>
            Pilih preferensi di atas untuk melihat rekomendasi
        </div>
    `;
    document.querySelectorAll('.cbf-btn').forEach(b => b.classList.remove('active'));
    renderCards();
    renderWeights();
    validateWeights();
    toast('Data direset ke default 🔄', 'info');
}

// ==================== RENDER BOBOT ====================
function renderWeights() {
    weightContainer.innerHTML = '';
    const keys = ['c1', 'c2', 'c3', 'c4', 'c5'];
    keys.forEach(k => {
        const div = document.createElement('div');
        div.className = 'bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl';
        div.innerHTML = `
            <div class="flex items-start justify-between mb-2">
                <div>
                    <label class="font-semibold text-sm text-slate-700 dark:text-slate-300">
                        <i class="fas ${iconMap[k]} mr-1 text-blue-500"></i> ${labelMap[k]}
                    </label>
                    <p class="text-xs text-slate-400 dark:text-slate-500">${descMap[k]}</p>
                </div>
                <select class="type-select text-xs font-semibold px-2 py-1 rounded-lg border-2 outline-none transition-all 
                               ${types[k] === 'benefit' ? 'border-emerald-400 text-emerald-600 dark:text-emerald-400' : 'border-rose-400 text-rose-600 dark:text-rose-400'}"
                        data-key="${k}">
                    <option value="benefit" ${types[k] === 'benefit' ? 'selected' : ''}>Benefit</option>
                    <option value="cost" ${types[k] === 'cost' ? 'selected' : ''}>Cost</option>
                </select>
            </div>
            <div class="flex items-center gap-3">
                <input type="range" class="weight-slider flex-1" min="0" max="100" value="${weights[k]}" data-key="${k}">
                <span class="weight-label font-mono text-sm font-bold text-blue-600 dark:text-blue-400 min-w-[40px] text-right">${weights[k]}%</span>
            </div>
        `;
        weightContainer.appendChild(div);
    });

    document.querySelectorAll('.weight-slider').forEach(s => {
        s.addEventListener('input', function() {
            const k = this.dataset.key;
            const v = parseInt(this.value);
            weights[k] = v;
            this.parentElement.querySelector('.weight-label').textContent = v + '%';
            validateWeights();
            if (results) { results = null; sectionHasil.classList.add('hidden', 'opacity-0', 'translate-y-6'); if (myChart) { myChart.destroy(); myChart = null; } }
        });
    });

    document.querySelectorAll('.type-select').forEach(s => {
        s.addEventListener('change', function() {
            const k = this.dataset.key;
            const v = this.value;
            types[k] = v;
            this.className = `type-select text-xs font-semibold px-2 py-1 rounded-lg border-2 outline-none transition-all ${v === 'benefit' ? 'border-emerald-400 text-emerald-600 dark:text-emerald-400' : 'border-rose-400 text-rose-600 dark:text-rose-400'}`;
            if (results) { results = null; sectionHasil.classList.add('hidden', 'opacity-0', 'translate-y-6'); if (myChart) { myChart.destroy(); myChart = null; } }
            toast(`${labelMap[k]} → ${v}`, 'info');
        });
    });
}

// ==================== VALIDASI BOBOT ====================
function validateWeights() {
    let total = 0;
    for (let k in weights) total += weights[k];
    totalWeightLabel.textContent = total + '%';
    weightBar.style.width = Math.min(total, 100) + '%';

    if (total === 100) {
        weightBar.style.backgroundColor = '#22c55e';
        weightStatus.innerHTML = `<i class="fas fa-check-circle mr-1"></i> Pas 100%! Siap hitung`;
        weightStatus.className = 'text-sm text-emerald-600 dark:text-emerald-400 font-medium';
        btnHitung.disabled = false;
        btnHitung.className = 'bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-2xl text-sm font-semibold transition-all shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30';
    } else if (total > 100) {
        weightBar.style.backgroundColor = '#ef4444';
        weightStatus.innerHTML = `<i class="fas fa-exclamation-circle mr-1"></i> Kelebihan ${total - 100}%`;
        weightStatus.className = 'text-sm text-rose-600 dark:text-rose-400 font-medium';
        btnHitung.disabled = true;
        btnHitung.className = 'bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-2xl text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200 dark:shadow-blue-900/30';
    } else {
        const sisa = 100 - total;
        weightBar.style.backgroundColor = sisa <= 10 ? '#eab308' : '#f97316';
        weightStatus.innerHTML = `<i class="fas fa-exclamation-circle mr-1"></i> Sisa ${sisa}% lagi`;
        weightStatus.className = 'text-sm text-amber-600 dark:text-amber-400 font-medium';
        btnHitung.disabled = true;
        btnHitung.className = 'bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-2xl text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200 dark:shadow-blue-900/30';
    }
}

// ==================== SAW ENGINE ====================
function hitungSAW() {
    let empty = false, emptyIdx = -1;
    alternatives.forEach((a, i) => {
        if (!a.name || a.name.trim() === '') { empty = true; emptyIdx = i; }
    });
    if (empty) { toast(`Nama baris ke-${emptyIdx+1} kosong!`, 'error'); return; }

    let total = 0;
    for (let k in weights) total += weights[k];
    if (total !== 100) { toast(`Bobot ${total}%, harus 100%!`, 'error'); return; }

    loadingOverlay.classList.remove('hidden');
    setTimeout(() => {
        loadingOverlay.classList.add('hidden');
        processSAW();
        toast('Perhitungan selesai! 🎉', 'success');
    }, 500);
}

function processSAW() {
    const keys = ['c1', 'c2', 'c3', 'c4', 'c5'];
    const minVals = {}, maxVals = {};
    keys.forEach(k => { minVals[k] = Infinity; maxVals[k] = -Infinity; });

    alternatives.forEach(a => {
        keys.forEach(k => {
            const v = a[k];
            if (v < minVals[k]) minVals[k] = v;
            if (v > maxVals[k]) maxVals[k] = v;
        });
    });

    const normalized = [];
    const preferences = [];

    alternatives.forEach(a => {
        const norm = { id: a.id, name: a.name };
        const pref = { id: a.id, name: a.name };
        let totalPref = 0;

        keys.forEach(k => {
            const v = a[k];
            const type = types[k];
            const weight = weights[k] / 100;

            let nv;
            if (type === 'benefit') {
                nv = maxVals[k] === 0 ? 0 : v / maxVals[k];
            } else {
                nv = (minVals[k] + 1) / (v + 1);
            }

            norm[k] = parseFloat(nv.toFixed(4));
            const cp = weight * nv;
            pref[k] = parseFloat(cp.toFixed(4));
            totalPref += cp;
        });

        norm.total = parseFloat(totalPref.toFixed(4));
        pref.total = parseFloat(totalPref.toFixed(4));
        normalized.push(norm);
        preferences.push(pref);
    });

    const ranked = [...preferences].sort((a, b) => b.total - a.total);
    results = { matrix: alternatives, normalized, preferences, ranked, minVals, maxVals };

    renderMatrix();
    renderNormalisasi();
    renderRanking();
    renderChart();
    renderConclusion();
    renderDetail();

    sectionHasil.classList.remove('hidden');
    setTimeout(() => {
        sectionHasil.classList.remove('opacity-0', 'translate-y-6');
        sectionHasil.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// ==================== RENDER FUNCTIONS ====================
function renderMatrix() {
    const tbody = document.getElementById('matrixBody');
    tbody.innerHTML = '';
    results.matrix.forEach(a => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-slate-100 dark:border-slate-700';
        tr.innerHTML = `
            <td class="py-2 px-4 font-mono text-xs font-semibold text-slate-500">${a.id}</td>
            <td class="py-2 px-4 text-slate-800 dark:text-slate-200">${a.name}</td>
            <td class="py-2 px-4 text-center">${a.c1}</td>
            <td class="py-2 px-4 text-center">${a.c2}</td>
            <td class="py-2 px-4 text-center">${a.c3}</td>
            <td class="py-2 px-4 text-center">${a.c4}</td>
            <td class="py-2 px-4 text-center">Rp ${a.c5.toLocaleString()}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderNormalisasi() {
    const tbody = document.getElementById('normalisasiBody');
    tbody.innerHTML = '';
    const keys = ['c1', 'c2', 'c3', 'c4', 'c5'];
    const colMin = {}, colMax = {};
    keys.forEach(k => { colMin[k] = Infinity; colMax[k] = -Infinity; });
    results.normalized.forEach(r => {
        keys.forEach(k => {
            if (r[k] < colMin[k]) colMin[k] = r[k];
            if (r[k] > colMax[k]) colMax[k] = r[k];
        });
    });

    results.normalized.forEach(r => {
        const tr = document.createElement('tr');
        tr.className = 'border-b border-slate-100 dark:border-slate-700';
        let html = `<td class="py-2 px-4 font-mono text-xs font-semibold text-slate-500">${r.id}</td><td class="py-2 px-4 text-slate-800 dark:text-slate-200">${r.name}</td>`;
        keys.forEach(k => {
            const v = r[k];
            let cls = 'py-2 px-4 text-center font-medium';
            if (v === colMax[k]) cls += ' bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 font-bold';
            else if (v === colMin[k] && colMin[k] !== colMax[k]) cls += ' bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 font-semibold';
            else cls += ' text-slate-700 dark:text-slate-300';
            html += `<td class="${cls}">${v.toFixed(4)}</td>`;
        });
        tr.innerHTML = html;
        tbody.appendChild(tr);
    });
}

function renderRanking() {
    const container = document.getElementById('rankingContainer');
    container.innerHTML = '';
    const rankClasses = ['rank-1', 'rank-2', 'rank-3'];
    const emojis = ['🥇', '🥈', '🥉'];
    results.ranked.forEach((r, i) => {
        const rank = i + 1;
        const cls = rank <= 3 ? rankClasses[i] : 'rank-other';
        const emoji = rank <= 3 ? emojis[i] : '🏅';
        const div = document.createElement('div');
        div.className = 'rank-card';
        div.innerHTML = `
            <div class="rank-num ${cls}">${rank}</div>
            <div class="info">
                <h5>${emoji} ${r.name}</h5>
                <p>${r.id}</p>
            </div>
            <div class="score">${r.total.toFixed(4)}</div>
        `;
        container.appendChild(div);
    });
}

function renderChart() {
    const ctx = document.getElementById('chartCanvas').getContext('2d');
    if (myChart) { myChart.destroy(); myChart = null; }
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';
    const sorted = [...results.ranked];
    const labels = sorted.map(r => r.name);
    const values = sorted.map(r => r.total);
    const colors = ['rgba(37,99,235,0.85)', 'rgba(139,92,246,0.85)', 'rgba(236,72,153,0.85)',
        'rgba(245,158,11,0.85)', 'rgba(16,185,129,0.85)'];
    const borders = ['rgb(37,99,235)', 'rgb(139,92,246)', 'rgb(236,72,153)', 'rgb(245,158,11)', 'rgb(16,185,129)'];
    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Nilai Preferensi',
                data: values,
                backgroundColor: colors.slice(0, values.length),
                borderColor: borders.slice(0, values.length),
                borderWidth: 1.5,
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: isDark ? '#1e293b' : '#fff',
                    titleColor: isDark ? '#f1f5f9' : '#1e293b',
                    bodyColor: isDark ? '#cbd5e1' : '#475569',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderWidth: 1,
                    padding: 10,
                    callbacks: { label: ctx => 'Nilai: ' + ctx.parsed.x.toFixed(4) }
                }
            },
            scales: {
                x: { min: 0, max: 1.05, grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } },
                y: { grid: { display: false }, ticks: { color: textColor, font: { size: 12, weight: '600' } } }
            }
        }
    });
}

function renderConclusion() {
    const container = document.getElementById('conclusionContainer');
    const best = results.ranked[0];
    const orig = results.matrix.find(a => a.id === best.id);
    const advantages = [];
    if (orig.c5 === 0) advantages.push('Gratis masuk 🎉');
    if (orig.c1 >= 9) advantages.push('Keindahan luar biasa 🌅');
    if (orig.c3 >= 8) advantages.push('Akses sangat baik 🚗');
    if (orig.c4 >= 8) advantages.push('Keamanan terjamin 🛡️');
    const img = images[best.id] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&h=150&fit=crop';
    container.innerHTML = `
        <div class="flex flex-col sm:flex-row items-center gap-5">
            <div class="w-full sm:w-40 h-28 rounded-2xl bg-cover bg-center flex-shrink-0" style="background-image:url('${img}')"></div>
            <div>
                <div class="flex items-center gap-2">
                    <span class="text-3xl">🏆</span>
                    <h4 class="text-xl font-extrabold text-slate-800 dark:text-white">${best.name}</h4>
                </div>
                <p class="text-sm text-slate-600 dark:text-slate-300">
                    Nilai: <span class="font-bold text-blue-600 dark:text-blue-400 text-lg">${best.total.toFixed(4)}</span>
                </p>
                <div class="flex flex-wrap gap-1.5 mt-1">
                    ${advantages.map(a => `<span class="bg-white dark:bg-slate-700 px-3 py-0.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">${a}</span>`).join('')}
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    ${advantages.length > 0 ? 'Unggul karena ' + advantages.join(' dan ') : 'Keseimbangan kriteria baik'}
                </p>
            </div>
        </div>
    `;
}

function renderDetail() {
    const container = document.getElementById('detailContainer');
    container.innerHTML = '';
    const keys = ['c1', 'c2', 'c3', 'c4', 'c5'];
    results.preferences.forEach(r => {
        const div = document.createElement('div');
        div.className = 'mb-3 p-4 bg-slate-50 dark:bg-slate-700/40 rounded-2xl';
        let steps = '', formula = '';
        keys.forEach((k, i) => {
            const w = weights[k] / 100;
            const n = results.normalized.find(x => x.id === r.id)[k];
            const p = r[k];
            steps += `(${w.toFixed(2)} × ${n.toFixed(4)}) = ${p.toFixed(4)} ${i < keys.length-1 ? '+' : ''} `;
            formula += p.toFixed(4) + (i < keys.length - 1 ? ' + ' : '');
        });
        div.innerHTML = `
            <div class="flex justify-between items-center mb-1">
                <span class="font-bold text-slate-800 dark:text-white">${r.id} - ${r.name}</span>
                <span class="text-sm font-mono bg-blue-100 dark:bg-blue-900/50 px-3 py-0.5 rounded-full text-blue-700 dark:text-blue-300">Vᵢ = ${r.total.toFixed(4)}</span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 font-mono">${steps}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300 font-mono mt-0.5">= ${formula} = <span class="font-bold text-blue-600 dark:text-blue-400">${r.total.toFixed(4)}</span></p>
        `;
        container.appendChild(div);
    });
}

// ==================== CBF ====================
function contentBasedFiltering(preferences) {
    const vectors = {};
    Object.keys(features).forEach(id => {
        vectors[id] = featureKeys.map(k => features[id][k]);
    });
    const prefVec = featureKeys.map(k => preferences[k] || 0);
    const prefNorm = Math.sqrt(prefVec.reduce((sum, v) => sum + v * v, 0));
    const similarities = {};
    Object.keys(vectors).forEach(id => {
        const vec = vectors[id];
        const dot = prefVec.reduce((sum, v, i) => sum + v * vec[i], 0);
        const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
        similarities[id] = prefNorm === 0 ? 0 : dot / (prefNorm * norm);
    });
    return Object.entries(similarities).filter(([id, score]) => score > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
}

function renderCBFResults(prefKey) {
    if (!cbfResults) return;
    const preferences = {};
    featureKeys.forEach(k => {
        preferences[k] = (prefKey === 'all') ? 1 : (k === prefKey ? 1 : 0);
    });
    cbfResults.innerHTML = `<div class="text-center text-slate-400 dark:text-slate-500 py-8 col-span-3 cbf-loading"><i class="fas fa-spinner fa-spin text-3xl mb-2 block"></i>Mencari rekomendasi...</div>`;
    setTimeout(() => {
        const resultsCBF = contentBasedFiltering(preferences);
        if (resultsCBF.length === 0) {
            cbfResults.innerHTML = `<div class="text-center text-slate-400 dark:text-slate-500 py-8 col-span-3"><i class="fas fa-search text-3xl mb-2 block"></i>Tidak ada destinasi yang cocok dengan preferensi ini</div>`;
            return;
        }
        const rankEmojis = ['🥇', '🥈', '🥉'];
        const rankColors = ['border-amber-400', 'border-slate-400', 'border-orange-400'];
        const rankBg = ['bg-amber-50 dark:bg-amber-950/20', 'bg-slate-50 dark:bg-slate-800/50', 'bg-orange-50 dark:bg-orange-950/20'];
        cbfResults.innerHTML = resultsCBF.map(([id, score], index) => {
            const alt = alternatives.find(a => a.id === id);
            if (!alt) return '';
            const img = images[id] || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop&crop=center';
            const matchedFeatures = featureKeys.filter(k => features[id][k] === 1 && preferences[k] === 1).map(k => `${featureEmojis[k]} ${featureLabels[k]}`);
            const allFeatures = featureKeys.filter(k => features[id][k] === 1).map(k => `${featureEmojis[k]}`);
            return `<div class="cbf-result-card ${rankBg[index] || ''} bg-white dark:bg-slate-700 rounded-2xl border-2 ${rankColors[index] || 'border-slate-200 dark:border-slate-600'} p-4 text-center shadow-lg">
                <div class="text-3xl mb-1">${rankEmojis[index] || '🏅'}</div>
                <div class="w-full h-28 rounded-xl bg-cover bg-center mb-2" style="background-image:url('${img}')"></div>
                <h5 class="font-bold text-slate-800 dark:text-white text-sm">${alt.name}</h5>
                <p class="text-xs text-slate-500 dark:text-slate-400">${alt.id} · ${locations[id] || 'Nusa Penida'}</p>
                <p class="text-sm font-bold text-purple-600 dark:text-purple-400 mt-1">Similarity: ${(score * 100).toFixed(1)}%</p>
                <div class="flex flex-wrap justify-center gap-1 mt-2">${allFeatures.map(f => `<span class="bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded-full text-xs text-slate-600 dark:text-slate-300">${f}</span>`).join('')}</div>
                ${matchedFeatures.length > 0 ? `<div class="flex flex-wrap justify-center gap-1 mt-1">${matchedFeatures.map(f => `<span class="bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full text-xs text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800">✓ ${f}</span>`).join('')}</div>` : `<div class="mt-1 text-xs text-slate-400 dark:text-slate-500"><i class="fas fa-minus-circle mr-1"></i> Tidak ada fitur yang cocok</div>`}
            </div>`;
        }).join('');
    }, 300);
}

// ==================== EXPORT CSV ====================
function exportCSV() {
    if (!results) { toast('Tidak ada hasil!', 'warning'); return; }
    let csv = '\uFEFFPeringkat,Kode,Nama,Nilai\n';
    results.ranked.forEach((r, i) => { csv += `${i+1},${r.id},${r.name},${r.total.toFixed(6)}\n`; });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'spk_wisata_nusa_penida.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    toast('CSV siap 📥', 'success');
}

// ==================== EVENT ====================
btnTambah.addEventListener('click', () => {
    const idx = alternatives.length;
    const a = { id: genCode(idx), name: `Destinasi ${idx+1}`, c1: 5, c2: 5, c3: 5, c4: 5, c5: 5000 };
    alternatives.push(a);
    renderCards();
    if (results) { results = null; sectionHasil.classList.add('hidden', 'opacity-0', 'translate-y-6'); if (myChart) { myChart.destroy(); myChart = null; } }
    toast(`Alternatif ${a.id} ditambahkan ✅`, 'success');
});

btnResetDefault.addEventListener('click', resetAll);
btnResetAll.addEventListener('click', () => { if (confirm('Reset semua data?')) resetAll(); });
btnHitung.addEventListener('click', hitungSAW);
btnExport.addEventListener('click', exportCSV);
btnPrint.addEventListener('click', () => window.print());

// ==================== EDIT MODAL EVENTS ====================
editForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const idx = parseInt(editIndex.value);
    const a = alternatives[idx];
    
    a.name = editName.value.trim();
    a.c1 = parseFloat(editC1.value);
    a.c2 = parseFloat(editC2.value);
    a.c3 = parseFloat(editC3.value);
    a.c4 = parseFloat(editC4.value);
    a.c5 = parseFloat(editC5.value);
    
    if (results) { 
        results = null; 
        sectionHasil.classList.add('hidden', 'opacity-0', 'translate-y-6'); 
        if (myChart) { 
            myChart.destroy(); 
            myChart = null; 
        } 
    }
    
    renderCards();
    closeEditModal();
    toast(`${a.id} - ${a.name} diperbarui ✅`, 'success');
});

btnEditCancel.addEventListener('click', closeEditModal);
btnEditClose.addEventListener('click', closeEditModal);
editModal.addEventListener('click', function(e) {
    if (e.target === editModal) {
        closeEditModal();
    }
});

btnAccordion.addEventListener('click', () => {
    if (accordionBody.style.maxHeight && accordionBody.style.maxHeight !== '0px') {
        accordionBody.style.maxHeight = '0px';
        accordionBody.style.borderColor = 'transparent';
        accordionIcon.style.transform = 'rotate(0deg)';
    } else {
        accordionBody.style.maxHeight = accordionBody.scrollHeight + 'px';
        accordionBody.style.borderColor = '#e2e8f0';
        accordionIcon.style.transform = 'rotate(180deg)';
        setTimeout(() => { accordionBody.style.maxHeight = 'none'; }, 500);
    }
});

// ==================== CBF EVENT ====================
document.querySelectorAll('.cbf-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const pref = this.dataset.pref;
        document.querySelectorAll('.cbf-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        renderCBFResults(pref);
        document.getElementById('cbfResults').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
});

// ==================== INIT ====================
function init() {
    alternatives = JSON.parse(JSON.stringify(defaultAlternatives));
    weights = JSON.parse(JSON.stringify(defaultWeights));
    types = JSON.parse(JSON.stringify(defaultTypes));
    renderCards();
    renderWeights();
    validateWeights();
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    init();
});