/* NUMERIQ — Parent / Guardian dashboard (bahasa sederhana, tanpa istilah algoritma) */
(function () {
  const NQ = window.NQ;
  const E = NQ.E, I = NQ.icon, esc = NQ.esc;
  const D = () => NQ.store.data;
  const P = (NQ.views.parent = {});
  const ui = () => NQ.state.ui;
  const me = () => E.parent(NQ.state.session.id);
  const child = () => { const p = me(); return p.children.length ? E.student(p.children[0]) : null; };

  function guard(render) {
    return function (params) {
      if (!child()) return connectFlow();
      return render(params || {});
    };
  }

  /* ---------- connect + consent flow ---------- */
  function connectFlow() {
    const c = ui().connect || { step: 1 };
    ui().connect = c;
    const stepper = '<div class="steps-h">' + ['Verifikasi anak', 'Persetujuan wali', 'Terhubung'].map((t, i) => '<span class="sh ' + (c.step > i + 1 ? 'done' : c.step === i + 1 ? 'on' : '') + '"><i>' + (c.step > i + 1 ? '✓' : i + 1) + '</i>' + t + '</span>' + (i < 2 ? '<span class="ln"></span>' : '')).join('') + '</div>';
    let body;
    if (c.step === 1) {
      body = '<form data-form="parentVerify" class="stack"><p class="muted">Masukkan kode tautan yang diberikan sekolah dan tanggal lahir anak. Akses anak dikelola sekolah, sehingga akun hanya bisa dihubungkan dengan kode resmi.</p><div class="form-grid"><label class="field"><span>Kode tautan dari sekolah</span><input class="inp" name="code" id="pv-code" placeholder="BC-4A-0000" value="' + esc(c.code || '') + '" required autocomplete="off"></label><label class="field"><span>Tanggal lahir anak</span><input class="inp" type="date" name="dob" id="pv-dob" value="' + esc(c.dob || '') + '" required></label></div>' + (c.err ? '<p class="form-err">' + esc(c.err) + '</p>' : '') + '<div class="row">' + NQ.btn('Verifikasi', null, { cls: 'btn-p', type: 'submit', icon: 'shield' }) + NQ.btn('Isi data demo', 'fillDemoCode', { cls: 'btn-g' }) + '</div>' + NQ.notice('Data demo: kode <span class="code">BC-4A-2718</span> dan tanggal lahir 14 Agustus 2016 (Raka, kelas 4A — fiktif).', 'mut', 'info') + '</form>';
    } else if (c.step === 2) {
      const s = E.student(c.sid);
      body = '<div class="row" style="gap:14px;padding:14px;border:1px solid var(--bd);border-radius:16px">' + NQ.avatar(s.name, s.av, 48) + '<div><b>' + esc(s.name) + '</b><div class="small muted">Kelas ' + s.cls + ' · ' + esc(NQ.SCHOOL.name) + ' · Guru pendamping: ' + esc(E.teacher(s.teacherId).short) + '</div></div>' + NQ.badge('Data cocok', 'ok', 'check') + '</div>' +
        '<form data-form="parentConsent" class="stack"><p><b>Persetujuan wali</b></p>' +
        ['Saya adalah orang tua atau wali sah dari anak di atas.', 'Saya menyetujui sekolah dan NUMERIQ memproses data belajar anak (jawaban, aktivitas, dan perkembangan) untuk keperluan pendampingan belajar.', 'Saya memahami bahwa NUMERIQ bukan alat diagnosis medis atau klinis, dan informasi yang ditampilkan adalah gambaran kebutuhan belajar.'].map((t, i) => '<label class="check"><input type="checkbox" name="c' + i + '" required><span class="ck-b">' + t + '</span></label>').join('') +
        '<label class="check"><input type="checkbox" name="notif"><span class="ck-b">Kirimi saya ringkasan perkembangan bulanan (opsional).<small>Pada demo, notifikasi tidak dikirim.</small></span></label>' +
        '<div class="row">' + NQ.btn('Kembali', 'connectBack', { cls: 'btn-s' }) + NQ.btn('Berikan persetujuan & hubungkan', null, { cls: 'btn-p', type: 'submit', icon: 'link' }) + '</div></form>';
    }
    return NQ.welcome('Hubungkan akun anak', 'Langkah ini diperlukan sebelum Anda dapat melihat perkembangan belajar anak.', null, 'persona-ortu', 'Ilustrasi orang tua dan anak') +
      '<div class="card" style="max-width:760px"><div class="card-b stack">' + stepper + body + '</div></div>' +
      NQ.notice('Anda bisa menarik persetujuan kapan saja melalui sekolah. Data anak tidak dapat dilihat oleh orang tua lain.', 'p', 'lock');
  }

  /* ---------- helpers ---------- */
  const wordStatus = (k) => NQ.STATUS[k.status].parent;
  function summarySentence(s, p) {
    const m = p.counts.mastered || 0;
    const learning = p.kcs.filter((k) => k.status === 'needs');
    let txt = esc(s.nick) + ' sudah menguasai <b>' + m + ' dari ' + p.kcs.length + '</b> kemampuan numerasi ' + NQ.PHASES[s.phase].name + '.';
    if (learning.length) txt += ' Saat ini ' + esc(s.nick) + ' sedang berlatih <b>' + learning.map((k) => esc(k.kc.idn.toLowerCase())).join('</b> dan <b>') + '</b> bersama guru.';
    else txt += ' Tidak ada kemampuan yang perlu latihan khusus saat ini.';
    return txt;
  }
  function domainCard(d, b, s) {
    const dm = NQ.DOMAINS[d];
    const m = b.counts.mastered || 0, n = b.list.length;
    const needs = b.counts.needs || 0;
    const word = needs ? 'Sedang dilatih' : m === n ? 'Sudah baik' : 'Berkembang';
    const tone = needs ? 'warn' : m === n ? 'ok' : 'info';
    return '<div class="dom-card"><div class="dom-h"><span class="dom-no" style="--dc:' + dm.color + ';--dl:' + dm.light + '">' + dm.no + '</span><div><b>' + dm.idn + '</b><small>' + dm.parent + '</small></div></div><div class="row between">' + NQ.badge(word, tone) + '<span class="small muted num">' + m + '/' + n + ' dikuasai</span></div>' + NQ.pbar(m / n, dm.color, 7) + '</div>';
  }

  /* ---------- pages ---------- */
  P.home = guard(function () {
    const s = child(), p = E.profile(s.id);
    const asg = E.assignmentsOf(s.id);
    const todo = asg.filter((a) => a.status !== 'completed');
    const pend = E.pendingAssessments(s.id);
    const notes = (D().notes[s.id] || []).slice(-1);
    const needDomains = NQ.DOMAIN_ORDER.filter((d) => p.byDomain[d].counts.needs);
    const acts = NQ.HOME_ACTIVITIES.filter((h) => h.phase === s.phase).sort((a, b) => (needDomains.indexOf(b.domain) >= 0) - (needDomains.indexOf(a.domain) >= 0)).slice(0, 2);
    const t = E.teacher(s.teacherId);
    return NQ.welcome('Halo, ' + esc(me().short), 'Ringkasan perkembangan belajar ' + esc(s.nick) + ' dalam bahasa sederhana.', null, me().id === 'p2' ? 'persona-ortu-a' : 'scene-siswa-paham', 'Ilustrasi orang tua dan anak') +
      '<div class="card"><div class="profile-h">' + NQ.avatar(s.name, s.av, 60) + '<div style="min-width:0"><div class="row"><h1>' + esc(s.name) + '</h1>' + NQ.phaseBadge(s.phase) + '</div><div class="profile-meta"><span>' + I('school', 15) + 'Kelas ' + s.cls + ' · ' + esc(NQ.SCHOOL.name) + '</span><span>' + I('cap', 15) + 'Guru pendamping: ' + esc(t.short) + '</span><span>' + I('shield', 15) + 'Persetujuan wali ' + NQ.fmtDate(me().consentAt) + '</span></div></div></div></div>' +
      (p.assessed ? '<div class="card card-b"><p style="font-size:16px;line-height:1.7">' + summarySentence(s, p) + '</p></div><div class="grid g4">' + NQ.DOMAIN_ORDER.map((d) => domainCard(d, p.byDomain[d], s)).join('') + '</div>' : NQ.notice(esc(s.nick) + ' belum mengerjakan asesmen. Ringkasan akan muncul setelah asesmen pertama.', 'info', 'clock')) +
      '<div class="grid g2"><div class="card"><div class="card-h"><h3>' + I('puzzle', 18) + 'Aktivitas yang sedang berjalan</h3></div><div class="card-b" style="padding-top:8px">' +
      (pend.length || todo.length ? pend.map((a) => '<div class="mini-item"><span class="hist-ic t-info">' + I('clipboard', 18) + '</span><div class="mi-b"><b>' + esc(a.title) + '</b><small>Asesmen · tenggat ' + NQ.fmtDate(a.due) + '</small></div>' + NQ.badge('Belum dikerjakan', 'mut') + '</div>').join('') + todo.map((a) => { const m = NQ.MOD[a.moduleId]; return '<div class="mini-item"><span class="hist-ic t-ok">' + I('puzzle', 18) + '</span><div class="mi-b"><b>' + esc(m.name) + '</b><small>Dari ' + esc(E.teacher(a.by).short) + ' · tenggat ' + NQ.fmtDate(a.due) + '</small></div>' + NQ.badge('Belum dikerjakan', 'mut') + '</div>'; }).join('') : '<p class="muted">Tidak ada aktivitas yang menunggu. ' + esc(s.nick) + ' sudah menyelesaikan semua tugas.</p>') +
      '</div></div>' +
      '<div class="card"><div class="card-h"><h3>' + I('heart', 18) + 'Catatan dari guru</h3></div><div class="card-b">' + (notes.length ? '<p style="line-height:1.7">“' + esc(notes[0].text) + '”</p><p class="small muted" style="margin-top:8px">' + esc(E.teacher(notes[0].by).name) + ' · ' + NQ.fmtDate(notes[0].date) + '</p>' : '<p class="muted">Belum ada catatan dari guru.</p>') + '</div></div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('home2', 18) + 'Ide belajar di rumah minggu ini</h3><p>Dipilih sesuai kemampuan yang sedang dilatih ' + esc(s.nick) + '.</p></div>' + NQ.btn('Semua ide', 'nav', { cls: 'btn-g btn-sm', iconR: 'arrowR', data: { page: 'homelearn' } }) + '</div><div class="card-b"><div class="grid g2">' + acts.map(homeCard).join('') + '</div></div></div>';
  });

  function homeCard(h) {
    return '<div class="mod-c home-act"><div class="mod-meta">' + NQ.domainTag(h.domain, true) + '<span class="comp-tag">' + I('clock', 14) + h.dur + '</span></div><h4>' + esc(h.title) + '</h4><div class="mat">' + h.mat.map((x) => '<span>' + esc(x) + '</span>').join('') + '</div><ol>' + h.steps.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol><div class="hint" style="font-size:13px">' + I('bulb', 16) + '<span>' + esc(h.tip) + '</span></div></div>';
  }

  P.progress = guard(function () {
    const s = child(), p = E.profile(s.id);
    const open = ui().openDomain || NQ.DOMAIN_ORDER.find((d) => p.byDomain[d].counts.needs) || 'NS';
    const hist = E.history(s.id);
    const acc = NQ.DOMAIN_ORDER.map((d) => {
      const dm = NQ.DOMAINS[d], b = p.byDomain[d];
      const groups = [
        ['Sudah dikuasai', 'check2', 'var(--ok)', b.list.filter((k) => k.status === 'mastered')],
        ['Sedang dipelajari', 'sparkle', 'var(--info)', b.list.filter((k) => k.status === 'developing' || k.status === 'insufficient')],
        ['Perlu latihan lagi', 'target', 'var(--warn-b)', b.list.filter((k) => k.status === 'needs')]
      ];
      const isOpen = open === d;
      const domHist = hist.filter((h) => h.evs.some((e) => NQ.KCS[e.kc].domain === d)).slice(0, 4);
      return '<div class="acc"><button class="acc-h" data-act="openDomain" data-v="' + d + '" aria-expanded="' + isOpen + '"><span class="dom-no" style="--dc:' + dm.color + ';--dl:' + dm.light + '">' + dm.no + '</span><div><b>' + dm.idn + '</b><div class="small muted">' + dm.parent + '</div></div><span class="row hide-sm">' + NQ.badge((b.counts.mastered || 0) + ' dikuasai', 'ok') + (b.counts.needs ? NQ.badge(b.counts.needs + ' perlu latihan', 'warn') : '') + '</span>' + I(isOpen ? 'chevD' : 'chevR', 20) + '</button>' +
        (isOpen ? '<div class="acc-b">' + groups.map((g) => '<div class="acc-col"><h5 style="color:' + g[2] + '">' + I(g[1], 16) + g[0] + '</h5><ul>' + (g[3].length ? g[3].map((k) => '<li>' + esc(k.kc.idn) + '</li>').join('') : '<li class="muted">—</li>') + '</ul></div>').join('') +
          '<div class="acc-col" style="grid-column:1/-1"><h5>' + I('clock', 16) + 'Riwayat aktivitas di bidang ini</h5><ul>' + (domHist.length ? domHist.map((h) => '<li>' + NQ.fmtDate(h.d) + ' · ' + esc(h.type === 'practice' ? 'Latihan di kelas' : h.title) + '</li>').join('') : '<li class="muted">Belum ada.</li>') + '</ul></div></div>' : '') + '</div>';
    }).join('');
    return NQ.pageHead('Perkembangan ' + esc(s.nick), 'Empat bidang numerasi ' + NQ.PHASES[s.phase].name + '. Ketuk setiap bidang untuk melihat kemampuan yang sudah dikuasai dan yang sedang dilatih.') +
      (p.assessed ? '<div class="stack">' + acc + '</div>' : NQ.empty('clipboard', 'Belum ada data', esc(s.nick) + ' belum mengerjakan asesmen.')) +
      NQ.notice('“Perlu latihan lagi” berarti kemampuan itu sedang menjadi fokus latihan bersama guru. Ini bukan nilai rapor dan bukan diagnosis.', 'p', 'info');
  });

  P.homelearn = guard(function () {
    const s = child(), p = E.profile(s.id);
    const needDomains = NQ.DOMAIN_ORDER.filter((d) => p.byDomain[d].counts.needs);
    const list = NQ.HOME_ACTIVITIES.filter((h) => h.phase === s.phase);
    const pri = list.filter((h) => needDomains.indexOf(h.domain) >= 0), rest = list.filter((h) => needDomains.indexOf(h.domain) < 0);
    return NQ.pageHead('Belajar di rumah', 'Kegiatan sederhana 5–15 menit dengan benda sehari-hari. Utamakan suasana yang menyenangkan dan pujilah usaha anak.') +
      (pri.length ? '<div><div class="sec-t">Disarankan untuk ' + esc(s.nick) + ' saat ini</div><div class="grid g2">' + pri.map(homeCard).join('') + '</div></div>' : '') +
      '<div><div class="sec-t">Kegiatan lain untuk ' + NQ.PHASES[s.phase].name + '</div><div class="grid g2">' + rest.map(homeCard).join('') + '</div></div>' +
      NQ.notice('Tips: hindari membandingkan anak dengan saudara atau teman. Jika anak tampak lelah, berhenti dan coba lagi di hari lain.', 'ok', 'heart');
  });

  function monthsFor(s) {
    const evs = E.events(s.id);
    if (!evs.length) return [];
    const first = evs[0].d.slice(0, 7), last = E.today().slice(0, 7);
    const out = [];
    let y = Number(first.slice(0, 4)), m = Number(first.slice(5, 7));
    while (y * 100 + m <= Number(last.slice(0, 4)) * 100 + Number(last.slice(5, 7))) { out.push(y + '-' + String(m).padStart(2, '0')); m++; if (m > 12) { m = 1; y++; } }
    return out.reverse();
  }
  const monthEnd = (ym) => { const y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7)); return ym + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0'); };
  const monthLabel = (ym) => NQ.monthName(Number(ym.slice(5, 7))) + ' ' + ym.slice(0, 4);

  P.reports = guard(function () {
    const s = child();
    const months = monthsFor(s);
    return NQ.pageHead('Laporan perkembangan', 'Laporan bulanan dalam bahasa sederhana. Laporan disusun dari aktivitas ' + esc(s.nick) + ' di NUMERIQ dan catatan guru.') +
      (months.length ? '<div class="grid g3">' + months.map((ym, i) => '<div class="card card-b stack" style="gap:10px"><div class="row between"><span class="stat-ic t-p" style="width:40px;height:40px">' + I('file', 20) + '</span>' + (i === 0 ? NQ.badge('Terbaru', 'p') : '') + '</div><h3 style="font-size:16px">Laporan ' + monthLabel(ym) + '</h3><p class="small muted">' + esc(s.name) + ' · ' + NQ.PHASES[s.phase].name + '</p>' + NQ.btn('Buka laporan', 'nav', { cls: 'btn-s btn-sm', iconR: 'arrowR', data: { page: 'report', id: ym } }) + '</div>').join('') + '</div>' : NQ.empty('file', 'Belum ada laporan', 'Laporan pertama tersedia setelah anak mengerjakan asesmen.'));
  });

  P.report = guard(function (params) {
    const s = child();
    const ym = params.id;
    const until = ym === E.today().slice(0, 7) ? E.today() : monthEnd(ym);
    const p = E.profile(s.id, { until: until });
    const prevYm = (() => { let y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7)) - 1; if (!m) { m = 12; y--; } return y + '-' + String(m).padStart(2, '0'); })();
    const prev = E.profile(s.id, { until: monthEnd(prevYm) });
    const improved = p.kcs.filter((k) => { const b = prev.kcs.find((x) => x.id === k.id); return b && b.n && k.status === 'mastered' && b.status !== 'mastered'; });
    const monthEvs = E.events(s.id).filter((e) => e.d.slice(0, 7) === ym);
    const asg = E.assignmentsOf(s.id).filter((a) => a.result && a.result.date.slice(0, 7) === ym);
    const notes = (D().notes[s.id] || []).filter((n) => n.date.slice(0, 7) === ym);
    const needs = p.kcs.filter((k) => k.status === 'needs');
    const good = p.kcs.filter((k) => k.status === 'mastered');
    const needDomains = [...new Set(needs.map((k) => k.kc.domain))];
    const acts = NQ.HOME_ACTIVITIES.filter((h) => h.phase === s.phase && needDomains.indexOf(h.domain) >= 0).slice(0, 2);
    return '<button class="back" data-act="nav" data-page="reports">' + I('arrowL', 16) + 'Semua laporan</button>' +
      '<div class="card report"><div class="card-b"><div class="row between"><div><span class="eyebrow">Laporan perkembangan numerasi</span><h2 style="margin-top:6px">' + monthLabel(ym) + '</h2></div>' + NQ.logo(34) + '</div>' +
      '<p class="muted" style="margin-top:10px">' + esc(s.name) + ' · Kelas ' + s.cls + ' · ' + esc(NQ.SCHOOL.name) + ' · Guru pendamping: ' + esc(E.teacher(s.teacherId).name) + '</p>' +
      '<div class="report-sec"><h3>Ringkasan</h3><p>' + summarySentence(s, p) + ' Bulan ini ' + esc(s.nick) + ' mengerjakan <b>' + monthEvs.length + ' soal dan langkah latihan</b>' + (asg.length ? ' serta menyelesaikan ' + asg.length + ' modul latihan' : '') + '.</p></div>' +
      '<div class="report-sec"><h3>Yang sudah baik</h3><p>' + (good.length ? esc(s.nick) + ' sudah menguasai: ' + good.slice(0, 6).map((k) => esc(k.kc.idn.toLowerCase())).join(', ') + (good.length > 6 ? ', dan ' + (good.length - 6) + ' kemampuan lainnya' : '') + '.' : 'Kemampuan sedang dibangun bertahap.') + (improved.length ? ' <b>Kemajuan bulan ini:</b> ' + improved.map((k) => esc(k.kc.idn.toLowerCase())).join(', ') + ' kini sudah dikuasai.' : '') + '</p></div>' +
      '<div class="report-sec"><h3>Yang sedang dilatih</h3><p>' + (needs.length ? needs.map((k) => esc(k.kc.idn)).join(', ') + '. Guru sedang mendampingi dengan aktivitas yang menggunakan benda dan gambar agar konsepnya lebih mudah dipahami.' : 'Tidak ada kemampuan yang perlu latihan khusus.') + '</p></div>' +
      (notes.length ? '<div class="report-sec"><h3>Catatan guru</h3>' + notes.map((n) => '<p>“' + esc(n.text) + '”<br><span class="small muted">' + esc(E.teacher(n.by).name) + ', ' + NQ.fmtDate(n.date) + '</span></p>').join('') + '</div>' : '') +
      (acts.length ? '<div class="report-sec"><h3>Saran kegiatan di rumah</h3><ul style="display:flex;flex-direction:column;gap:6px">' + acts.map((h) => '<li>' + I('heart', 15) + ' <b>' + esc(h.title) + '</b> — ' + esc(h.steps[0]) + '</li>').join('') + '</ul></div>' : '') +
      '<div class="report-sec"><p class="small muted">Laporan ini menggambarkan perkembangan belajar dan bukan diagnosis medis atau klinis. Untuk pertanyaan, silakan hubungi guru pendamping melalui sekolah.</p></div></div></div>';
  });

  P.subscription = guard(function () {
    const s = child();
    const plan = E.seatPlan();
    const home = NQ.PRICING.home;
    return NQ.pageHead('Langganan & akses', 'Status akses NUMERIQ untuk ' + esc(s.nick) + '.') +
      '<div class="grid g2"><div class="card card-b stack"><div class="row between"><span class="stat-ic t-ok">' + I('school', 20) + '</span>' + NQ.badge('Aktif', 'ok', 'check') + '</div><div><span class="eyebrow">Akses saat ini</span><h3 style="font-size:20px;margin-top:6px">School License Included</h3><p class="muted" style="margin-top:6px">Akses ' + esc(s.nick) + ' sudah termasuk lisensi <b>' + plan.name + '</b> milik ' + esc(NQ.SCHOOL.name) + ' (periode ' + D().license.period + '). Anda tidak perlu membayar apa pun untuk akses ini.</p></div>' +
      '<dl class="kv"><dt>Pemegang lisensi</dt><dd>' + esc(NQ.SCHOOL.name) + '</dd><dt>Fitur</dt><dd>Asesmen, modul latihan, laporan bulanan, ide belajar di rumah</dd><dt>Tagihan untuk wali</dt><dd><b>Rp0</b> · tidak ada penagihan ganda</dd></dl></div>' +
      '<div class="card card-b stack" style="background:var(--sf2)"><div class="row between"><span class="stat-ic t-mut">' + I('home2', 20) + '</span>' + NQ.badge('Harga simulasi', 'warn') + '</div><div><span class="eyebrow" style="color:var(--tx2)">Pilihan untuk keluarga</span><h3 style="font-size:20px;margin-top:6px">' + home.name + '</h3><div style="font-size:26px;font-weight:800;margin-top:6px">' + home.price + '<small class="muted" style="font-size:13px">' + home.per + '</small></div><p class="muted" style="margin-top:6px">' + esc(home.desc) + '</p></div>' + NQ.notice('Tidak diperlukan: akses ' + esc(s.nick) + ' sudah termasuk lisensi sekolah. Tombol berlangganan disembunyikan agar tidak terjadi penagihan ulang.', 'mut', 'info') + '<p class="small muted">Harga adalah simulasi rancangan awal dan belum harga final. Demo ini tidak memproses pembayaran sungguhan.</p></div></div>';
  });

  /* ---------- actions & forms ---------- */
  Object.assign(NQ.actions, {
    openDomain(ds) { ui().openDomain = ui().openDomain === ds.v ? 'none' : ds.v; NQ.render(); },
    fillDemoCode() { ui().connect = { step: 1, code: 'BC-4A-2718', dob: '2016-08-14' }; NQ.render(); },
    connectBack() { ui().connect.step = 1; NQ.render(); }
  });
  Object.assign(NQ.forms, {
    parentVerify(fd) {
      const code = fd.get('code'), dob = fd.get('dob');
      const r = E.verifyLink(code, dob);
      const c = ui().connect;
      c.code = code; c.dob = dob;
      if (r.error) { c.err = r.error; NQ.render(); return; }
      const linkedElsewhere = D().parents.find((p) => p.id !== me().id && p.children.indexOf(r.student.id) >= 0);
      if (linkedElsewhere) { c.err = 'Akun anak ini sudah terhubung dengan wali lain. Hubungi sekolah bila ada kekeliruan.'; NQ.render(); return; }
      c.err = null; c.sid = r.student.id; c.step = 2;
      NQ.render();
    },
    parentConsent() {
      const c = ui().connect;
      E.linkChild(me().id, c.sid);
      ui().connect = null;
      NQ.toast('Akun ' + E.student(c.sid).nick + ' berhasil terhubung. Persetujuan wali tercatat.');
      NQ.go('home');
    }
  });
})();
