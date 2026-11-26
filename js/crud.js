// Helper CRUD generik: tabel + cari + filter + modal tambah/edit + hapus. Data di localStorage.
function mountCrud(cfg) {
  mountLayout(cfg.menu);
  const page = $('#page'); page.className = 'space-y-5';
  let list = dbAktif ? [] : getList(cfg.key);
  const cls = 'w-full text-sm rounded-lg border border-surface-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-200';
  const optsOf = f => typeof f.options === 'function' ? f.options() : (f.options || []);

  page.innerHTML = `
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div><h1 class="text-2xl font-bold">${cfg.title}</h1><p class="text-sm text-slate-500 mt-1" id="count"></p></div>
    <div class="flex gap-2"><button id="reset" class="text-sm px-4 py-2 rounded-lg border border-surface-border bg-white hover:bg-surface-bg">Reset data</button>
    <button id="add" class="text-sm px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700">+ Tambah ${cfg.singular}</button></div>
  </div>
  <div id="stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4"></div>
  <div class="bg-white rounded-xl shadow-card border border-surface-border">
    <div class="p-4 flex flex-col sm:flex-row gap-3 border-b border-surface-border">
      <input id="q" type="text" placeholder="${cfg.searchHint || 'Cari data'}" class="flex-1 text-sm rounded-lg border border-surface-border bg-surface-bg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-200">
      ${cfg.filter ? `<select id="flt" class="text-sm rounded-lg border border-surface-border bg-white px-3 py-2"><option value="">${cfg.filter.label}</option>${cfg.filter.options().map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
    </div>
    <div class="overflow-x-auto"><table class="w-full text-sm">
      <thead><tr class="text-left text-xs text-slate-500 border-b border-surface-border">${cfg.cols.map(c => `<th class="px-3 py-3 font-medium ${c.right ? 'text-right' : ''}">${c.label}</th>`).join('')}<th class="px-3 py-3 font-medium text-right">Aksi</th></tr></thead>
      <tbody id="tbody" class="divide-y divide-surface-border"></tbody></table></div>
  </div>`;

  // Modal form
  document.body.insertAdjacentHTML('beforeend', `
  <div id="fModal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/40 p-4 no-print">
    <form id="fForm" novalidate class="modal-pop bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" role="dialog" aria-modal="true" aria-labelledby="fTitle">
      <h3 id="fTitle" class="font-bold text-lg"></h3>
      <div id="fBody" class="grid sm:grid-cols-2 gap-4 mt-4"></div>
      <div class="flex justify-end gap-2 mt-5"><button type="button" id="fCancel" class="px-4 py-2 text-sm rounded-lg border border-surface-border hover:bg-surface-bg">Batal</button>
      <button class="px-5 py-2 text-sm rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700">Simpan</button></div>
    </form></div>`);
  const fm = $('#fModal');
  let editing = null;
  const closeForm = () => { fm.classList.add('hidden'); fm.classList.remove('flex'); };
  $('#fCancel').onclick = closeForm;
  fm.onmousedown = e => { if (e.target === fm) closeForm(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeForm(); });

  function openForm(row) {
    editing = row;
    $('#fTitle').textContent = (row ? 'Edit ' : 'Tambah ') + cfg.singular;
    $('#fBody').innerHTML = cfg.fields.map(f => {
      const val = row ? row[f.k] : (f.def !== undefined ? f.def : '');
      let input;
      if (f.type === 'select') {
        const o = optsOf(f); if (val && !o.includes(val)) o.push(val);
        input = `<select id="f_${f.k}" class="${cls}"><option value="">Pilih ${f.label.toLowerCase()}</option>${o.map(x => `<option ${x === val ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
      } else if (f.type === 'textarea') input = `<textarea id="f_${f.k}" rows="3" class="${cls}">${esc(val)}</textarea>`;
      else input = `<input id="f_${f.k}" type="${f.type || 'text'}" ${f.type === 'number' ? `min="${f.min ?? 0}" ${f.max !== undefined ? `max="${f.max}"` : ''}` : ''} class="${cls}" value="${esc(val)}" placeholder="${f.placeholder || ''}">`;
      return `<div class="${f.full ? 'sm:col-span-2' : ''}"><label for="f_${f.k}" class="block text-sm font-medium mb-1">${f.label}</label>${input}<p class="field-error" id="e_${f.k}"></p></div>`;
    }).join('');
    cfg.fields.forEach(f => { const el = $('#f_' + f.k); el.onblur = () => check(f); el.oninput = el.onchange = () => $('#e_' + f.k).textContent && check(f); });
    fm.classList.remove('hidden'); fm.classList.add('flex');
    $('#f_' + cfg.fields[0].k).focus();
  }
  function check(f) {
    const el = $('#f_' + f.k), v = el.value.trim(); let msg = '';
    if (v === '') msg = f.type === 'select' ? 'Pilih salah satu.' : 'Wajib diisi.';
    else if (f.type === 'number') {
      const n = Number(v), lo = f.min ?? 0;
      if (!Number.isInteger(n) || n < lo || (f.max !== undefined && n > f.max)) msg = f.max !== undefined ? `Isi bilangan bulat ${lo} sampai ${f.max}.` : `Isi bilangan bulat ${lo} atau lebih.`;
    } else if (f.minLen && v.length < f.minLen) msg = `Minimal ${f.minLen} karakter.`;
    if (!msg && f.validate) msg = f.validate(v, editing, list) || '';
    $('#e_' + f.k).textContent = msg; el.classList.toggle('invalid', !!msg);
    return !msg;
  }
  $('#fForm').onsubmit = e => {
    e.preventDefault();
    const bad = cfg.fields.filter(f => !check(f));
    if (bad.length) { $('#f_' + bad[0].k).focus(); return; }
    const d = {};
    cfg.fields.forEach(f => { const v = $('#f_' + f.k).value.trim(); d[f.k] = f.type === 'number' ? Number(v) : v; });
    let baris, lama = null;
    if (editing) { const old = { ...editing }; lama = old; Object.assign(editing, d); cfg.onEdit && cfg.onEdit(old, editing); baris = editing; }
    else { const row = { id: Math.max(0, ...list.map(x => x.id)) + 1, ...d }; cfg.beforeCreate && cfg.beforeCreate(row, list); list.push(row); baris = row; }
    saveList(cfg.key, list); closeForm(); render(); toast(editing ? 'Perubahan disimpan' : cfg.singular[0].toUpperCase() + cfg.singular.slice(1) + ' ditambahkan');
    // Mode Supabase: tulis juga ke database (lihat TABEL_DB di supabase.js)
    if (dbAktif) { sinkronDb(simpanBarisDb(cfg.key, baris, !lama, lama)); }
  };

  function render() {
    const q = $('#q').value.toLowerCase(), fv = cfg.filter ? $('#flt').value : '';
    const rows = list.filter(r => (!fv || r[cfg.filter.k] === fv) && cfg.search.map(k => r[k]).join(' ').toLowerCase().includes(q));
    $('#count').textContent = `${rows.length} dari ${list.length} data ditampilkan`;
    if (cfg.stats) $('#stats').innerHTML = cfg.stats(list).map(([l, x]) => `<div class="bg-white rounded-xl shadow-card border border-surface-border p-4"><p class="text-xs text-slate-500">${l}</p><p class="text-2xl font-bold mt-1">${x}</p></div>`).join('');
    $('#tbody').innerHTML = rows.length ? rows.map(r => `<tr class="hover:bg-surface-bg">${cfg.cols.map(c => `<td class="px-3 py-3 ${c.right ? 'text-right' : ''}">${c.render ? c.render(r) : esc(r[c.k])}</td>`).join('')}
      <td class="px-3 py-3 text-right whitespace-nowrap">${(cfg.actions || []).map((a, i) => `<button data-act="${i}" data-id="${r.id}" class="text-xs px-3 py-1.5 rounded-lg border border-surface-border hover:bg-primary-50">${a.label}</button>`).join(' ')}
      <button data-edit="${r.id}" class="text-xs px-3 py-1.5 rounded-lg border border-surface-border hover:bg-primary-50">Edit</button>
      <button data-del="${r.id}" class="text-xs px-3 py-1.5 rounded-lg text-red-600 border border-red-200 hover:bg-red-50">Hapus</button></td></tr>`).join('')
      : `<tr><td colspan="${cfg.cols.length + 1}" class="text-center py-10 text-slate-400">Tidak ada data yang cocok. Ubah kata kunci atau tambah data baru.</td></tr>`;
  }
  $('#q').oninput = render; if (cfg.filter) $('#flt').onchange = render;
  window.__crudRefresh = () => { list = getList(cfg.key); render(); };
  $('#add').onclick = () => openForm(null);
  $('#tbody').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const row = list.find(x => x.id == (b.dataset.id || b.dataset.edit || b.dataset.del));
    if (b.dataset.edit) openForm(row);
    else if (b.dataset.act !== undefined) cfg.actions[b.dataset.act].fn(row);
    else if (b.dataset.del) {
      const why = cfg.canDelete && cfg.canDelete(row);
      if (why) return toast(why);
      confirmDialog({ title: 'Hapus data?', text: `"${cfg.label(row)}" akan dihapus dari daftar.`, onOk() { list = list.filter(x => x.id !== row.id); saveList(cfg.key, list); render(); toast('Data dihapus'); if (dbAktif) { sinkronDb(hapusBarisDb(cfg.key, row.id)); } } });
    }
  };
  $('#reset').onclick = () => confirmDialog({ title: 'Reset data?', text: 'Semua perubahan di halaman ini dikembalikan ke data awal.', okLabel: 'Reset', onOk() { resetList(cfg.key); list = getList(cfg.key); render(); toast('Data direset'); } });
  const q0 = new URLSearchParams(location.search).get('q'); if (q0) $('#q').value = q0;
  // Tunggu hasil database dulu kalau memakai Supabase; kalau tidak, tampilkan data localStorage
  if (dbAktif) {
    $('#reset').style.display = 'none';
    $('#tbody').innerHTML = '<tr><td colspan="' + (cfg.cols.length + 1) + '" class="text-center py-10 text-slate-400">Memuat data...</td></tr>';
    muatSemuaTabel().then(function () { list = getList(cfg.key); render(); }).catch(tampilkanErrorDb);
  } else { render(); }
}

// Setelah menulis ke database, ambil ulang data (supaya id asli dari database ikut terbaca).
// Kalau penulisan gagal: tampilkan pesan error, lalu data dikembalikan sesuai isi database.
function sinkronDb(janji) {
  janji.catch(tampilkanErrorDb).then(function () { return muatSemuaTabel(); }).then(function () {
    if (window.__crudRefresh) { window.__crudRefresh(); }
  }).catch(tampilkanErrorDb);
}
const avatar = n => `<span class="w-8 h-8 rounded-full bg-primary-100 text-primary-700 text-xs font-semibold inline-flex items-center justify-center shrink-0">${esc(n.trim()[0] || '?')}</span>`;
const courseTitles = () => getCourses().map(c => c.judul);
const siswaNames = () => getUsers().filter(u => u.role === 'Siswa').map(u => u.nama);