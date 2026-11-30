(() => {
  'use strict';

  const STORAGE_KEY = 'campusFind.records.v1';
  const SAMPLE_RECORDS = [
    { id: 'seed-1', code: 'LF-2401', name: 'Dompet kulit cokelat', type: 'hilang', location: 'Perpustakaan lantai 2', date: '2026-11-28', status: 'Belum ditemukan', notes: 'Ada kartu mahasiswa di dalamnya.' },
    { id: 'seed-2', code: 'LF-2402', name: 'Botol minum sage', type: 'temuan', location: 'Ruang kuliah B-203', date: '2026-11-27', status: 'Menunggu pemilik', notes: 'Tertinggal di meja baris depan.' },
    { id: 'seed-3', code: 'LF-2403', name: 'Kunci motor dengan gantungan biru', type: 'hilang', location: 'Parkiran gedung A', date: '2026-11-26', status: 'Belum ditemukan', notes: 'Gantungan berbentuk bintang kecil.' },
    { id: 'LF-2404', code: 'LF-2404', name: 'Payung lipat hitam', type: 'temuan', location: 'Kantin tengah', date: '2026-11-25', status: 'Sudah dikembalikan', notes: 'Diambil oleh pemiliknya.' },
    { id: 'LF-2405', code: 'LF-2405', name: 'Earbud putih sebelah kiri', type: 'hilang', location: 'Laboratorium komputer', date: '2026-11-24', status: 'Belum ditemukan', notes: '' }
  ];
  const $ = (selector) => document.querySelector(selector);
  const elements = {
    body: $('#records-body'), empty: $('#empty-state'), emptyTitle: $('#empty-title'), emptyCopy: $('#empty-copy'),
    search: $('#code-search'), filter: $('#type-filter'), sortButton: $('#sort-button'), sortLabel: $('#sort-label'),
    caption: $('#record-caption'), showing: $('#showing-count'), algorithm: $('#algorithm-message'), toast: $('#toast'),
    dialog: $('#item-dialog'), form: $('#item-form'), formError: $('#form-error'), menu: $('#more-menu')
  };
  let records = loadRecords();
  let sortAscending = true;
  let toastTimer;

  function loadRecords() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter(isValidRecord) : [];
    } catch (error) {
      return [];
    }
  }

  function isValidRecord(record) {
    return record && typeof record === 'object' && typeof record.id === 'string' && typeof record.code === 'string' && typeof record.name === 'string' && (record.type === 'hilang' || record.type === 'temuan');
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      return true;
    } catch (error) {
      showToast('Penyimpanan browser penuh atau tidak tersedia.');
      return false;
    }
  }

  // Linear Search: periksa kode satu per satu dari awal hingga ditemukan.
  function linearSearchByCode(items, code) {
    const target = code.trim().toLocaleLowerCase('id');
    if (!target) return -1;
    for (let index = 0; index < items.length; index += 1) {
      if (items[index].code.toLocaleLowerCase('id') === target) return index;
    }
    return -1;
  }

  // Bubble Sort: bandingkan dua nama bersebelahan lalu tukar sampai terurut.
  function bubbleSortByName(items, ascending) {
    const sorted = [...items];
    const compare = new Intl.Collator('id', { sensitivity: 'base' });
    for (let end = sorted.length - 1; end > 0; end -= 1) {
      let swapped = false;
      for (let index = 0; index < end; index += 1) {
        const order = compare.compare(sorted[index].name, sorted[index + 1].name);
        if (ascending ? order > 0 : order < 0) {
          [sorted[index], sorted[index + 1]] = [sorted[index + 1], sorted[index]];
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    return sorted;
  }

  function getVisibleRecords() {
    let visible = records;
    const query = elements.search.value.trim();
    if (query) {
      const foundIndex = linearSearchByCode(records, query);
      visible = foundIndex === -1 ? [] : [records[foundIndex]];
    }
    if (elements.filter.value !== 'all') visible = visible.filter((record) => record.type === elements.filter.value);
    return bubbleSortByName(visible, sortAscending);
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? escapeHTML(value) : new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  function statusClass(status) {
    if (status === 'Sudah dikembalikan') return 'status-done';
    if (status === 'Ditemukan' || status === 'Pemilik ditemukan') return 'status-progress';
    return 'status-open';
  }

  function statusOptions(record) {
    const options = record.type === 'hilang'
      ? ['Belum ditemukan', 'Ditemukan', 'Sudah dikembalikan']
      : ['Menunggu pemilik', 'Pemilik ditemukan', 'Sudah dikembalikan'];
    if (record.status && !options.includes(record.status)) options.unshift(record.status);
    return options.map((status) => `<option ${record.status === status ? 'selected' : ''}>${escapeHTML(status)}</option>`).join('');
  }

  function renderRows(items) {
    elements.body.innerHTML = items.map((record) => `
      <tr data-id="${escapeHTML(record.id)}">
        <td><div class="item-name" title="${escapeHTML(record.name)}">${escapeHTML(record.name)}</div>${record.notes ? `<div class="item-notes" title="${escapeHTML(record.notes)}">${escapeHTML(record.notes)}</div>` : ''}</td>
        <td><span class="code-tag">${escapeHTML(record.code)}</span></td>
        <td><span class="type-badge ${record.type === 'hilang' ? 'type-lost' : 'type-found'}">${record.type === 'hilang' ? 'Hilang' : 'Temuan'}</span></td>
        <td>${escapeHTML(record.location || '—')}</td>
        <td>${formatDate(record.date)}</td>
        <td><label class="sr-only" for="status-${escapeHTML(record.id)}">Ubah status ${escapeHTML(record.name)}</label><select class="status-select ${statusClass(record.status)}" id="status-${escapeHTML(record.id)}" data-action="status" data-id="${escapeHTML(record.id)}">${statusOptions(record)}</select></td>
        <td><button class="row-menu" type="button" data-action="delete" data-id="${escapeHTML(record.id)}" aria-label="Hapus ${escapeHTML(record.name)}" title="Hapus catatan">×</button></td>
      </tr>`).join('');
  }

  function render() {
    const visible = getVisibleRecords();
    renderRows(visible);
    const isEmpty = visible.length === 0;
    elements.empty.classList.toggle('hidden', !isEmpty);
    if (records.length === 0) {
      elements.emptyTitle.textContent = 'Belum ada catatan barang';
      elements.emptyCopy.textContent = 'Mulai dengan mencatat barang hilang atau temuan di kampus.';
    } else {
      elements.emptyTitle.textContent = elements.search.value.trim() ? 'Kode barang tidak ditemukan' : 'Tidak ada data untuk filter ini';
      elements.emptyCopy.textContent = elements.search.value.trim() ? 'Periksa kembali kode barang, lalu coba cari lagi.' : 'Coba pilih jenis barang yang lain.';
    }
    $('#stat-total').textContent = records.length;
    $('#stat-lost').textContent = records.filter((record) => record.type === 'hilang' && record.status === 'Belum ditemukan').length;
    $('#stat-found').textContent = records.filter((record) => record.type === 'temuan' && record.status === 'Menunggu pemilik').length;
    $('#stat-done').textContent = records.filter((record) => record.status === 'Sudah dikembalikan').length;
    $('#nav-count').textContent = records.length;
    elements.showing.textContent = `Menampilkan ${visible.length} dari ${records.length} barang`;
    elements.caption.textContent = elements.search.value.trim() ? `Hasil Linear Search untuk kode “${elements.search.value.trim()}”.` : 'Semua catatan barang di kampus.';
    elements.algorithm.innerHTML = elements.search.value.trim()
      ? 'Pencarian kode menggunakan <strong>Linear Search</strong>: kode dicocokkan satu per satu.'
      : 'Pencarian kode menggunakan <strong>Linear Search</strong>. Pengurutan nama menggunakan <strong>Bubble Sort</strong>.';
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove('visible'), 2600);
  }

  function openDialog() {
    elements.form.reset();
    elements.form.elements.date.value = new Date().toISOString().slice(0, 10);
    elements.formError.textContent = '';
    elements.dialog.showModal();
    elements.form.elements.name.focus();
  }

  function closeDialog() { elements.dialog.close(); }

  $('#add-button').addEventListener('click', openDialog);
  $('#add-shortcut').addEventListener('click', openDialog);
  $('#empty-add').addEventListener('click', openDialog);
  $('#close-dialog').addEventListener('click', closeDialog);
  $('#cancel-dialog').addEventListener('click', closeDialog);
  elements.dialog.addEventListener('click', (event) => { if (event.target === elements.dialog) closeDialog(); });

  elements.form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(elements.form);
    const name = String(formData.get('name') || '').trim();
    const code = String(formData.get('code') || '').trim().toLocaleUpperCase('id');
    const type = String(formData.get('type'));
    const location = String(formData.get('location') || '').trim();
    const date = String(formData.get('date') || '');
    if (!name || !code || !location || !date) { elements.formError.textContent = 'Lengkapi semua kolom yang bertanda *.'; return; }
    if (linearSearchByCode(records, code) !== -1) { elements.formError.textContent = 'Kode ini sudah dipakai. Gunakan kode barang yang berbeda.'; return; }
    const record = { id: `LF-${Date.now()}`, code, name, type, location, date, status: type === 'hilang' ? 'Belum ditemukan' : 'Menunggu pemilik', notes: String(formData.get('notes') || '').trim() };
    records.unshift(record);
    persist();
    elements.search.value = '';
    elements.filter.value = 'all';
    render();
    closeDialog();
    showToast('Catatan barang berhasil disimpan.');
  });

  elements.search.addEventListener('input', render);
  elements.search.addEventListener('keydown', (event) => { if (event.key === 'Escape') { elements.search.value = ''; render(); } });
  elements.filter.addEventListener('change', render);
  elements.sortButton.addEventListener('click', () => {
    sortAscending = !sortAscending;
    elements.sortLabel.textContent = sortAscending ? 'Nama A–Z' : 'Nama Z–A';
    render();
  });

  elements.body.addEventListener('change', (event) => {
    if (event.target.dataset.action !== 'status') return;
    const record = records.find((item) => item.id === event.target.dataset.id);
    if (!record) return;
    const itemWasFound = record.type === 'hilang' && event.target.value === 'Ditemukan';
    if (itemWasFound) {
      record.type = 'temuan';
      record.status = 'Menunggu pemilik';
      if (elements.filter.value === 'hilang') elements.filter.value = 'temuan';
    } else {
      record.status = event.target.value;
    }
    persist();
    render();
    showToast(itemWasFound ? 'Barang dipindahkan ke daftar temuan.' : 'Status barang berhasil diperbarui.');
  });

  elements.body.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="delete"]');
    if (!button) return;
    const record = records.find((item) => item.id === button.dataset.id);
    if (!record || !window.confirm(`Hapus catatan “${record.name}” (${record.code})?`)) return;
    records = records.filter((item) => item.id !== record.id);
    persist();
    render();
    showToast('Catatan barang dihapus.');
  });

  $('#more-button').addEventListener('click', () => elements.menu.classList.toggle('hidden'));
  document.addEventListener('click', (event) => { if (!event.target.closest('#more-button') && !event.target.closest('#more-menu')) elements.menu.classList.add('hidden'); });
  $('#clear-search').addEventListener('click', () => { elements.search.value = ''; elements.filter.value = 'all'; elements.menu.classList.add('hidden'); render(); });
  $('#clear-all').addEventListener('click', () => {
    elements.menu.classList.add('hidden');
    if (records.length === 0) { showToast('Belum ada data untuk dihapus.'); return; }
    if (!window.confirm(`Hapus semua ${records.length} catatan dari browser ini? Tindakan ini tidak bisa dibatalkan.`)) return;
    records = [];
    persist();
    render();
    showToast('Semua data di browser ini sudah dihapus.');
  });
  $('#load-samples').addEventListener('click', () => {
    if (records.length && !window.confirm('Ganti data saat ini dengan lima data contoh?')) return;
    records = SAMPLE_RECORDS.map((item) => ({ ...item }));
    elements.search.value = '';
    elements.filter.value = 'all';
    persist();
    render();
    showToast('Lima data contoh berhasil dimuat.');
  });
  $('#exit-button').addEventListener('click', () => { elements.search.value = ''; elements.filter.value = 'all'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); showToast('Tampilan sudah dibersihkan. Kamu bisa menutup tab ini.'); });

  render();

  // Service Worker hanya tersedia pada HTTPS atau localhost, bukan file://.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {
        // Aplikasi tetap berjalan online meski browser tidak mengizinkan instalasi PWA.
      });
    });
  }
})();

