/* NUMERIQ — Teacher / GPK dashboard */
(function () {
  const NQ = window.NQ;
  const E = NQ.E, I = NQ.icon, esc = NQ.esc;
  const D = () => NQ.store.data;
  const T = (NQ.views.teacher = {});
  const ui = () => NQ.state.ui;
  const me = () => E.teacher(NQ.state.session.id);
  const mine = () => E.studentsOf(me().id);
  const owns = (sid) => { const s = E.student(sid); return !!s && s.teacherId === me().id; };
  const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const errLabel = (code) => (NQ.ERRORS[code] ? NQ.ERRORS[code].label : code);
  const stDot = (status) => '<span class="status-dot" style="background:' + NQ.toneColor[NQ.STATUS[status].tone] + '"></span>';
  const who = (s, sub) => '<div class="who">' + NQ.avatar(s.name, s.av, 34) + '<div><b>' + esc(s.name) + '</b><small>' + (sub || 'Kelas ' + s.cls + ' · Fase ' + s.phase) + '</small></div></div>';

  function asmStatus(s) {
    const pend = E.pendingAssessments(s.id);
    const done = E.doneAssessments(s.id);
    if (!done.length && pend.length) return NQ.badge('Belum asesmen', 'warn', 'clock');
    if (pend.length) return NQ.badge('Asesmen baru menunggu', 'info', 'clipboard');
    if (done.length) return NQ.badge('Selesai ' + NQ.fmtDate(done[done.length - 1].done[s.id]), 'ok', 'check');
    return NQ.badge('Belum ditugaskan', 'mut');
  }

  /* ================= HOME ================= */
  T.home = function () {
    const t = me(), ss = mine();
    const profiles = ss.map((s) => E.profile(s.id));
    const asms = D().assessments.filter((a) => a.students.some(owns));
    let assigned = 0, done = 0;
    asms.forEach((a) => a.students.forEach((sid) => { if (owns(sid)) { assigned++; if (a.done[sid]) done++; } }));
    const toReview = profiles.flatMap((p) => p.toReview);
    const asg = D().assignments.filter((a) => owns(a.sid));
    const running = asg.filter((a) => a.status !== 'completed');
    const g = E.groups(t.id);
    const phases = [...new Set(ss.map((s) => s.phase))].sort();

    const stats = '<div class="stats">' +
      NQ.stat('Siswa didampingi', ss.length, 'Fase ' + phases.join(', '), 'users', 'p') +
      NQ.stat('Asesmen selesai', done + '<small> / ' + assigned + '</small>', assigned - done ? (assigned - done) + ' masih menunggu dikerjakan' : 'Semua sudah dikerjakan', 'clipboard', 'info') +
      NQ.stat('Pola kesalahan perlu ditinjau', toReview.length, 'Pola berulang yang belum dikonfirmasi', 'search', 'warn') +
      NQ.stat('Remediasi berjalan', running.length, asg.filter((a) => a.status === 'completed').length + ' modul sudah selesai', 'target', 'ok') + '</div>';

    const reviewList = toReview.length ? toReview.slice(0, 6).map((r) => {
      const s = E.student(r.sid);
      return '<div class="mini-item">' + NQ.avatar(s.name, s.av, 34) + '<div class="mi-b"><b>' + esc(s.nick) + ' · ' + esc(NQ.KCS[r.kcId].name) + '</b><small><span class="code">' + r.code + '</span> ' + esc(errLabel(r.code)) + ' · ' + r.count + ' bukti</small></div>' + NQ.btn('Tinjau', 'openProfile', { cls: 'btn-s btn-sm', data: { sid: r.sid, tab: 'patterns' } }) + '</div>';
    }).join('') : NQ.empty('check2', 'Semua bukti sudah ditinjau', 'Tidak ada pola berulang yang menunggu konfirmasi.');

    const rows = profiles.map((p) => {
      const s = p.s;
      const kcN = p.kcs.length, m = p.counts.mastered || 0;
      const needs = p.needs.map((k) => '<span class="bdg t-warn">' + esc(k.kc.name) + '</span>').join(' ');
      return '<tr class="click" data-act="openProfile" data-sid="' + s.id + '"><td>' + who(s) + '</td><td>' + NQ.phaseBadge(s.phase) + '</td><td style="min-width:150px">' + (p.assessed ? '<div class="row" style="gap:8px;flex-wrap:nowrap">' + NQ.pbar(m / kcN, 'var(--ok)', 7) + '<b class="num small">' + m + '/' + kcN + '</b></div>' : '<span class="muted small">Belum ada data</span>') + '</td><td><div class="row" style="gap:6px">' + (needs || (p.assessed ? '<span class="muted small">—</span>' : asmStatus(s))) + '</div></td><td class="small muted">' + NQ.fmtDate(s.lastActive) + '</td></tr>';
    }).join('');

    const clusters = g.clusters.filter((c) => c.members.length);
    const groupList = clusters.length ? clusters.map((c) => '<button class="mini-item" style="width:100%;text-align:left" data-act="openCluster" data-kc="' + c.key + '"><span class="dom-no" style="--dc:' + NQ.DOMAINS[c.domain].color + ';--dl:' + NQ.DOMAINS[c.domain].light + '">' + NQ.DOMAINS[c.domain].no + '</span><div class="mi-b"><b>' + esc(c.kc.name) + '</b><small>Fase ' + c.phase + ' · ' + c.members.map((m) => E.student(m.sid).nick).join(', ') + '</small></div>' + I('chevR', 16) + '</button>').join('') : NQ.empty('layers', 'Belum ada kelompok', 'Kelompok terbentuk setelah siswa mengerjakan asesmen.');

    const runList = running.length ? running.map((a) => {
      const s = E.student(a.sid), m = NQ.MOD[a.moduleId];
      return '<div class="mini-item">' + NQ.avatar(s.name, s.av, 30) + '<div class="mi-b"><b>' + esc(m.name) + '</b><small>' + esc(s.nick) + ' · tenggat ' + NQ.fmtDate(a.due) + '</small></div>' + NQ.badge('Belum dikerjakan', 'mut') + '</div>';
    }).join('') : NQ.empty('target', 'Tidak ada remediasi berjalan', 'Tugaskan modul dari halaman Kelompok Adaptif atau Pustaka Modul.');

    return NQ.welcome('Selamat datang, ' + esc(t.short), esc(t.role) + ' · ' + esc(NQ.SCHOOL.name) + '. Ringkasan di bawah hanya memuat siswa yang Anda dampingi.', NQ.btn('Buat asesmen', 'openCreateAsm', { cls: 'btn-s', icon: 'plus' }) + NQ.btn('Kelompok adaptif', 'nav', { cls: 'btn-p', icon: 'layers', data: { page: 'groups' } }), t.id === 't1' ? 'scene-guru-data' : 'scene-belajar-bersama', 'Ilustrasi guru dan siswa') +
      stats +
      '<div class="grid g-main"><div class="stack">' +
      '<div class="card"><div class="card-h"><div><h3>' + I('search', 18) + 'Bukti pola kesalahan perlu ditinjau</h3><p>Pola berulang (kode sama ≥ 2 kali pada KC yang sama) yang belum Anda konfirmasi.</p></div></div><div class="card-b" style="padding-top:8px">' + reviewList + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('trend', 18) + 'Ringkasan perkembangan siswa</h3><p>Kompetensi dikuasai = estimasi P(L) ≥ 0,85 dengan minimal 3 bukti.</p></div>' + NQ.btn('Semua siswa', 'nav', { cls: 'btn-g btn-sm', iconR: 'arrowR', data: { page: 'students' } }) + '</div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Siswa</th><th>Fase</th><th>Dikuasai</th><th>Perlu penguatan</th><th>Aktif</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '</div><div class="stack">' +
      '<div class="card"><div class="card-h"><div><h3>' + I('layers', 18) + 'Kelompok belajar</h3><p>Berdasarkan KC & pola kesalahan, per fase.</p></div></div><div class="card-b" style="padding-top:8px">' + groupList + '</div><div class="card-f"><button class="linkbtn" data-act="nav" data-page="groups">Buka Kelompok Adaptif' + I('arrowR', 15) + '</button></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('target', 18) + 'Remediasi berjalan</h3></div></div><div class="card-b" style="padding-top:8px">' + runList + '</div></div>' +
      NQ.notice('<b>Estimasi bukan diagnosis.</b> Angka penguasaan adalah informasi pendukung keputusan Anda dan tidak menunjukkan tingkat keparahan diskalkulia.', 'p', 'shield') +
      '</div></div>';
  };

  /* ================= STUDENTS ================= */
  T.students = function () {
    const ss = mine();
    const ph = ui().phase || 'all';
    const list = ss.filter((s) => ph === 'all' || s.phase === ph).sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name));
    const chips = NQ.chips([{ id: 'all', label: 'Semua', count: ss.length }].concat(['A', 'B', 'C'].map((p) => ({ id: p, label: 'Fase ' + p, count: ss.filter((s) => s.phase === p).length }))), ph, 'setPhase');
    const rows = list.map((s) => {
      const p = E.profile(s.id);
      const doms = NQ.DOMAIN_ORDER.filter((d) => (p.byDomain[d].counts.needs || 0) > 0).map((d) => NQ.domainTag(d, true)).join('<br>');
      const kcN = p.kcs.length, m = p.counts.mastered || 0;
      return '<tr class="click rowsel" data-search="' + esc(s.name + ' ' + s.cls) + '" data-act="openProfile" data-sid="' + s.id + '"><td>' + who(s) + '</td><td>' + NQ.phaseBadge(s.phase) + '<div class="small muted" style="margin-top:4px">' + NQ.PHASES[s.phase].grades + '</div></td><td>' + asmStatus(s) + '</td><td style="min-width:200px">' + (doms || '<span class="muted small">' + (p.assessed ? 'Tidak ada domain dengan KC perlu penguatan' : '—') + '</span>') + '</td><td style="min-width:140px">' + (p.assessed ? '<div class="row" style="gap:8px;flex-wrap:nowrap">' + NQ.pbar(m / kcN, 'var(--ok)', 7) + '<b class="num small">' + m + '/' + kcN + '</b></div>' : '<span class="muted small">—</span>') + '</td><td>' + (p.toReview.length ? NQ.badge(p.toReview.length + ' pola', 'warn') : '<span class="muted small">—</span>') + '</td><td>' + I('chevR', 18) + '</td></tr>';
    }).join('');
    return NQ.pageHead('Siswa saya', 'Daftar siswa yang menjadi tanggung jawab ' + esc(me().short) + '. Buka profil untuk melihat Individual Learning Profile.', NQ.btn('Buat asesmen', 'openCreateAsm', { cls: 'btn-p', icon: 'plus' })) +
      '<div class="row between">' + chips + '<label class="search">' + I('search', 17) + '<input class="inp" id="student-search" placeholder="Cari nama atau kelas" data-input="filterRows" data-target=".rowsel" aria-label="Cari siswa"></label></div>' +
      '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Siswa</th><th>Fase</th><th>Status asesmen</th><th>Domain dengan kebutuhan</th><th>KC dikuasai</th><th>Bukti ditinjau</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="7">' + NQ.empty('users', 'Tidak ada siswa', 'Tidak ada siswa pada fase ini.') + '</td></tr>') + '</tbody></table></div></div>' +
      NQ.notice('Siswa yang tidak berada di bawah pendampingan Anda tidak ditampilkan. Penugasan siswa diatur oleh Admin Sekolah.', 'mut', 'lock');
  };

  /* ================= PROFILE ================= */
  T.profile = function (params) {
    const sid = params.sid;
    if (!owns(sid)) return NQ.empty('lock', 'Akses dibatasi', 'Profil ini hanya dapat dibuka oleh guru pendamping siswa tersebut.', NQ.btn('Kembali', 'nav', { data: { page: 'students' } }));
    const p = E.profile(sid), s = p.s;
    const tab = ui().profileTab || 'summary';
    const guardian = s.guardianStatus === 'linked' ? NQ.badge('Wali terhubung', 'ok', 'link') : NQ.badge('Wali belum terhubung', 'mut', 'link');
    const head = '<button class="back" data-act="nav" data-page="students">' + I('arrowL', 16) + 'Semua siswa</button>' +
      '<div class="card"><div class="profile-h">' + NQ.avatar(s.name, s.av, 60) + '<div style="min-width:0"><div class="row"><h1>' + esc(s.name) + '</h1>' + NQ.phaseBadge(s.phase) + '</div><div class="profile-meta"><span>' + I('school', 15) + 'Kelas ' + s.cls + ' · ' + NQ.PHASES[s.phase].grades + '</span><span>' + I('cap', 15) + esc(me().short) + '</span><span>' + I('clock', 15) + 'Aktif ' + NQ.fmtDate(s.lastActive) + '</span>' + guardian + '</div></div><div class="profile-a">' + NQ.btn('Asesmen baru', 'openCreateAsm', { cls: 'btn-s', icon: 'clipboard', data: { sid: sid } }) + NQ.btn('Tugaskan modul', 'openAssign', { cls: 'btn-p', icon: 'send', data: { sid: sid } }) + '</div></div>' +
      '<div style="padding:0 22px">' + NQ.tabs([
        { id: 'summary', label: 'Ringkasan', icon: 'grid' },
        { id: 'kc', label: 'Kompetensi & BKT', icon: 'trend' },
        { id: 'patterns', label: 'Pola kesalahan', icon: 'search', count: p.kcs.reduce((a, k) => a + k.patterns.length, 0) },
        { id: 'history', label: 'Riwayat', icon: 'clock' },
        { id: 'recs', label: 'Rekomendasi', icon: 'bulb', count: p.needs.length }
      ], tab, 'profTab') + '</div></div>';
    if (!p.assessed) {
      return head + NQ.empty('clipboard', 'Belum ada data asesmen', esc(s.nick) + ' belum mengerjakan asesmen. Profil akan terisi otomatis setelah asesmen pertama selesai.', NQ.btn('Lihat asesmen', 'nav', { cls: 'btn-p', data: { page: 'assessments' } }));
    }
    let body = '';
    if (tab === 'summary') body = profSummary(p);
    if (tab === 'kc') body = profKC(p);
    if (tab === 'patterns') body = profPatterns(p);
    if (tab === 'history') body = profHistory(p);
    if (tab === 'recs') body = profRecs(p);
    return head + body;
  };

  function profSummary(p) {
    const s = p.s;
    const dom = NQ.DOMAIN_ORDER.map((d) => {
      const dm = NQ.DOMAINS[d], b = p.byDomain[d];
      return '<div class="dom-card"><div class="dom-h"><span class="dom-no" style="--dc:' + dm.color + ';--dl:' + dm.light + '">' + dm.no + '</span><div><b>' + dm.name + '</b><small>Estimasi rata-rata ' + (b.avg == null ? '—' : NQ.dec(b.avg)) + '</small></div></div>' + NQ.pbar(b.avg || 0, dm.color, 7) +
        '<div>' + b.list.map((k) => '<div class="kc-row" style="grid-template-columns:minmax(0,1fr) auto"><span class="row" style="gap:8px;flex-wrap:nowrap">' + stDot(k.status) + '<span class="small">' + esc(k.kc.name) + '</span></span><span class="small num muted">' + (k.n ? NQ.dec(k.L) : '—') + '</span></div>').join('') + '</div></div>';
    }).join('');
    const mastered = p.kcs.filter((k) => k.status === 'mastered');
    const weak = p.kcs.filter((k) => k.status === 'needs' || k.status === 'insufficient' || k.status === 'developing').sort((a, b) => ({ needs: 0, insufficient: 1, developing: 2 }[a.status] - { needs: 0, insufficient: 1, developing: 2 }[b.status]));
    const chartKcs = p.kcs.filter((k) => k.status !== 'mastered' && k.n > 0);
    const cur = ui().chartKc && p.kcs.find((k) => k.id === ui().chartKc) ? ui().chartKc : (chartKcs[0] || p.kcs[0]).id;
    const ck = p.kcs.find((k) => k.id === cur);
    const chartChips = NQ.chips(p.kcs.filter((k) => k.n > 0).sort((a, b) => a.L - b.L).slice(0, 6).map((k) => ({ id: k.id, label: k.kc.name })), cur, 'profChart');
    return '<div class="grid g4">' + dom + '</div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><h3>' + I('check2', 18) + 'Sudah dikuasai <span class="bdg t-ok">' + mastered.length + '</span></h3></div><div class="card-b">' + (mastered.length ? mastered.map((k) => '<div class="kc-row"><div><b>' + esc(k.kc.name) + '</b><small>' + esc(k.kc.idn) + ' · ' + k.n + ' bukti</small></div>' + NQ.masteryBar(k) + '</div>').join('') : '<p class="muted">Belum ada KC yang mencapai ambang dikuasai.</p>') + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>' + I('target', 18) + 'Masih membutuhkan penguatan</h3></div><div class="card-b">' + (weak.length ? weak.map((k) => '<div class="kc-row"><div><b>' + esc(k.kc.name) + '</b><small>' + NQ.STATUS[k.status].t + ' · ' + k.n + ' bukti' + (k.patterns.length ? ' · ' + k.patterns.map((x) => x.eff).join(', ') : '') + '</small></div>' + NQ.masteryBar(k) + '</div>').join('') : '<p class="muted">Semua KC sudah dikuasai.</p>') + '</div></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('trend', 18) + 'Perkembangan penguasaan kompetensi</h3><p>Estimasi P(L) setelah setiap bukti untuk ' + esc(ck.kc.name) + ' (' + ck.id + ').</p></div>' + NQ.btn('Inspeksi BKT', 'openBkt', { cls: 'btn-s btn-sm', icon: 'sliders', data: { sid: s.id, kc: ck.id } }) + '</div><div class="card-b">' + chartChips + '<div style="margin-top:14px">' + NQ.masteryChart([{ vals: ck.series, obs: ck.obs, color: 'var(--p)', label: ck.kc.name }]) + '</div></div></div>' +
      NQ.notice('Profil ini menampilkan kebutuhan belajar dan estimasi penguasaan kompetensi sebagai bahan pertimbangan guru. Profil ini <b>bukan</b> skor diagnosis atau tingkat keparahan diskalkulia.', 'p', 'shield');
  }

  function profKC(p) {
    const rows = p.kcs.map((k) => '<tr><td><span class="code">' + k.id + '</span></td><td><b style="font-weight:600">' + esc(k.kc.name) + '</b><div class="small muted">' + esc(k.kc.idn) + '</div></td><td>' + NQ.domainTag(k.kc.domain, true) + '</td><td class="num">' + (k.n ? k.correct + '/' + k.n : '0') + '</td><td style="min-width:150px">' + NQ.masteryBar(k) + '</td><td>' + NQ.stBadge(k.status) + '</td><td>' + (k.patterns.length ? k.patterns.map((x) => '<span class="code" title="' + esc(errLabel(x.eff)) + '">' + x.eff + ' ×' + x.count + '</span>').join(' ') : '<span class="muted small">—</span>') + '</td><td>' + (k.n ? NQ.btn('Inspeksi', 'openBkt', { cls: 'btn-g btn-sm', icon: 'sliders', data: { sid: p.s.id, kc: k.id } }) : '') + '</td></tr>').join('');
    return '<div class="card"><div class="card-h"><div><h3>Estimasi penguasaan per Knowledge Component</h3><p>Parameter BKT: P(L0) ' + NQ.dec(E.BKT.L0) + ' · P(T) ' + NQ.dec(E.BKT.T) + ' · P(G) ' + NQ.dec(E.BKT.G) + ' · P(S) ' + NQ.dec(E.BKT.S) + '. Garis hijau tipis menandai ambang dikuasai 0,85.</p></div></div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>KC</th><th>Kompetensi</th><th>Domain</th><th>Bukti</th><th>Estimasi P(L)</th><th>Status</th><th>Kode pola</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="grid g3">' + NQ.notice('<b>Dikuasai</b>: P(L) ≥ 0,85 dengan ≥ 3 bukti.', 'ok', 'check2') + NQ.notice('<b>Perlu Penguatan</b>: P(L) &lt; 0,60 dengan ≥ 3 bukti.', 'warn', 'target') + NQ.notice('<b>Evidence Belum Cukup</b>: kurang dari 3 bukti; status tidak dipakai untuk pengelompokan.', 'mut', 'info') + '</div>';
  }

  function patternCard(sid, k, x) {
    const flagged = x.level === 'pattern';
    const rv = x.review;
    const rvBadge = rv === 'confirmed' ? NQ.badge('Dikonfirmasi guru', 'ok', 'check') : rv === 'rejected' ? NQ.badge('Ditolak guru', 'mut', 'x') : rv === 'corrected' ? NQ.badge('Dikoreksi → ' + x.eff, 'info', 'edit') : NQ.badge(flagged ? 'Menunggu tinjauan' : 'Indikasi tunggal', flagged ? 'warn' : 'mut');
    const actions = rv === 'pending'
      ? NQ.btn('Konfirmasi', 'review', { cls: 'btn-ok btn-sm', icon: 'check', data: { sid: sid, kc: k.id, code: x.code, st: 'confirmed' } }) + NQ.btn('Koreksi kode', 'openCorrect', { cls: 'btn-s btn-sm', icon: 'edit', data: { sid: sid, kc: k.id, code: x.code } }) + NQ.btn('Tolak dugaan', 'review', { cls: 'btn-danger btn-sm', icon: 'x', data: { sid: sid, kc: k.id, code: x.code, st: 'rejected' } })
      : NQ.btn('Batalkan tinjauan', 'review', { cls: 'btn-g btn-sm', icon: 'refresh', data: { sid: sid, kc: k.id, code: x.code, st: 'pending' } });
    return '<div class="pat' + (flagged && rv === 'pending' ? ' flag' : '') + '"><div class="pat-h"><div><b><span class="code">' + x.eff + '</span> ' + esc(errLabel(x.eff)) + '</b><p>' + esc(NQ.ERRORS[x.eff] ? NQ.ERRORS[x.eff].desc : '') + '</p></div><div class="row">' + NQ.badge(x.count + ' bukti', flagged ? 'warn' : 'mut') + rvBadge + '</div></div>' +
      '<ul class="evid">' + x.items.map((e) => '<li><span class="d">' + NQ.fmtDate(e.d) + '</span><span class="q">' + esc(e.q) + '<br><b>Jawaban siswa: ' + esc(e.a) + '</b>' + (e.key ? ' · <span class="muted">kunci: ' + esc(e.key) + '</span>' : '') + '</span><span class="code">' + e.e + '</span></li>').join('') + '</ul>' +
      '<div class="row">' + actions + (!flagged ? '<span class="small muted">Satu kesalahan tidak dijadikan dasar pengelompokan.</span>' : '') + '</div></div>';
  }

  function profPatterns(p) {
    const ks = p.kcs.filter((k) => k.patterns.length);
    if (!ks.length) return NQ.empty('check2', 'Tidak ada pola kesalahan', 'Belum ada jawaban keliru yang membawa kode pola kesalahan.');
    return NQ.notice('<b>Aturan rule-based:</b> sebuah kode kesalahan dianggap <b>pola berulang</b> bila muncul ≥ 2 kali pada KC yang sama. Anda dapat mengonfirmasi, mengoreksi, atau menolak setiap dugaan. Pola yang ditolak tidak dipakai untuk pengelompokan.', 'p', 'info') +
      ks.map((k) => '<div class="card"><div class="card-h"><div><h3><span class="code">' + k.id + '</span>' + esc(k.kc.name) + '</h3><p>' + NQ.DOMAINS[k.kc.domain].name + ' · estimasi ' + NQ.dec(k.L) + ' · ' + NQ.STATUS[k.status].t + '</p></div>' + NQ.btn('Inspeksi BKT', 'openBkt', { cls: 'btn-g btn-sm', icon: 'sliders', data: { sid: p.s.id, kc: k.id } }) + '</div><div class="card-b stack">' + k.patterns.map((x) => patternCard(p.s.id, k, x)).join('') + '</div></div>').join('');
  }

  function histItem(h) {
    const ic = { assessment: ['clipboard', 't-info'], module: ['puzzle', 't-ok'], practice: ['pulse', 't-p'], free: ['star', 't-mut'] }[h.type];
    const ok = h.evs.filter((e) => e.c).length;
    return '<div class="hist-i"><span class="hist-ic ' + ic[1] + '">' + I(ic[0], 18) + '</span><div class="hist-b"><div class="row between"><b>' + esc(h.title) + '</b><small>' + NQ.fmtDate(h.d) + '</small></div><small>' + (h.evs.length ? h.evs.length + ' respons · ' + ok + ' sesuai kunci' : 'Latihan bebas, tidak dihitung sebagai bukti') + '</small>' +
      (h.evs.length ? '<div class="hist-items">' + h.evs.slice(0, 10).map((e) => '<span class="ans ' + (e.c ? 'ok' : 'no') + '" title="' + esc(e.q + ' → ' + e.a) + '">' + I(e.c ? 'check' : 'x', 14) + '<span class="code" style="background:none;padding:0">' + e.kc + '</span>' + (e.e ? ' ' + e.e : '') + '</span>').join('') + (h.evs.length > 10 ? '<span class="ans">+' + (h.evs.length - 10) + '</span>' : '') + '</div>' : '') + '</div></div>';
  }
  function profHistory(p) {
    const h = E.history(p.s.id);
    return '<div class="card"><div class="card-h"><div><h3>Riwayat pengerjaan</h3><p>Asesmen, latihan kelas, dan modul yang pernah dikerjakan. Arahkan kursor ke sebuah respons untuk melihat soal dan jawabannya.</p></div></div><div class="card-b"><div class="hist">' + h.map(histItem).join('') + '</div></div></div>';
  }

  function profRecs(p) {
    const s = p.s;
    const asg = E.assignmentsOf(s.id);
    const recs = p.needs.map((k) => {
      const strong = k.patterns.filter((x) => x.level === 'pattern' && x.review !== 'rejected');
      const m = E.moduleFor(k.id, strong[0] ? strong[0].eff : null);
      const active = m && asg.find((a) => a.moduleId === m.id && a.status !== 'completed');
      const reason = 'Estimasi ' + NQ.dec(k.L) + ' dari ' + k.n + ' bukti' + (strong.length ? ' · pola ' + strong.map((x) => x.eff + ' ×' + x.count).join(', ') : ' · belum ada pola berulang');
      return '<div class="mod-c"><div class="mod-meta">' + NQ.domainTag(k.kc.domain) + '<span class="code">' + k.id + '</span></div><h4>' + esc(k.kc.name) + '</h4><p><b>Alasan rekomendasi:</b> ' + esc(reason) + '</p>' +
        (m ? '<div class="notice t-p" style="padding:12px">' + I('puzzle', 18) + '<div><b>' + esc(m.name) + '</b>' + (m.prereq ? ' ' + NQ.badge('Prasyarat ' + m.prereq, 'info') : '') + '<br><span class="small">' + esc(m.goal) + '</span></div></div>' : '<p class="muted">Belum ada modul untuk KC ini.</p>') +
        '<div class="row">' + (m && !m.draft ? (active ? NQ.badge('Sudah ditugaskan · ' + NQ.fmtDate(active.date), 'ok', 'check') : NQ.btn('Tugaskan', 'openAssign', { cls: 'btn-p btn-sm', icon: 'send', data: { sid: s.id, mod: m.id } })) + NQ.btn('Pratinjau', 'previewModule', { cls: 'btn-s btn-sm', icon: 'play', data: { mod: m.id } }) : '') + '</div></div>';
    }).join('');
    const asgRows = asg.map((a) => {
      const m = NQ.MOD[a.moduleId];
      return '<tr><td><b style="font-weight:600">' + esc(m.name) + '</b><div class="small muted">' + m.kc + ' · ' + NQ.LEVELS[a.level - 1].name + '</div></td><td class="small">' + NQ.fmtDate(a.date) + '</td><td>' + (a.status === 'completed' ? NQ.badge('Selesai', 'ok', 'check') : NQ.badge('Belum dikerjakan', 'mut')) + '</td><td class="small num">' + (a.result ? a.result.score + '/' + a.result.total + ' tepat di percobaan pertama · estimasi ' + NQ.dec(a.result.before) + ' → <b>' + NQ.dec(a.result.after) + '</b>' : '—') + '</td></tr>';
    }).join('');
    const notes = (D().notes[s.id] || []).slice().reverse();
    return '<div class="grid g3">' + (recs || '<div class="card card-b">' + NQ.empty('check2', 'Tidak ada KC yang perlu penguatan', 'Lanjutkan pemantauan rutin.') + '</div>') + '</div>' +
      '<div class="card"><div class="card-h"><h3>Modul yang ditugaskan</h3></div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Modul</th><th>Ditugaskan</th><th>Status</th><th>Hasil</th></tr></thead><tbody>' + (asgRows || '<tr><td colspan="4" class="muted">Belum ada modul yang ditugaskan.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('heart', 18) + 'Catatan untuk wali</h3><p>Catatan ini tampil di laporan orang tua. Gunakan bahasa yang sederhana dan suportif.</p></div></div><div class="card-b stack"><form data-form="addNote" class="stack s8"><input type="hidden" name="sid" value="' + s.id + '"><textarea class="inp" id="note-text" name="text" required placeholder="Contoh: Di rumah, ajak ' + esc(s.nick) + ' menyusun uang mainan Rp1.000, Rp100, dan Rp10."></textarea><div>' + NQ.btn('Simpan catatan', null, { cls: 'btn-p btn-sm', type: 'submit', icon: 'send' }) + '</div></form>' +
      notes.map((n) => '<div class="mini-item"><span class="hist-ic t-p">' + I('edit', 16) + '</span><div class="mi-b"><b style="font-weight:500">' + esc(n.text) + '</b><small>' + esc(E.teacher(n.by).short) + ' · ' + NQ.fmtDate(n.date) + '</small></div></div>').join('') + '</div></div>';
  }

  /* ================= ASSESSMENTS ================= */
  T.assessments = function () {
    const asms = D().assessments.filter((a) => a.students.some(owns)).slice().reverse();
    const cards = asms.map((a) => {
      const sids = a.students.filter(owns);
      const done = sids.filter((x) => a.done[x]).length;
      return '<div class="card"><div class="card-b stack" style="gap:12px"><div class="row between"><div class="row">' + NQ.phaseBadge(a.phase) + NQ.badge(done === sids.length ? 'Selesai' : 'Berjalan', done === sids.length ? 'ok' : 'info') + '</div><small class="muted">Dibuat ' + NQ.fmtDate(a.created) + ' · ' + (a.by === 'school' ? 'Tim asesmen sekolah' : esc(E.teacher(a.by) ? E.teacher(a.by).short : '')) + '</small></div><div><h3 style="font-size:16.5px">' + esc(a.title) + '</h3><p class="muted small" style="margin-top:4px">4 domain numerasi · ' + NQ.PHASES[a.phase].grades + ' · tenggat ' + NQ.fmtDate(a.due) + '</p></div>' +
        '<div class="row" style="flex-wrap:nowrap">' + NQ.pbar(sids.length ? done / sids.length : 0, 'var(--p)', 8) + '<b class="num small" style="white-space:nowrap">' + done + '/' + sids.length + ' siswa</b></div><div class="row"><div class="members">' + sids.map((x) => { const s = E.student(x); return '<span class="mem">' + NQ.avatar(s.name, s.av, 22) + esc(s.nick) + (a.done[x] ? I('check', 13) : '') + '</span>'; }).join('') + '</div></div>' +
        '<div class="row">' + NQ.btn('Lihat hasil', 'nav', { cls: 'btn-s btn-sm', iconR: 'arrowR', data: { page: 'assessment', id: a.id } }) + '</div></div></div>';
    }).join('');
    const ph = ui().bpPhaseT || 'A';
    const bank = NQ.ITEMBANK[ph];
    return NQ.pageHead('Asesmen', 'Buat asesmen sesuai fase, tugaskan ke siswa, lalu tinjau jawaban, pola kesalahan, dan estimasi KC.', NQ.btn('Buat asesmen', 'openCreateAsm', { cls: 'btn-p', icon: 'plus' })) +
      '<div class="grid g2">' + cards + '</div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('book', 18) + 'Bank soal demo per fase</h3><p>Versi demo memuat 8 butir per fase (2 per domain). Setiap pilihan keliru membawa kode pola kesalahan.</p></div>' + NQ.chips(['A', 'B', 'C'].map((x) => ({ id: x, label: 'Fase ' + x })), ph, 'setBankPhase') + '</div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Butir</th><th>KC</th><th>Soal</th><th>Pilihan & kode</th></tr></thead><tbody>' +
      bank.map((it) => '<tr><td class="mono">' + it.id + '</td><td><span class="code">' + it.kc + '</span><div class="small muted">' + esc(NQ.KCS[it.kc].name) + '</div></td><td style="min-width:220px">' + esc(it.prompt) + '</td><td style="min-width:240px"><div class="row" style="gap:6px">' + it.options.map((o) => o.c ? NQ.badge(o.t + ' ✓', 'ok') : '<span class="bdg t-mut">' + esc(o.t) + ' · ' + o.e + '</span>').join('') + '</div></td></tr>').join('') + '</tbody></table></div></div>' +
      NQ.notice('Butir soal, kompetensi, dan kode pola kesalahan merupakan draft internal NUMERIQ yang harus divalidasi ahli sebelum digunakan sebagai instrumen.', 'warn', 'alert');
  };

  T.assessment = function (params) {
    const a = D().assessments.find((x) => x.id === params.id);
    if (!a) return NQ.empty('clipboard', 'Asesmen tidak ditemukan', '');
    const sids = a.students.filter(owns);
    const rows = sids.map((sid) => {
      const s = E.student(sid);
      const evs = E.events(sid).filter((e) => e.src === a.id);
      const codes = {};
      evs.forEach((e) => { if (e.e) codes[e.e] = (codes[e.e] || 0) + 1; });
      return '<tr><td>' + who(s) + '</td><td>' + (a.done[sid] ? NQ.badge('Selesai ' + NQ.fmtDate(a.done[sid]), 'ok', 'check') : NQ.badge('Belum dikerjakan', 'warn', 'clock')) + '</td><td class="num">' + (evs.length ? evs.filter((e) => e.c).length + '/' + evs.length : '—') + '</td><td>' + (Object.keys(codes).length ? Object.keys(codes).map((c) => '<span class="code">' + c + (codes[c] > 1 ? ' ×' + codes[c] : '') + '</span>').join(' ') : '<span class="muted small">—</span>') + '</td><td><div class="row">' + (a.done[sid] ? NQ.btn('Lihat jawaban', 'openAnswers', { cls: 'btn-s btn-sm', icon: 'eye', data: { asm: a.id, sid: sid } }) + NQ.btn('Profil', 'openProfile', { cls: 'btn-g btn-sm', data: { sid: sid } }) : '<span class="small muted">Menunggu siswa</span>') + '</div></td></tr>';
    }).join('');
    // KC summary for this assessment
    const kcAgg = {};
    sids.forEach((sid) => E.events(sid).filter((e) => e.src === a.id).forEach((e) => { const k = (kcAgg[e.kc] = kcAgg[e.kc] || { n: 0, c: 0 }); k.n++; if (e.c) k.c++; }));
    const kcRows = Object.keys(kcAgg).sort().map((kc) => '<div class="kc-row"><div><b>' + esc(NQ.KCS[kc].name) + '</b><small>' + kc + ' · ' + kcAgg[kc].c + ' dari ' + kcAgg[kc].n + ' respons sesuai kunci</small></div>' + NQ.pbar(kcAgg[kc].c / kcAgg[kc].n, NQ.DOMAINS[NQ.KCS[kc].domain].color, 7) + '</div>').join('');
    return '<button class="back" data-act="nav" data-page="assessments">' + I('arrowL', 16) + 'Semua asesmen</button>' +
      NQ.pageHead(esc(a.title), NQ.PHASES[a.phase].name + ' · ' + NQ.PHASES[a.phase].grades + ' · dibuat ' + NQ.fmtDate(a.created) + ' · tenggat ' + NQ.fmtDate(a.due)) +
      '<div class="grid g-main"><div class="card"><div class="card-h"><h3>Status siswa</h3></div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Siswa</th><th>Status</th><th>Sesuai kunci</th><th>Kode pola muncul</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>Ringkasan per KC</h3><p>Hanya respons dari asesmen ini.</p></div></div><div class="card-b">' + (kcRows || '<p class="muted">Belum ada respons.</p>') + '</div></div></div>';
  };

  /* ================= GROUPS ================= */
  T.groups = function () {
    const t = me();
    const ph = ui().grpPhase || 'all';
    const g = E.groups(t.id, ph === 'all' ? null : ph);
    const chips = NQ.chips([{ id: 'all', label: 'Semua fase' }, { id: 'A', label: 'Fase A' }, { id: 'B', label: 'Fase B' }, { id: 'C', label: 'Fase C' }], ph, 'setGrpPhase');
    const grid = NQ.DOMAIN_ORDER.map((d) => {
      const dm = NQ.DOMAINS[d];
      const cls = g.clusters.filter((c) => c.domain === d);
      const body = cls.length ? cls.map((c) => {
        const ap = c.approval;
        const status = ap ? (c.newSinceApproval && c.newSinceApproval.length ? NQ.badge('Ada anggota baru', 'warn') : NQ.badge('Disetujui ' + NQ.fmtDate(ap.date), 'ok', 'check')) : NQ.badge('Menunggu tinjauan guru', 'warn');
        return '<button class="cl" data-act="openCluster" data-kc="' + c.key + '"><div class="cl-h"><div><b>' + NQ.phaseBadge(c.phase) + ' ' + esc(c.kc.name) + '</b><small>' + c.key + ' · ' + esc(c.kc.idn) + '</small></div>' + status + '</div>' +
          '<div class="members">' + c.members.map((m) => { const s = E.student(m.sid); return '<span class="mem' + (m.basis === 'manual' ? ' manual' : '') + '">' + NQ.avatar(s.name, s.av, 22) + esc(s.nick) + ' <span class="muted num" style="font-weight:500">' + NQ.dec(m.st.L) + '</span></span>'; }).join('') + (c.members.length ? '' : '<span class="small muted">Tidak ada anggota aktif</span>') + '</div>' +
          (c.changes.length ? '<div class="small" style="color:var(--ok);font-weight:600">' + I('trend', 14) + ' ' + c.changes.map((x) => E.student(x.sid).nick).join(', ') + ' — kebutuhan berubah (' + NQ.STATUS[c.changes[0].st.status].t.toLowerCase() + ')</div>' : '') +
          (c.module ? '<div class="cl-mod">' + I('puzzle', 15) + '<span>Modul: <b>' + esc(c.module.name) + '</b></span></div>' : '') + '</button>';
      }).join('') : '<p class="small muted" style="padding:6px 4px">Belum ada kebutuhan belajar yang membentuk kelompok di domain ini.</p>';
      return '<div class="grp" style="--dc:' + dm.color + ';--dl:' + dm.light + '"><div class="grp-h"><span class="dom-no">' + dm.no + '</span><div><b>' + dm.group + '</b><small>' + cls.reduce((a, c) => a + c.members.length, 0) + ' penempatan · ' + cls.length + ' kelompok KC</small></div></div><div class="grp-b">' + body + '</div></div>';
    }).join('');
    const reviewList = g.review.length ? g.review.map((r) => { const s = E.student(r.sid); return '<div class="mini-item">' + NQ.avatar(s.name, s.av, 32) + '<div class="mi-b"><b>' + esc(s.nick) + ' · ' + esc(r.st.kc.name) + ' ' + NQ.phaseBadge(s.phase) + '</b><small>Estimasi ' + NQ.dec(r.st.L) + ' · ' + r.st.n + ' bukti · ' + esc(r.reason) + '</small></div><div class="row" style="gap:6px">' + NQ.btn('Masukkan', 'grpAdd', { cls: 'btn-s btn-sm', icon: 'plus', data: { kc: r.st.id, sid: r.sid } }) + NQ.btn('Tandai ditinjau', 'grpDismiss', { cls: 'btn-g btn-sm', data: { kc: r.st.id, sid: r.sid } }) + '</div></div>'; }).join('') : '<p class="muted small">Tidak ada.</p>';
    const insuffList = g.insufficient.length ? g.insufficient.map((r) => { const s = E.student(r.sid); const m = E.moduleFor(r.st.id); return '<div class="mini-item">' + NQ.avatar(s.name, s.av, 32) + '<div class="mi-b"><b>' + esc(s.nick) + ' · ' + esc(r.st.kc.name) + ' ' + NQ.phaseBadge(s.phase) + '</b><small>Baru ' + r.st.n + ' bukti (' + r.st.patterns.map((x) => x.eff + ' ×' + x.count).join(', ') + '). Kumpulkan bukti tambahan sebelum memutuskan.</small></div>' + (m && !m.draft ? NQ.btn('Beri latihan', 'openAssign', { cls: 'btn-s btn-sm', data: { sid: r.sid, mod: m.id } }) : '') + '</div>'; }).join('') : '<p class="muted small">Tidak ada.</p>';
    return NQ.pageHead('Adaptive Learning Grouping', 'Siswa dikelompokkan berdasarkan kesamaan Knowledge Component dan bukti pola kesalahan, dipisah per fase agar materi sesuai usia. Kelompok bersifat fleksibel: satu siswa bisa berada di beberapa kelompok.', NQ.btn('Cara kelompok dibentuk', 'openRules', { cls: 'btn-s', icon: 'info' })) +
      chips + '<div class="grp-grid">' + grid + '</div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><div><h3>' + I('user', 18) + 'Perlu Review Guru <span class="bdg t-warn">' + g.review.length + '</span></h3><p>Estimasi rendah, tetapi belum ada pola kesalahan berulang yang mendukung.</p></div></div><div class="card-b" style="padding-top:8px">' + reviewList + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('info', 18) + 'Evidence Belum Cukup <span class="bdg t-mut">' + g.insufficient.length + '</span></h3><p>Kurang dari 3 bukti pada KC. Belum dijadikan dasar pengelompokan.</p></div></div><div class="card-b" style="padding-top:8px">' + insuffList + '</div></div></div>' +
      NQ.notice('Kelompok tidak disusun berdasarkan tingkat keparahan dan tidak memberi label klinis. Siswa dari fase berbeda tidak digabung walaupun nama kompetensinya sama.', 'p', 'shield');
  };

  NQ.modals.rules = function () {
    const rules = [
      ['layers', 'Domain sebagai kelompok besar', 'Empat domain numerasi menjadi payung kelompok.'],
      ['target', 'Kelompok spesifik per KC & fase', 'Anggota satu kelompok punya KC yang sama dan berada di fase yang sama.'],
      ['search', 'Didukung pola berulang', 'Siswa masuk otomatis bila P(L) < 0,60, ≥ 3 bukti, dan ada kode kesalahan ≥ 2 kali yang tidak ditolak guru.'],
      ['info', 'Evidence Belum Cukup', 'KC dengan < 3 bukti tidak dipakai. Sistem menyarankan latihan tambahan.'],
      ['user', 'Perlu Review Guru', 'Estimasi rendah tanpa pola berulang tidak dimasukkan otomatis; guru memutuskan.'],
      ['refresh', 'Diperbarui dari perkembangan', 'Setelah remediasi, anggota yang estimasinya naik ditandai “kebutuhan berubah”.'],
      ['edit', 'Guru dapat mengoreksi', 'Guru dapat menambah, mengeluarkan, atau menyetujui penempatan siswa.'],
      ['shield', 'Tanpa label klinis', 'Kelompok menggambarkan kebutuhan belajar, bukan diagnosis atau tingkat keparahan.']
    ];
    return { title: 'Bagaimana kelompok dibentuk', sub: 'Aturan simulasi yang dipakai pada demo ini.', body: '<div class="rule-list">' + rules.map((r) => '<div class="rule">' + I(r[0], 18) + '<div><b>' + r[1] + '</b><br>' + r[2] + '</div></div>').join('') + '</div>', size: 'mid' };
  };

  NQ.modals.cluster = function (m) {
    const g = E.groups(me().id);
    const c = g.clusters.find((x) => x.key === m.kc) || { key: m.kc, kc: NQ.KCS[m.kc], domain: NQ.KCS[m.kc].domain, phase: NQ.KCS[m.kc].phase, members: [], removed: [], changes: [], module: E.moduleFor(m.kc) };
    const dm = NQ.DOMAINS[c.domain];
    const rows = c.members.map((mm) => {
      const s = E.student(mm.sid);
      return '<tr><td>' + who(s) + '</td><td style="min-width:140px">' + NQ.masteryBar(mm.st) + '</td><td class="num">' + mm.st.n + '</td><td>' + (mm.patterns.length ? mm.patterns.map((x) => '<span class="code" title="' + esc(errLabel(x.eff)) + '">' + x.eff + ' ×' + x.count + '</span>').join(' ') : '<span class="small muted">—</span>') + '</td><td>' + (mm.basis === 'manual' ? NQ.badge('Ditambahkan guru', 'info') : NQ.badge('Rekomendasi sistem', 'p')) + '</td><td>' + NQ.btn('Keluarkan', 'grpRemove', { cls: 'btn-g btn-sm', data: { kc: c.key, sid: mm.sid } }) + '</td></tr>';
    }).join('');
    const evidence = c.members.filter((mm) => mm.patterns.length).map((mm) => {
      const s = E.student(mm.sid);
      return '<div class="pat"><b>' + esc(s.nick) + '</b><ul class="evid">' + mm.patterns.flatMap((x) => x.items).slice(0, 4).map((e) => '<li><span class="d">' + NQ.fmtDate(e.d) + '</span><span class="q">' + esc(e.q) + '<br><b>Jawaban: ' + esc(e.a) + '</b></span><span class="code">' + e.e + '</span></li>').join('') + '</ul></div>';
    }).join('');
    const candidates = mine().filter((s) => s.phase === c.phase && !c.members.find((mm) => mm.sid === s.id) && E.events(s.id).length);
    const addRow = candidates.length ? '<div class="row"><select class="inp" id="cl-add" style="max-width:280px" aria-label="Pilih siswa untuk ditambahkan">' + candidates.map((s) => { const k = E.kcState(s.id, c.key); return '<option value="' + s.id + '">' + esc(s.name) + ' · estimasi ' + NQ.dec(k.L) + '</option>'; }).join('') + '</select>' + NQ.btn('Tambah ke kelompok', 'grpAddSel', { cls: 'btn-s', icon: 'userPlus', data: { kc: c.key } }) + '</div><small class="muted">Hanya siswa Fase ' + c.phase + ' yang dapat ditambahkan agar materi tetap sesuai usia.</small>' : '<small class="muted">Tidak ada siswa Fase ' + c.phase + ' lain yang dapat ditambahkan.</small>';
    const removed = c.removed.length ? '<div><div class="sec-t">Dikeluarkan oleh guru</div><div class="row">' + c.removed.map((mm) => { const s = E.student(mm.sid); return '<span class="mem">' + NQ.avatar(s.name, s.av, 22) + esc(s.nick) + '</span>' + NQ.btn('Kembalikan', 'grpRestore', { cls: 'btn-g btn-sm', data: { kc: c.key, sid: mm.sid } }); }).join('') + '</div></div>' : '';
    const changes = c.changes.length ? NQ.notice('<b>Perubahan kebutuhan belajar.</b> ' + c.changes.map((x) => esc(E.student(x.sid).nick) + ' kini berstatus ' + NQ.STATUS[x.st.status].t + ' (estimasi ' + NQ.dec(x.st.L) + ')').join('; ') + '. Siswa tidak lagi direkomendasikan di kelompok ini.', 'ok', 'trend') : '';
    const mod = c.module;
    const body = '<div class="row">' + NQ.domainTag(c.domain) + NQ.phaseBadge(c.phase) + '<span class="code">' + c.key + '</span>' + (c.approval ? NQ.badge('Disetujui ' + NQ.fmtDate(c.approval.date), 'ok', 'check') : NQ.badge('Belum disetujui', 'warn')) + '</div>' + changes +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Anggota</th><th>Estimasi P(L)</th><th>Bukti</th><th>Pola</th><th>Dasar</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="6" class="muted">Belum ada anggota aktif.</td></tr>') + '</tbody></table></div>' +
      addRow + removed +
      (evidence ? '<div><div class="sec-t">Bukti pembentukan kelompok</div><div class="grid g2">' + evidence + '</div></div>' : '') +
      (mod ? '<div><div class="sec-t">Rekomendasi modul</div><div class="notice t-p">' + I('puzzle', 18) + '<div><b>' + esc(mod.name) + '</b>' + (mod.prereq ? ' ' + NQ.badge('Prasyarat ' + mod.prereq + ', tampilan Fase ' + mod.phase, 'info') : '') + '<br>' + esc(mod.goal) + '<br><span class="small">Komponen: ' + mod.comp.map((x) => NQ.COMPONENTS[x].name).join(', ') + ' · ± ' + mod.dur + ' menit</span></div></div></div>' : '');
    const sids = c.members.map((mm) => mm.sid).join(',');
    const foot = (mod ? NQ.btn('Pratinjau modul', 'previewModule', { cls: 'btn-s', icon: 'play', data: { mod: mod.id } }) : '') + NQ.btn(c.approval ? 'Setujui ulang' : 'Setujui kelompok', 'grpApprove', { cls: 'btn-s', icon: 'check', data: { kc: c.key }, disabled: !c.members.length }) + (mod && !mod.draft ? NQ.btn('Tugaskan modul ke anggota', 'openAssign', { cls: 'btn-p', icon: 'send', data: { mod: mod.id, sids: sids }, disabled: !c.members.length }) : '');
    return { title: esc(dm.group), sub: 'Kelompok ' + esc(c.kc.name) + ' · Fase ' + c.phase + ' (' + NQ.PHASES[c.phase].grades + ')', body: body, foot: foot, size: 'wide' };
  };

  /* ================= REMEDIATION ================= */
  T.remediation = function () {
    const asg = D().assignments.filter((a) => owns(a.sid)).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const done = asg.filter((a) => a.status === 'completed');
    const withDelta = done.filter((a) => a.result && a.result.before != null);
    const avgDelta = withDelta.length ? withDelta.reduce((s, a) => s + (a.result.after - a.result.before), 0) / withDelta.length : null;
    const rows = asg.map((a) => {
      const s = E.student(a.sid), m = NQ.MOD[a.moduleId];
      const cur = E.kcState(a.sid, m.kc);
      return '<tr><td>' + who(s) + '</td><td style="min-width:200px"><b style="font-weight:600">' + esc(m.name) + '</b><div class="small muted">' + m.kc + ' · ' + esc(NQ.KCS[m.kc].name) + '</div></td><td class="small">' + NQ.LEVELS[a.level - 1].name + '</td><td class="small">' + NQ.fmtDate(a.date) + '<br><span class="muted">tenggat ' + NQ.fmtDate(a.due) + '</span></td><td>' + (a.status === 'completed' ? NQ.badge('Selesai ' + NQ.fmtDate(a.result.date), 'ok', 'check') : NQ.badge('Belum dikerjakan', 'mut', 'clock')) + '</td><td class="small num">' + (a.result ? a.result.score + '/' + a.result.total + ' tepat<br><span class="muted">' + a.result.hints + ' petunjuk dilihat</span>' : '—') + '</td><td class="num small" style="min-width:150px">' + (a.result ? NQ.dec(a.result.before) + ' → <b>' + NQ.dec(a.result.after) + '</b> ' + NQ.stBadge(E.status(cur.n, a.result.after)) : 'Saat ini ' + NQ.dec(cur.L)) + '</td><td>' + NQ.btn('Profil', 'openProfile', { cls: 'btn-g btn-sm', data: { sid: a.sid, tab: 'recs' } }) + '</td></tr>';
    }).join('');
    const g = E.groups(me().id);
    const recs = [];
    g.clusters.forEach((c) => c.members.forEach((mm) => {
      if (!c.module || c.module.draft) return;
      if (!asg.find((a) => a.sid === mm.sid && a.moduleId === c.module.id)) recs.push({ c: c, sid: mm.sid });
    }));
    const recList = recs.length ? recs.map((r) => { const s = E.student(r.sid); return '<div class="mini-item">' + NQ.avatar(s.name, s.av, 32) + '<div class="mi-b"><b>' + esc(r.c.module.name) + '</b><small>' + esc(s.nick) + ' · ' + esc(r.c.kc.name) + ' · estimasi ' + NQ.dec(E.kcState(r.sid, r.c.key).L) + '</small></div>' + NQ.btn('Tugaskan', 'openAssign', { cls: 'btn-s btn-sm', icon: 'send', data: { sid: r.sid, mod: r.c.module.id } }) + '</div>'; }).join('') : NQ.empty('check2', 'Semua rekomendasi sudah ditindaklanjuti', 'Tidak ada anggota kelompok yang belum mendapat modul.');
    return NQ.pageHead('Remediasi', 'Pantau modul yang ditugaskan, hasil pengerjaan, dan perubahan estimasi KC setelah remediasi. Keputusan akhir tetap di tangan guru.', NQ.btn('Pustaka modul', 'nav', { cls: 'btn-s', icon: 'puzzle', data: { page: 'library' } }) + NQ.btn('Tugaskan modul', 'openAssign', { cls: 'btn-p', icon: 'send' })) +
      '<div class="stats">' + NQ.stat('Sedang berjalan', asg.length - done.length, 'Menunggu dikerjakan siswa', 'clock', 'info') + NQ.stat('Selesai', done.length, 'Modul yang sudah dikerjakan', 'check2', 'ok') + NQ.stat('Rata-rata perubahan estimasi', avgDelta == null ? '—' : (avgDelta >= 0 ? '+' : '') + NQ.dec(avgDelta), 'P(L) sesudah − sebelum modul', 'trend', 'p') + NQ.stat('Rekomendasi belum ditugaskan', recs.length, 'Dari kelompok adaptif', 'bulb', 'warn') + '</div>' +
      '<div class="card"><div class="card-h"><h3>Penugasan modul</h3></div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Siswa</th><th>Modul</th><th>Bantuan</th><th>Tanggal</th><th>Status</th><th>Hasil</th><th>Estimasi KC</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="8" class="muted">Belum ada penugasan.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('bulb', 18) + 'Rekomendasi yang belum ditugaskan</h3><p>Diambil dari anggota kelompok adaptif. Anda dapat menyetujui atau mengabaikannya.</p></div></div><div class="card-b" style="padding-top:8px">' + recList + '</div></div>' +
      NQ.notice('Perubahan estimasi dihitung ulang dengan BKT dari jawaban percobaan pertama di setiap langkah modul. Angka ini adalah simulasi dan tidak mengklaim efektivitas intervensi.', 'mut', 'info');
  };

  /* ================= LIBRARY ================= */
  T.library = function () {
    const ph = ui().libPhase || 'all', dm = ui().libDomain || 'all';
    const list = NQ.MODULES.filter((m) => (ph === 'all' || m.phase === ph) && (dm === 'all' || m.domain === dm));
    const cards = list.map((m) => '<div class="mod-c' + (m.draft ? ' draft' : '') + '"><div class="mod-meta">' + NQ.phaseBadge(m.phase) + NQ.domainTag(m.domain, true) + (m.draft ? NQ.badge('Draft konten', 'mut') : NQ.badge('Siap dimainkan', 'ok')) + (m.prereq ? NQ.badge('Prasyarat lintas fase', 'info') : '') + '</div><h4>' + esc(m.name) + '</h4><p>' + esc(m.goal) + '</p><div class="mod-meta"><span class="code">' + m.kc + '</span>' + m.errors.map((e) => '<span class="code" title="' + esc(errLabel(e)) + '">' + e + '</span>').join('') + '</div><div class="mod-meta">' + m.comp.map((c) => '<span class="comp-tag">' + I(NQ.COMPONENTS[c].icon, 14) + NQ.COMPONENTS[c].name + '</span>').join('') + '</div><div class="row">' + NQ.btn('Detail', 'openModule', { cls: 'btn-s btn-sm', data: { mod: m.id } }) + (!m.draft ? NQ.btn('Pratinjau', 'previewModule', { cls: 'btn-g btn-sm', icon: 'play', data: { mod: m.id } }) + NQ.btn('Tugaskan', 'openAssign', { cls: 'btn-g btn-sm', icon: 'send', data: { mod: m.id } }) : '') + '</div></div>').join('');
    return NQ.pageHead('Pustaka modul remediasi', 'Katalog modular yang menghubungkan fase, domain, KC, pola kesalahan, dan aktivitas. Jumlah modul tidak dibatasi pada 12 area fase-domain dan dapat terus dikembangkan.') +
      '<div class="chain"><span>Fase</span>' + I('chevR', 14) + '<span>Domain</span>' + I('chevR', 14) + '<span>Knowledge Component</span>' + I('chevR', 14) + '<span>Pola kesalahan</span>' + I('chevR', 14) + '<span>Aktivitas remediasi</span></div>' +
      '<div class="row between">' + NQ.chips([{ id: 'all', label: 'Semua fase' }, { id: 'A', label: 'Fase A' }, { id: 'B', label: 'Fase B' }, { id: 'C', label: 'Fase C' }], ph, 'setLibPhase') + NQ.chips([{ id: 'all', label: 'Semua domain' }].concat(NQ.DOMAIN_ORDER.map((d) => ({ id: d, label: NQ.DOMAINS[d].idn }))), dm, 'setLibDomain') + '</div>' +
      '<div class="grid g3">' + (cards || NQ.empty('puzzle', 'Tidak ada modul', 'Ubah filter fase atau domain.')) + '</div>' +
      '<div class="card card-b"><div class="sec-t">Komponen interaktif reusable</div><div class="grid g4">' + Object.keys(NQ.COMPONENTS).map((k) => '<div class="row" style="flex-wrap:nowrap">' + '<span class="stat-ic t-p" style="width:38px;height:38px">' + I(NQ.COMPONENTS[k].icon, 18) + '</span><div><b>' + NQ.COMPONENTS[k].name + '</b><div class="small muted">' + NQ.MODULES.filter((m) => m.comp.indexOf(k) >= 0 && !m.draft).length + ' modul memakai</div></div></div>').join('') + '</div></div>';
  };

  NQ.modals.module = function (m) {
    const mod = NQ.MOD[m.mod];
    const body = '<div class="row">' + NQ.phaseBadge(mod.phase) + NQ.domainTag(mod.domain) + (mod.draft ? NQ.badge('Draft konten', 'mut') : NQ.badge('Siap dimainkan', 'ok')) + '</div>' +
      '<dl class="kv"><dt>Fase sasaran</dt><dd>' + NQ.PHASES[mod.phase].name + ' · ' + NQ.PHASES[mod.phase].grades + (mod.prereq ? '<br><span class="small muted">Memperkuat prasyarat ' + mod.prereq + ' (' + esc(NQ.KCS[mod.prereq].name) + ') dengan tampilan sesuai usia Fase ' + mod.phase + '.</span>' : '') + '</dd>' +
      '<dt>Domain</dt><dd>' + NQ.DOMAINS[mod.domain].name + '</dd><dt>KC</dt><dd><span class="code">' + mod.kc + '</span> ' + esc(NQ.KCS[mod.kc].name) + '</dd>' +
      '<dt>Pola kesalahan sasaran</dt><dd>' + mod.errors.map((e) => '<span class="code">' + e + '</span> ' + esc(errLabel(e))).join('<br>') + '</dd>' +
      '<dt>Tujuan belajar</dt><dd>' + esc(mod.goal) + '</dd><dt>Instruksi</dt><dd>' + esc(mod.instr) + '</dd>' +
      '<dt>Tingkat bantuan</dt><dd>' + NQ.LEVELS.map((l) => '<b>' + l.lv + '. ' + l.name + '</b> — ' + l.desc).join('<br>') + '</dd>' +
      '<dt>Hasil aktivitas</dt><dd>' + esc(mod.outcome) + '</dd><dt>Durasi</dt><dd>± ' + mod.dur + ' menit</dd></dl>' +
      (mod.items.length ? '<div><div class="sec-t">Aktivitas & mastery check</div><ol class="item-list">' + mod.items.map((it) => '<li><span class="comp-tag">' + I(NQ.COMPONENTS[it.type].icon, 14) + NQ.COMPONENTS[it.type].name + '</span><span style="flex:1;min-width:0">' + esc(it.prompt || it.text) + '</span>' + (it.check ? NQ.badge('Mastery check', 'p') : '') + '</li>').join('') + '</ol></div>' : NQ.notice('Konten modul ini masih dalam pengembangan dan belum dapat ditugaskan.', 'mut', 'info'));
    const foot = mod.draft ? NQ.btn('Tutup', 'closeModal') : NQ.btn('Pratinjau', 'previewModule', { cls: 'btn-s', icon: 'play', data: { mod: mod.id } }) + NQ.btn('Tugaskan', 'openAssign', { cls: 'btn-p', icon: 'send', data: { mod: mod.id } });
    return { title: esc(mod.name), sub: 'Modul remediasi · ' + mod.id, body: body, foot: foot, size: 'mid' };
  };

  /* ================= BKT LAB ================= */
  function labState() {
    if (!ui().lab) ui().lab = { p: Object.assign({}, E.BKT), seq: [0, 0, 1, 0, 1, 1, 1], src: '' };
    return ui().lab;
  }
  function bktOut(p, obs) {
    const tr = E.trace(obs, p);
    const vals = [p.L0].concat(tr.steps.map((s) => s.next));
    const rows = tr.steps.map((s) => '<tr><td class="num">' + s.i + '</td><td>' + (s.c ? NQ.badge('Sesuai', 'ok') : NQ.badge('Belum sesuai', 'warn')) + '</td><td class="num mono">' + NQ.dec(s.prior, 3) + '</td><td class="num mono">' + NQ.dec(s.post, 3) + '</td><td class="num mono"><b>' + NQ.dec(s.next, 3) + '</b></td></tr>').join('');
    const st = E.status(obs.length, tr.L);
    return '<div class="row between"><div><div class="sec-t" style="margin:0">Estimasi akhir</div><div style="font-size:30px;font-weight:800" class="num">' + NQ.dec(obs.length ? tr.L : p.L0, 3) + '</div></div>' + NQ.stBadge(st) + '</div>' +
      NQ.masteryChart([{ vals: vals, obs: obs, color: 'var(--p)', label: 'P(L)' }], { h: 200 }) +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Respons</th><th>P(L) sebelum</th><th>P(L | respons)</th><th>P(L) berikutnya</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5" class="muted">Belum ada respons.</td></tr>') + '</tbody></table></div>';
  }
  const FORMULA = '<div class="formula"><b>Jika benar:</b>  P(L|benar) = P(L)·(1−S) / [P(L)·(1−S) + (1−P(L))·G]\n<b>Jika salah:</b>  P(L|salah) = P(L)·S / [P(L)·S + (1−P(L))·(1−G)]\n<b>Transisi:</b>    P(L)berikut = P(L|respons) + (1 − P(L|respons))·T</div>';
  function sliders(p, inputName) {
    const defs = [['L0', 'P(L0)', 'Penguasaan awal'], ['T', 'P(T)', 'Peluang belajar'], ['G', 'P(G)', 'Menebak benar'], ['S', 'P(S)', 'Tergelincir']];
    return defs.map((d) => '<div class="slider"><label for="sl-' + inputName + d[0] + '">' + d[1] + '<small>' + d[2] + '</small></label><input type="range" id="sl-' + inputName + d[0] + '" min="0.01" max="' + (d[0] === 'G' || d[0] === 'S' ? '0.5' : '0.95') + '" step="0.01" value="' + p[d[0]] + '" data-input="' + inputName + '" data-k="' + d[0] + '"><b id="v-' + inputName + d[0] + '">' + NQ.dec(p[d[0]]) + '</b></div>').join('');
  }

  T.bkt = function () {
    const lab = labState();
    const opts = mine().filter((s) => E.events(s.id).length).flatMap((s) => E.profile(s.id).kcs.filter((k) => k.n >= 3 && k.status !== 'mastered').map((k) => '<option value="' + s.id + '|' + k.id + '"' + (lab.src === s.id + '|' + k.id ? ' selected' : '') + '>' + esc(s.nick) + ' · ' + esc(k.kc.name) + ' (' + k.n + ' bukti)</option>')).join('');
    const seq = lab.seq.map((c) => '<span class="s' + c + '">' + (c ? '✓' : '✗') + '</span>').join('');
    return NQ.pageHead('Lab Bayesian Knowledge Tracing', 'Periksa cara estimasi penguasaan KC dihitung. Ubah parameter atau urutan respons dan lihat hasilnya langsung. Ini simulasi frontend untuk transparansi, bukan validasi ilmiah.') +
      '<div class="grid g-main"><div class="card"><div class="card-h"><h3>' + I('trend', 18) + 'Hasil simulasi</h3></div><div class="card-b stack" id="lab-out">' + bktOut(lab.p, lab.seq) + '</div></div>' +
      '<div class="stack"><div class="card card-b stack"><div class="sec-t" style="margin:0">Urutan respons</div><div class="seq" aria-label="Urutan respons">' + (seq || '<span class="muted small" style="width:auto;height:auto">Kosong</span>') + '</div><div class="row">' + NQ.btn('Benar', 'labAdd', { cls: 'btn-s btn-sm', icon: 'plus', data: { c: 1 } }) + NQ.btn('Salah', 'labAdd', { cls: 'btn-s btn-sm', icon: 'plus', data: { c: 0 } }) + NQ.btn('Hapus terakhir', 'labPop', { cls: 'btn-g btn-sm' }) + NQ.btn('Kosongkan', 'labClear', { cls: 'btn-g btn-sm' }) + '</div>' +
      '<label class="field"><span>Muat riwayat siswa</span><select class="inp" id="lab-load" data-change="labLoad"><option value="">Pilih siswa & KC…</option>' + opts + '</select></label></div>' +
      '<div class="card card-b stack"><div class="row between"><div class="sec-t" style="margin:0">Parameter</div>' + NQ.btn('Kembalikan default', 'labResetP', { cls: 'btn-g btn-sm' }) + '</div>' + sliders(lab.p, 'labParam') + '</div>' +
      '<div class="card card-b stack"><div class="sec-t" style="margin:0">Rumus pembaruan</div>' + FORMULA + '<p class="small muted">Status: Dikuasai bila P(L) ≥ 0,85; Perlu Penguatan bila P(L) &lt; 0,60; Evidence Belum Cukup bila bukti &lt; 3.</p></div></div></div>';
  };

  NQ.modals.bkt = function (m) {
    if (!m.p) m.p = Object.assign({}, E.BKT);
    const k = E.kcState(m.sid, m.kc);
    const s = E.student(m.sid);
    const body = '<div class="row">' + NQ.phaseBadge(s.phase) + '<span class="code">' + k.id + '</span><b>' + esc(k.kc.name) + '</b><span class="muted small">· ' + k.n + ' bukti · ' + k.correct + ' sesuai kunci</span></div>' +
      '<div class="grid g2"><div class="stack s8">' + sliders(m.p, 'bktParam') + '<p class="small muted">Menggeser parameter hanya mengubah simulasi di jendela ini, tidak mengubah data siswa.</p></div>' + FORMULA + '</div>' +
      '<div id="bkt-out" class="stack">' + bktOut(m.p, k.obs) + '</div>' +
      NQ.notice('Estimasi ini adalah informasi pendukung. Periksa respons siswa pada tab Pola kesalahan atau Riwayat sebelum menerima rekomendasi.', 'p', 'info');
    return { title: 'Inspeksi BKT · ' + esc(s.nick), sub: 'Jejak estimasi penguasaan dari setiap respons.', body: body, size: 'wide', foot: NQ.btn('Lihat pola kesalahan', 'openProfile', { cls: 'btn-s', data: { sid: m.sid, tab: 'patterns' } }) + NQ.btn('Tutup', 'closeModal', { cls: 'btn-p' }) };
  };

  /* ================= MODALS: assign, create assessment, answers, correct ================= */
  NQ.modals.assign = function (m) {
    const playable = NQ.MODULES.filter((x) => !x.draft);
    const mod = NQ.MOD[m.mod] || playable[0];
    m.mod = mod.id;
    const preset = m.sids ? String(m.sids).split(',') : m.sid ? [m.sid] : [];
    const eligible = mine().filter((s) => s.phase === mod.phase);
    const others = mine().filter((s) => s.phase !== mod.phase && preset.indexOf(s.id) >= 0);
    const opts = playable.map((x) => '<option value="' + x.id + '"' + (x.id === mod.id ? ' selected' : '') + '>Fase ' + x.phase + ' · ' + esc(x.name) + '</option>').join('');
    const studentChecks = eligible.length ? eligible.map((s) => { const k = E.kcState(s.id, mod.kc); const on = preset.indexOf(s.id) >= 0; return '<label class="check' + (on ? ' on' : '') + '"><input type="checkbox" name="sid" value="' + s.id + '"' + (on ? ' checked' : '') + '><span class="ck-b"><b>' + esc(s.name) + '</b><small>Kelas ' + s.cls + ' · ' + esc(mod.kc) + ' estimasi ' + (k.n ? NQ.dec(k.L) : '—') + ' · ' + NQ.STATUS[k.status].t + '</small></span></label>'; }).join('') : '<p class="muted small">Tidak ada siswa Anda di Fase ' + mod.phase + '.</p>';
    const levels = NQ.LEVELS.map((l) => '<label class="check' + (l.lv === 1 ? ' on' : '') + '"><input type="radio" name="level" value="' + l.lv + '"' + (l.lv === 1 ? ' checked' : '') + '><span class="ck-b"><b>' + l.lv + '. ' + l.name + '</b><small>' + l.desc + '</small></span></label>').join('');
    const body = '<form data-form="assign" id="assign-form" class="stack"><label class="field"><span>Modul</span><select class="inp" name="mod" id="as-mod" data-change="assignMod">' + opts + '</select><small>' + esc(mod.goal) + '</small></label>' +
      '<div class="field"><span>Siswa Fase ' + mod.phase + '</span><div class="grid g2" style="gap:10px">' + studentChecks + '</div>' + (others.length ? '<small style="color:var(--warn)">' + others.map((s) => esc(s.nick)).join(', ') + ' berada di Fase ' + others[0].phase + ', sehingga tidak dapat menerima modul Fase ' + mod.phase + '. Pilih modul yang sesuai fasenya.</small>' : '') + '</div>' +
      '<div class="field"><span>Tingkat bantuan</span><div class="radio-cards">' + levels + '</div></div>' +
      '<div class="form-grid"><label class="field"><span>Tenggat</span><input class="inp" type="date" name="due" id="as-due" value="' + addDays(E.today(), 7) + '" required></label><label class="field"><span>Catatan untuk siswa (opsional)</span><input class="inp" name="note" id="as-note" placeholder="Contoh: Pakai blok sebelum menjawab"></label></div><p class="form-err" id="assign-err" hidden></p></form>';
    return { title: 'Tugaskan modul', sub: 'Guru memegang keputusan akhir. Modul hanya dapat ditugaskan ke siswa pada fase yang sesuai.', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="assign-form">' + I('send', 16) + '<span>Tugaskan</span></button>', size: 'mid' };
  };

  NQ.modals.createAsm = function (m) {
    const ph = m.phase || (m.sid ? E.student(m.sid).phase : (mine()[0] || {}).phase || 'A');
    m.phase = ph;
    const ss = mine().filter((s) => s.phase === ph);
    const body = '<form data-form="createAsm" id="asm-form" class="stack"><div class="form-grid"><label class="field"><span>Judul asesmen</span><input class="inp" name="title" id="asm-title" required value="Asesmen Numerasi ' + NQ.PHASES[ph].name + ' — ' + NQ.monthName(Number(E.today().slice(5, 7))) + '"></label><label class="field"><span>Fase</span><select class="inp" name="phase" id="asm-phase" data-change="asmPhase">' + ['A', 'B', 'C'].map((p) => '<option value="' + p + '"' + (p === ph ? ' selected' : '') + '>' + NQ.PHASES[p].name + ' · ' + NQ.PHASES[p].grades + '</option>').join('') + '</select></label></div>' +
      '<div class="field"><span>Domain yang diukur</span><div class="row">' + NQ.DOMAIN_ORDER.map((d) => '<span class="bdg t-p">' + I('check', 13) + NQ.DOMAINS[d].idn + '</span>').join('') + '</div><small>Versi demo memakai bank 8 butir ' + NQ.PHASES[ph].name + ' (2 butir per domain).</small></div>' +
      '<div class="field"><span>Tugaskan ke siswa</span><div class="grid g2" style="gap:10px">' + (ss.length ? ss.map((s) => { const on = m.sid === s.id || !m.sid; return '<label class="check' + (on ? ' on' : '') + '"><input type="checkbox" name="sid" value="' + s.id + '"' + (on ? ' checked' : '') + '><span class="ck-b"><b>' + esc(s.name) + '</b><small>Kelas ' + s.cls + '</small></span></label>'; }).join('') : '<p class="muted small">Tidak ada siswa Anda di fase ini.</p>') + '</div></div>' +
      '<label class="field" style="max-width:260px"><span>Tenggat</span><input class="inp" type="date" name="due" id="asm-due" value="' + addDays(E.today(), 7) + '" required></label><p class="form-err" id="asm-err" hidden></p></form>';
    return { title: 'Buat asesmen', sub: 'Asesmen disesuaikan dengan fase kelas siswa.', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="asm-form">' + I('send', 16) + '<span>Buat & tugaskan</span></button>', size: 'mid' };
  };

  NQ.modals.answers = function (m) {
    const a = D().assessments.find((x) => x.id === m.asm), s = E.student(m.sid);
    const evs = E.events(m.sid).filter((e) => e.src === a.id);
    const rows = evs.map((e, i) => '<tr><td class="num">' + (i + 1) + '</td><td><span class="code">' + e.kc + '</span><div class="small muted">' + esc(NQ.KCS[e.kc].name) + '</div></td><td style="min-width:220px">' + esc(e.q) + '</td><td><b>' + esc(e.a) + '</b>' + (e.key && !e.c ? '<div class="small muted">Kunci: ' + esc(e.key) + '</div>' : '') + '</td><td>' + (e.c ? NQ.badge('Sesuai', 'ok') : NQ.badge('Belum sesuai', 'warn')) + '</td><td>' + (e.e ? '<span class="code" title="' + esc(errLabel(e.e)) + '">' + e.e + '</span><div class="small muted">' + esc(errLabel(e.e)) + '</div>' : '—') + '</td></tr>').join('');
    return { title: 'Jawaban ' + esc(s.nick), sub: esc(a.title) + ' · dikerjakan ' + NQ.fmtDate(a.done[m.sid]), body: '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>KC</th><th>Soal</th><th>Jawaban</th><th>Hasil</th><th>Kode pola</th></tr></thead><tbody>' + rows + '</tbody></table></div>', foot: NQ.btn('Buka profil', 'openProfile', { cls: 'btn-p', data: { sid: m.sid, tab: 'patterns' } }), size: 'wide' };
  };

  NQ.modals.correct = function (m) {
    const kc = NQ.KCS[m.kc];
    const opts = NQ.DOMAIN_ORDER.map((d) => '<optgroup label="' + NQ.DOMAINS[d].idn + '">' + Object.keys(NQ.ERRORS).filter((c) => NQ.ERRORS[c].domain === d && c !== m.code).map((c) => '<option value="' + c + '"' + (d === kc.domain ? '' : '') + '>' + c + ' · ' + esc(NQ.ERRORS[c].label) + '</option>').join('') + '</optgroup>').join('');
    const body = '<p>Dugaan sistem: <span class="code">' + m.code + '</span> ' + esc(errLabel(m.code)) + ' pada <b>' + esc(kc.name) + '</b>.</p><form data-form="correct" id="correct-form" class="stack"><input type="hidden" name="sid" value="' + m.sid + '"><input type="hidden" name="kc" value="' + m.kc + '"><input type="hidden" name="code" value="' + m.code + '"><label class="field"><span>Pola kesalahan menurut guru</span><select class="inp" name="to" id="correct-to">' + opts + '</select></label></form>';
    return { title: 'Koreksi dugaan pola kesalahan', sub: 'Koreksi Anda dipakai untuk rekomendasi modul berikutnya.', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="correct-form">' + I('check', 16) + '<span>Simpan koreksi</span></button>' };
  };

  /* ================= actions ================= */
  Object.assign(NQ.actions, {
    openProfile(ds) { NQ.state.ui.modal = null; if (ds.tab) NQ.state.ui.profileTab = ds.tab; else NQ.state.ui.profileTab = 'summary'; NQ.state.ui.chartKc = null; NQ.go('profile', { sid: ds.sid }); },
    profTab(ds) { NQ.state.ui.profileTab = ds.v; NQ.render(); },
    profChart(ds) { NQ.state.ui.chartKc = ds.v; NQ.render(); },
    setPhase(ds) { NQ.state.ui.phase = ds.v; NQ.render(); },
    setGrpPhase(ds) { NQ.state.ui.grpPhase = ds.v; NQ.render(); },
    setLibPhase(ds) { NQ.state.ui.libPhase = ds.v; NQ.render(); },
    setLibDomain(ds) { NQ.state.ui.libDomain = ds.v; NQ.render(); },
    setBankPhase(ds) { NQ.state.ui.bpPhaseT = ds.v; NQ.render(); },
    openCluster(ds) { NQ.openModal({ type: 'cluster', kc: ds.kc }); },
    openRules() { NQ.openModal({ type: 'rules' }); },
    openModule(ds) { NQ.openModal({ type: 'module', mod: ds.mod }); },
    openBkt(ds) { NQ.openModal({ type: 'bkt', sid: ds.sid, kc: ds.kc }); },
    openAnswers(ds) { NQ.openModal({ type: 'answers', asm: ds.asm, sid: ds.sid }); },
    openCorrect(ds) { NQ.openModal({ type: 'correct', sid: ds.sid, kc: ds.kc, code: ds.code }); },
    openAssign(ds) {
      let mod = ds.mod;
      if (!mod && ds.sid) {
        const p = E.profile(ds.sid);
        const k = p.needs[0];
        const m = k ? E.moduleFor(k.id) : NQ.MODULES.find((x) => x.phase === p.s.phase && !x.draft);
        mod = m && !m.draft ? m.id : null;
      }
      NQ.openModal({ type: 'assign', mod: mod, sid: ds.sid, sids: ds.sids });
    },
    openCreateAsm(ds) { NQ.openModal({ type: 'createAsm', sid: ds.sid }); },
    previewModule(ds) { NQ.state.ui.modal = null; NQ.player.startModule(null, ds.mod, null, 'preview', 2); },
    review(ds) {
      E.review(ds.sid, ds.kc, ds.code, ds.st);
      NQ.toast(ds.st === 'confirmed' ? 'Pola dikonfirmasi.' : ds.st === 'rejected' ? 'Dugaan ditolak. Pola tidak dipakai untuk pengelompokan.' : 'Tinjauan dibatalkan.');
      NQ.render();
    },
    grpRemove(ds) { E.groupOverride(ds.kc, ds.sid, 'remove'); NQ.toast(E.student(ds.sid).nick + ' dikeluarkan dari kelompok.'); NQ.render(); },
    grpRestore(ds) { E.groupOverride(ds.kc, ds.sid, 'restore'); NQ.toast('Penempatan dikembalikan.'); NQ.render(); },
    grpAdd(ds) { E.groupOverride(ds.kc, ds.sid, 'add'); NQ.toast(E.student(ds.sid).nick + ' dimasukkan ke kelompok ' + NQ.KCS[ds.kc].name + '.'); NQ.render(); },
    grpAddSel(ds) { const sel = document.getElementById('cl-add'); if (!sel) return; E.groupOverride(ds.kc, sel.value, 'add'); NQ.toast(E.student(sel.value).nick + ' ditambahkan oleh guru.'); NQ.render(); },
    grpDismiss(ds) { E.dismissReview(ds.sid, ds.kc); NQ.toast('Ditandai sudah ditinjau.'); NQ.render(); },
    grpApprove(ds) {
      const g = E.groups(me().id);
      const c = g.clusters.find((x) => x.key === ds.kc);
      if (!c) return;
      E.approveGroup(ds.kc, me().id, c.members.map((m) => m.sid), c.module ? c.module.id : null);
      NQ.toast('Kelompok disetujui.');
      NQ.render();
    },
    labAdd(ds) { labState().seq.push(Number(ds.c)); labState().src = ''; NQ.render(); },
    labPop() { labState().seq.pop(); NQ.render(); },
    labClear() { labState().seq = []; labState().src = ''; NQ.render(); },
    labResetP() { labState().p = Object.assign({}, E.BKT); NQ.render(); }
  });

  Object.assign(NQ.inputs, {
    labParam(el) { const lab = labState(); lab.p[el.dataset.k] = Number(el.value); document.getElementById('v-labParam' + el.dataset.k).textContent = NQ.dec(Number(el.value)); NQ.renderPart('lab-out', bktOut(lab.p, lab.seq)); },
    bktParam(el) { const m = NQ.state.ui.modal; m.p[el.dataset.k] = Number(el.value); document.getElementById('v-bktParam' + el.dataset.k).textContent = NQ.dec(Number(el.value)); NQ.renderPart('bkt-out', bktOut(m.p, E.kcState(m.sid, m.kc).obs)); },
    labLoad(el) { if (!el.value) return; const parts = el.value.split('|'); labState().seq = E.kcState(parts[0], parts[1]).obs.slice(); labState().src = el.value; NQ.render(); },
    assignMod(el) { const m = NQ.state.ui.modal; m.mod = el.value; NQ.render(); },
    asmPhase(el) { const m = NQ.state.ui.modal; m.phase = el.value; m.sid = null; NQ.render(); }
  });

  Object.assign(NQ.forms, {
    assign(fd) {
      const sids = fd.getAll('sid');
      if (!sids.length) { const e = document.getElementById('assign-err'); e.textContent = 'Pilih minimal satu siswa.'; e.hidden = false; return; }
      const created = E.assign(fd.get('mod'), sids, Number(fd.get('level')), fd.get('due'), me().id, fd.get('note'));
      NQ.state.ui.modal = null;
      NQ.toast(created.length ? 'Modul ditugaskan ke ' + created.length + ' siswa.' : 'Modul ini sudah aktif untuk siswa yang dipilih.', created.length ? 'ok' : 'warn');
      NQ.render();
    },
    createAsm(fd) {
      const sids = fd.getAll('sid');
      if (!sids.length) { const e = document.getElementById('asm-err'); e.textContent = 'Pilih minimal satu siswa.'; e.hidden = false; return; }
      const a = E.createAssessment({ title: fd.get('title'), phase: fd.get('phase'), sids: sids, due: fd.get('due'), by: me().id });
      NQ.state.ui.modal = null;
      NQ.toast('Asesmen dibuat dan muncul di dashboard ' + sids.length + ' siswa.');
      NQ.go('assessment', { id: a.id });
    },
    correct(fd) {
      E.review(fd.get('sid'), fd.get('kc'), fd.get('code'), 'corrected', fd.get('to'));
      NQ.state.ui.modal = null;
      NQ.toast('Koreksi tersimpan.');
      NQ.render();
    },
    addNote(fd) {
      const text = String(fd.get('text') || '').trim();
      if (!text) return;
      E.addNote(fd.get('sid'), me().id, text);
      NQ.toast('Catatan tersimpan dan tampil di laporan wali.');
      NQ.render();
    }
  });
})();
