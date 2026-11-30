/* NUMERIQ — app shell, routing, role switcher, event delegation */
(function () {
  const NQ = window.NQ;
  const I = NQ.icon, esc = NQ.esc;
  NQ.views = NQ.views || {};
  NQ.actions = NQ.actions || {};
  NQ.forms = NQ.forms || {};
  NQ.inputs = NQ.inputs || {};
  NQ.modals = NQ.modals || {};
  const D = () => NQ.store.data;

  NQ.state = { session: { role: null, id: null }, route: { page: 'home', params: {} }, ui: {} };
  const SKEY = 'numeriq-demo-session';
  const saveSession = () => { try { localStorage.setItem(SKEY, JSON.stringify({ session: NQ.state.session, route: NQ.state.route })); } catch (e) { /* ignore */ } };
  const loadSession = () => {
    try {
      const s = JSON.parse(localStorage.getItem(SKEY) || 'null');
      if (s && s.session) { NQ.state.session = s.session; NQ.state.route = s.route || { page: 'home', params: {} }; }
    } catch (e) { /* ignore */ }
  };

  NQ.ROLES = {
    admin: { label: 'Admin Sekolah', icon: 'school', art: 'persona-admin', desc: 'Kepala sekolah / pengelola' },
    teacher: { label: 'Guru / GPK', icon: 'cap', art: 'persona-guru', desc: 'Pengguna utama hasil asesmen' },
    student: { label: 'Siswa', icon: 'smile', art: 'persona-siswa', desc: 'Tampilan ramah anak' },
    parent: { label: 'Orang Tua / Wali', icon: 'heart', art: 'persona-ortu', desc: 'Pemantauan di rumah' }
  };
  NQ.DEFAULT_PERSONA = { admin: 'admin', teacher: 't1', student: 's3', parent: 'p1' };

  NQ.NAV = {
    admin: [
      { id: 'home', label: 'Ringkasan', icon: 'grid' },
      { id: 'students', label: 'Siswa', icon: 'users' },
      { id: 'teachers', label: 'Guru & GPK', icon: 'cap' },
      { id: 'license', label: 'Lisensi', icon: 'ticket' },
      { id: 'reports', label: 'Laporan Institusi', icon: 'bar' }
    ],
    teacher: [
      { id: 'home', label: 'Ringkasan', icon: 'grid' },
      { id: 'students', label: 'Siswa Saya', icon: 'users' },
      { id: 'assessments', label: 'Asesmen', icon: 'clipboard' },
      { id: 'groups', label: 'Kelompok Adaptif', icon: 'layers' },
      { id: 'remediation', label: 'Remediasi', icon: 'target' },
      { id: 'library', label: 'Pustaka Modul', icon: 'puzzle' },
      { id: 'bkt', label: 'Lab BKT', icon: 'sliders' }
    ],
    student: [
      { id: 'home', label: 'Beranda', icon: 'home' },
      { id: 'assess', label: 'Asesmen', icon: 'clipboard' },
      { id: 'activities', label: 'Aktivitas', icon: 'puzzle' },
      { id: 'progress', label: 'Progresku', icon: 'star' }
    ],
    parent: [
      { id: 'home', label: 'Ringkasan', icon: 'grid' },
      { id: 'progress', label: 'Perkembangan Anak', icon: 'trend' },
      { id: 'homelearn', label: 'Belajar di Rumah', icon: 'home2' },
      { id: 'reports', label: 'Laporan', icon: 'file' },
      { id: 'subscription', label: 'Langganan', icon: 'card' }
    ]
  };
  const PAGE_PARENT = { profile: 'students', assessment: 'assessments', report: 'reports' };

  NQ.persona = function () {
    const s = NQ.state.session;
    if (s.role === 'admin') return D().admin;
    if (s.role === 'teacher') return NQ.E.teacher(s.id);
    if (s.role === 'student') return NQ.E.student(s.id);
    if (s.role === 'parent') return NQ.E.parent(s.id);
    return null;
  };

  NQ.go = function (page, params) {
    NQ.state.route = { page: page, params: params || {} };
    NQ.state.ui.navOpen = false;
    saveSession();
    NQ.render();
    window.scrollTo(0, 0);
  };

  /* ---------- shell ---------- */
  function navCount(role, id) {
    if (role === 'teacher' && id === 'groups') {
      const g = NQ.E.groups(NQ.state.session.id);
      const n = g.review.length + g.insufficient.length;
      return n || null;
    }
    if (role === 'student' && id === 'assess') return NQ.E.pendingAssessments(NQ.state.session.id).length || null;
    return null;
  }

  NQ.shell = function () {
    const S = NQ.state, role = S.session.role, per = NQ.persona();
    if (!per) { S.session = { role: null, id: null }; return NQ.views.landing(); }
    const page = S.route.page;
    const activeNav = PAGE_PARENT[page] || page;
    const views = NQ.views[role];
    const fn = views[page] || views.home;
    let content;
    try { content = fn(S.route.params || {}); } catch (err) { console.error(err); content = NQ.empty('alert', 'Halaman tidak dapat ditampilkan', esc(err.message)); }
    const navItems = NQ.NAV[role];
    const nav = navItems.map((n) => { const c = navCount(role, n.id); return '<button class="nav-i' + (n.id === activeNav ? ' on' : '') + '" data-act="nav" data-page="' + n.id + '">' + I(n.icon, 19) + '<span>' + n.label + '</span>' + (c ? '<em>' + c + '</em>' : '') + '</button>'; }).join('');
    const bnav = navItems.slice(0, 5).map((n) => '<button class="' + (n.id === activeNav ? 'on' : '') + '" data-act="nav" data-page="' + n.id + '">' + I(n.icon, 21) + '<span>' + n.label.split(' ')[0] + '</span></button>').join('');
    const title = (navItems.find((n) => n.id === activeNav) || navItems[0]).label;
    const subTitle = { profile: 'Individual Learning Profile', assessment: 'Hasil asesmen', report: 'Laporan perkembangan' }[page];
    const roleInfo = NQ.ROLES[role];
    const kid = role === 'student';
    const personaName = per.short || per.nick || per.name;
    return '<div class="shell' + (kid ? ' kid' : '') + '">' +
      '<aside class="side' + (S.ui.navOpen ? ' open' : '') + '" aria-label="Navigasi utama"><div class="brand">' + NQ.logo(38) + '</div>' +
      '<div class="org"><span class="org-ic">' + I('school', 18) + '</span><div><b>' + esc(NQ.SCHOOL.name) + '</b><small>' + esc(NQ.SCHOOL.note) + '</small></div></div>' +
      '<div class="nav-l">' + roleInfo.label + '</div><nav class="nav">' + nav + '</nav>' +
      '<div class="side-f"><div class="side-note">' + I('shield', 16) + '<span>Data fiktif · simulasi frontend. NUMERIQ bukan alat diagnosis diskalkulia.</span></div>' +
      '<button class="nav-i" data-act="goLanding">' + I('logout', 19) + '<span>Kembali ke beranda situs</span></button></div></aside>' +
      '<div class="side-scrim' + (S.ui.navOpen ? ' open' : '') + '" data-act="toggleNav"></div>' +
      '<div class="main"><header class="topbar"><div class="topbar-in"><button class="btn btn-s btn-ic tb-menu" data-act="toggleNav" aria-label="Buka menu">' + I('menu', 20) + '</button>' +
      '<div class="tb-crumb"><small>' + roleInfo.label + ' · ' + esc(personaName) + '</small><b>' + esc(subTitle || title) + '</b></div>' +
      '<button class="btn btn-g tb-guide" data-act="openGuide" aria-label="Panduan demo">' + I('map', 18) + '<span>Panduan demo</span></button>' +
      '<button class="demo-pill" data-act="openSwitcher" aria-label="Ganti peran demo"><span class="dot"></span><span class="who"><small>Mode demo</small>' + esc(roleInfo.label) + '</span>' + NQ.avatar(per.name, per.av, 28) + I('chevD', 16) + '</button></div></header>' +
      '<main class="page" id="page">' + content + '<p class="foot-note">NUMERIQ prototype · data fiktif · simulasi frontend · bukan alat diagnosis klinis</p></main></div>' +
      '<nav class="bnav" aria-label="Navigasi cepat">' + bnav + '</nav></div>';
  };

  /* ---------- modal framework ---------- */
  function renderModal() {
    const m = NQ.state.ui.modal;
    if (!m) return '';
    const def = NQ.modals[m.type];
    if (!def) return '';
    const r = def(m);
    return '<div class="modal-back" data-backdrop="1"><div class="modal ' + (r.size || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(r.title) + '"><div class="modal-h"><div><h3>' + r.title + '</h3>' + (r.sub ? '<p>' + r.sub + '</p>' : '') + '</div><button class="x-btn" data-act="closeModal" aria-label="Tutup">' + I('x', 20) + '</button></div><div class="modal-b" id="modal-b">' + r.body + '</div>' + (r.foot ? '<div class="modal-f">' + r.foot + '</div>' : '') + '</div></div>';
  }
  NQ.openModal = (m) => { NQ.state.ui.modal = m; NQ.render(); };
  NQ.closeModal = () => { NQ.state.ui.modal = null; NQ.render(); };

  NQ.render = function () {
    const root = document.getElementById('app');
    const S = NQ.state;
    let html = S.session.role ? NQ.shell() : NQ.views.landing();
    html += renderModal();
    if (S.ui.player) html += NQ.player.view();
    const modalWasOpen = !!document.querySelector('.modal-back');
    root.innerHTML = html;
    document.body.classList.toggle('lock', !!(S.ui.player || S.ui.modal));
    if (S.ui.modal && !modalWasOpen) {
      const f = document.querySelector('.modal input:not([type=checkbox]):not([type=radio]):not([type=range]), .modal textarea');
      if (f) f.focus();
    }
  };
  NQ.renderPart = function (id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  /* ---------- role switcher & guide ---------- */
  NQ.modals.switcher = function () {
    const S = NQ.state.session;
    const card = (role, personas) => {
      const r = NQ.ROLES[role];
      return '<div class="role-c' + (S.role === role ? ' on' : '') + '"><div class="role-h"><span class="ri ri-img">' + NQ.img(r.art, '') + '</span><div><b>' + r.label + '</b><small>' + r.desc + '</small></div></div><div class="stack s8" style="max-height:240px;overflow:auto">' +
        personas.map((p) => '<button class="persona' + (S.role === role && S.id === p.id ? ' on' : '') + '" data-act="setPersona" data-role="' + role + '" data-id="' + p.id + '">' + NQ.avatar(p.name, p.av, 32) + '<span><b>' + esc(p.name) + '</b><small>' + p.sub + '</small></span></button>').join('') + '</div></div>';
    };
    const d = D();
    const body = '<div class="roles">' +
      card('admin', [{ id: 'admin', name: d.admin.name, av: d.admin.av, sub: d.admin.role }]) +
      card('teacher', d.teachers.filter((t) => t.status === 'Aktif').map((t) => ({ id: t.id, name: t.name, av: t.av, sub: t.role + ' · ' + NQ.E.studentsOf(t.id).length + ' siswa' }))) +
      card('student', d.students.slice().sort((a, b) => a.grade - b.grade).map((s) => ({ id: s.id, name: s.name, av: s.av, sub: 'Kelas ' + s.cls + ' · Fase ' + s.phase + (['s1', 's3', 's6'].indexOf(s.id) >= 0 ? ' · disarankan untuk demo' : '') }))) +
      card('parent', d.parents.map((p) => ({ id: p.id, name: p.name, av: p.av, sub: p.children.length ? 'Wali dari ' + p.children.map((c) => NQ.E.student(c).nick).join(', ') : 'Belum terhubung · demo verifikasi & persetujuan' })))
      + '</div>' + NQ.notice('Peralihan peran hanya tersedia di mode demo untuk keperluan presentasi. Pada produk, setiap pengguna masuk dengan akunnya sendiri dan hanya melihat data sesuai kewenangannya.', 'p', 'info');
    const foot = NQ.btn('Atur ulang data demo', 'askReset', { cls: 'btn-g', icon: 'refresh' }) + NQ.btn('Beranda situs', 'goLanding', { cls: 'btn-s' });
    return { title: 'Mode demo: pilih peran', sub: 'Masuk sebagai pengguna fiktif tanpa login sungguhan.', body: body, foot: foot, size: 'mid' };
  };
  NQ.modals.reset = function () {
    return { title: 'Atur ulang data demo?', sub: 'Semua perubahan selama demo (jawaban asesmen, penugasan, ulasan guru, tautan wali) akan dihapus dan kembali ke data awal.', body: NQ.notice('Tindakan ini hanya memengaruhi data simulasi di browser ini.', 'warn', 'alert'), foot: NQ.btn('Batal', 'closeModal') + NQ.btn('Ya, atur ulang', 'doReset', { cls: 'btn-p', icon: 'refresh' }) };
  };

  const GUIDE = [
    { title: 'Alur Sekolah', icon: 'school', steps: [
      ['Lihat status lisensi & kursi', 'admin', 'admin', 'license'],
      ['Tambah atau undang guru', 'admin', 'admin', 'teachers'],
      ['Daftarkan siswa & bagikan kode wali', 'admin', 'admin', 'students'],
      ['Laporan penggunaan per fase', 'admin', 'admin', 'reports']
    ] },
    { title: 'Alur Guru (Ibu Rina)', icon: 'cap', steps: [
      ['Ringkasan & bukti yang perlu ditinjau', 'teacher', 't1', 'home'],
      ['Filter siswa Fase B', 'teacher', 't1', 'students', { phase: 'B' }],
      ['Buka profil Raka (Individual Learning Profile)', 'teacher', 't1', 'profile', { sid: 's3' }],
      ['Tinjau bukti pola kesalahan Raka', 'teacher', 't1', 'profile', { sid: 's3', tab: 'patterns' }],
      ['Kelompok adaptif: Raka & Salsabila', 'teacher', 't1', 'groups'],
      ['Pilih modul & tugaskan', 'teacher', 't1', 'library'],
      ['Pantau hasil remediasi', 'teacher', 't1', 'remediation']
    ] },
    { title: 'Alur Siswa (Raka, Fase B)', icon: 'smile', steps: [
      ['Beranda siswa', 'student', 's3', 'home'],
      ['Kerjakan Asesmen Lanjutan Fase B', 'student', 's3', 'assess'],
      ['Mainkan modul Nilai Tempat', 'student', 's3', 'activities'],
      ['Lihat progres & pencapaian', 'student', 's3', 'progress']
    ] },
    { title: 'Alur Orang Tua (Pak Hendra)', icon: 'heart', steps: [
      ['Hubungkan anak: kode BC-4A-2718, lahir 14 Agu 2016', 'parent', 'p2', 'home'],
      ['Baca perkembangan Raka', 'parent', 'p2', 'progress'],
      ['Ide kegiatan belajar di rumah', 'parent', 'p2', 'homelearn'],
      ['Buka laporan bulanan', 'parent', 'p2', 'reports']
    ] }
  ];
  NQ.modals.guide = function () {
    const body = '<p class="muted">Urutan yang disarankan untuk presentasi. Setiap langkah langsung membuka peran dan halaman yang sesuai. Perubahan yang dibuat siswa (asesmen, modul) langsung terlihat di dashboard guru dan orang tua.</p>' +
      '<div class="grid g2">' + GUIDE.map((g, gi) => '<div class="guide-flow"><h4>' + I(g.icon, 18) + g.title + '</h4><div class="guide-steps">' + g.steps.map((s, si) => '<button class="guide-step" data-act="guideGo" data-g="' + gi + '" data-s="' + si + '"><span>' + esc(s[0]) + '</span>' + I('chevR', 16) + '</button>').join('') + '</div></div>').join('') + '</div>';
    return { title: 'Panduan demo', sub: 'Skenario end-to-end: sekolah → guru → siswa → orang tua → guru.', body: body, size: 'wide' };
  };

  /* ---------- global actions ---------- */
  Object.assign(NQ.actions, {
    enterRole(ds) { NQ.state.session = { role: ds.role, id: NQ.DEFAULT_PERSONA[ds.role] }; NQ.state.ui = {}; NQ.go('home'); },
    openSwitcher() { NQ.openModal({ type: 'switcher' }); },
    openGuide() { NQ.openModal({ type: 'guide' }); },
    setPersona(ds) { NQ.state.session = { role: ds.role, id: ds.id }; NQ.state.ui = {}; NQ.go('home'); },
    guideGo(ds) {
      const s = GUIDE[Number(ds.g)].steps[Number(ds.s)];
      NQ.state.session = { role: s[1], id: s[2] };
      const params = Object.assign({}, s[4] || {});
      NQ.state.ui = {};
      if (params.phase) NQ.state.ui.phase = params.phase;
      if (params.tab) NQ.state.ui.profileTab = params.tab;
      NQ.go(s[3], params);
    },
    goLanding() { NQ.state.session = { role: null, id: null }; NQ.state.ui = {}; saveSession(); NQ.render(); window.scrollTo(0, 0); },
    nav(ds) { NQ.go(ds.page, ds.sid ? { sid: ds.sid } : ds.id ? { id: ds.id } : {}); },
    closeModal() { NQ.closeModal(); },
    toggleNav() { NQ.state.ui.navOpen = !NQ.state.ui.navOpen; NQ.render(); },
    askReset() { NQ.openModal({ type: 'reset' }); },
    doReset() { NQ.store.reset(); NQ.state.ui = {}; NQ.toast('Data demo dikembalikan ke kondisi awal.'); NQ.go(NQ.state.session.role ? 'home' : 'home'); },
    lpJump(ds) { const el = document.getElementById(ds.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    lpTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); },
    lpPhase(ds) { NQ.state.ui.bpPhase = ds.v; NQ.render(); }
  });
  Object.assign(NQ.actions, NQ.player.actions);

  NQ.inputs.filterRows = function (el) {
    const q = el.value.trim().toLowerCase();
    document.querySelectorAll(el.dataset.target).forEach((r) => { r.hidden = q && (r.dataset.search || '').toLowerCase().indexOf(q) < 0; });
  };

  /* ---------- event delegation ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.matches && e.target.matches('[data-backdrop]')) { NQ.closeModal(); return; }
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = NQ.actions[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    fn(el.dataset, el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.dataset && f.dataset.form && NQ.forms[f.dataset.form]) { e.preventDefault(); NQ.forms[f.dataset.form](new FormData(f), f); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.input && NQ.inputs[el.dataset.input]) NQ.inputs[el.dataset.input](el, e);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.change && NQ.inputs[el.dataset.change]) NQ.inputs[el.dataset.change](el, e);
    const lab = el.closest && el.closest('label.check');
    if (lab && el.type === 'checkbox') lab.classList.toggle('on', el.checked);
    if (lab && el.type === 'radio') { document.querySelectorAll('input[name="' + el.name + '"]').forEach((r) => { const l = r.closest('label.check'); if (l) l.classList.toggle('on', r.checked); }); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (NQ.state.ui.modal) NQ.closeModal();
      else if (NQ.state.ui.navOpen) { NQ.state.ui.navOpen = false; NQ.render(); }
    }
    const tr = e.target.closest && e.target.closest('.nl-track');
    if (tr && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const p = NQ.state.ui.player;
      if (!p || tr.dataset.locked) return;
      const step = Number(tr.dataset.step);
      const cur = p.cur.value == null ? (Number(tr.dataset.min) + Number(tr.dataset.max)) / 2 : p.cur.value;
      NQ.player.nlApply(tr, Math.round((cur + (e.key === 'ArrowRight' ? step : -step)) / step) * step);
    }
  });
  let dragTrack = null;
  document.addEventListener('pointerdown', (e) => {
    const tr = e.target.closest && e.target.closest('.nl-track');
    if (!tr || tr.dataset.locked) return;
    dragTrack = tr;
    try { tr.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    NQ.player.nlSet(tr, e.clientX);
  });
  document.addEventListener('pointermove', (e) => { if (dragTrack) NQ.player.nlSet(dragTrack, e.clientX); });
  document.addEventListener('pointerup', () => { dragTrack = null; });
  document.addEventListener('pointercancel', () => { dragTrack = null; });

  /* ---------- boot ---------- */
  function boot() {
    NQ.store.load();
    loadSession();
    if (NQ.state.session.role && !NQ.persona()) NQ.state.session = { role: null, id: null };
    NQ.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
