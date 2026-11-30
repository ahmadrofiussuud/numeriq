/* NUMERIQ — School Admin dashboard (tanpa akses ke profil belajar individual) */
(function () {
  const NQ = window.NQ;
  const E = NQ.E, I = NQ.icon, esc = NQ.esc;
  const D = () => NQ.store.data;
  const A = (NQ.views.admin = {});
  const daysAgo = (iso) => (iso ? Math.round((new Date(E.today() + 'T00:00:00') - new Date(iso + 'T00:00:00')) / 86400000) : null);
  const usage = (s) => { const d = daysAgo(s.lastActive); return d == null ? NQ.badge('Belum login', 'mut') : d <= 7 ? NQ.badge('Aktif minggu ini', 'ok') : d <= 30 ? NQ.badge('Aktif bulan ini', 'info') : NQ.badge('Tidak aktif', 'mut'); };
  const guardianBadge = (s) => s.guardianStatus === 'linked' ? NQ.badge('Terhubung', 'ok', 'link') : s.guardianStatus === 'pending' ? NQ.badge('Kode dibagikan', 'info') : NQ.badge('Belum', 'mut');
  const privacy = NQ.notice('<b>Pembatasan akses.</b> Admin sekolah melihat data administratif dan penggunaan. Profil belajar, pola kesalahan, dan estimasi kompetensi siswa hanya dapat dibuka oleh guru pendamping dan wali yang terhubung.', 'p', 'lock');

  function metrics() {
    const d = D(), ss = d.students;
    const assessed = ss.filter((s) => E.doneAssessments(s.id).length).length;
    const activeT = d.teachers.filter((t) => t.status === 'Aktif').length;
    const plan = E.seatPlan();
    const completedMods = d.assignments.filter((a) => a.status === 'completed').length;
    const activeWeek = ss.filter((s) => { const x = daysAgo(s.lastActive); return x != null && x <= 7; }).length;
    return { ss: ss, assessed: assessed, activeT: activeT, plan: plan, completedMods: completedMods, activeWeek: activeWeek };
  }

  A.home = function () {
    const m = metrics(), d = D();
    const lic = d.license;
    const byPhase = ['A', 'B', 'C'].map((p) => ({ label: 'Fase ' + p, values: [m.ss.filter((s) => s.phase === p).length, m.ss.filter((s) => s.phase === p && E.doneAssessments(s.id).length).length] }));
    const tRows = d.teachers.map((t) => '<div class="mini-item">' + NQ.avatar(t.name, t.av, 34) + '<div class="mi-b"><b>' + esc(t.name) + '</b><small>' + esc(t.role) + ' · ' + E.studentsOf(t.id).length + ' siswa</small></div>' + NQ.badge(t.status, t.status === 'Aktif' ? 'ok' : 'warn') + '</div>').join('');
    return NQ.welcome('Ringkasan sekolah', esc(NQ.SCHOOL.name) + ' · ' + esc(d.admin.name) + ' (' + esc(d.admin.role) + ')', NQ.btn('Daftarkan siswa', 'openAddStudent', { cls: 'btn-s', icon: 'userPlus' }) + NQ.btn('Undang guru', 'openAddTeacher', { cls: 'btn-p', icon: 'mail' }), 'persona-admin-a', 'Ilustrasi kepala sekolah') +
      '<div class="stats">' + NQ.stat('Siswa terdaftar', m.ss.length, m.activeWeek + ' aktif minggu ini', 'users', 'p') + NQ.stat('Guru aktif', m.activeT, d.teachers.length - m.activeT + ' undangan menunggu', 'cap', 'info') + NQ.stat('Sudah mengikuti asesmen', m.assessed + '<small> / ' + m.ss.length + '</small>', 'Siswa dengan minimal satu asesmen', 'clipboard', 'ok') + NQ.stat('Kursi lisensi terpakai', m.ss.length + '<small> / ' + m.plan.seats + '</small>', 'Paket ' + m.plan.name + ' · ' + lic.status, 'ticket', 'warn') + '</div>' +
      '<div class="grid g-main"><div class="card"><div class="card-h"><div><h3>' + I('bar', 18) + 'Siswa per fase</h3><p>Terdaftar dibanding yang sudah mengikuti asesmen.</p></div></div><div class="card-b">' + NQ.vbars(byPhase, [{ label: 'Terdaftar', color: 'var(--p-l)' }, { label: 'Sudah asesmen', color: 'var(--p)' }], { label: 'Siswa per fase' }) + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h3>' + I('ticket', 18) + 'Status lisensi</h3><p>' + m.plan.name + ' · ' + esc(lic.period) + '</p></div>' + NQ.badge(lic.status, 'ok') + '</div><div class="card-b" style="display:flex;flex-direction:column;align-items:center;gap:12px">' + NQ.donut(m.ss.length, m.plan.seats, 'kursi') + (lic.upgrade ? NQ.notice('Permintaan upgrade ke <b>' + NQ.PRICING.plans.find((p) => p.id === lic.upgrade.plan).name + '</b>: ' + esc(lic.upgrade.status) + '.', 'info', 'clock') : '') + NQ.btn('Kelola lisensi', 'nav', { cls: 'btn-s btn-sm', iconR: 'arrowR', data: { page: 'license' } }) + '</div></div></div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><h3>' + I('cap', 18) + 'Guru & GPK</h3>' + NQ.btn('Kelola', 'nav', { cls: 'btn-g btn-sm', iconR: 'arrowR', data: { page: 'teachers' } }) + '</div><div class="card-b" style="padding-top:8px">' + tRows + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>' + I('pulse', 18) + 'Penggunaan platform</h3></div><div class="card-b stack">' +
      [['Siswa aktif minggu ini', m.activeWeek, m.ss.length], ['Siswa sudah asesmen', m.assessed, m.ss.length], ['Akun wali terhubung', m.ss.filter((s) => s.guardianStatus === 'linked').length, m.ss.length], ['Modul remediasi diselesaikan', m.completedMods, d.assignments.length]].map((r) => '<div><div class="row between small"><span>' + r[0] + '</span><b class="num">' + r[1] + ' / ' + r[2] + '</b></div>' + NQ.pbar(r[2] ? r[1] / r[2] : 0, 'var(--p)', 7) + '</div>').join('') + '</div></div></div>' + privacy;
  };

  A.students = function () {
    const d = D();
    const ph = NQ.state.ui.adminPhase || 'all';
    const list = d.students.filter((s) => ph === 'all' || s.phase === ph).slice().sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name));
    const rows = list.map((s) => {
      const t = E.teacher(s.teacherId);
      return '<tr class="rowsel" data-search="' + esc(s.name + ' ' + s.cls) + '"><td><div class="who">' + NQ.avatar(s.name, s.av, 34) + '<div><b>' + esc(s.name) + '</b><small>Kelas ' + s.cls + '</small></div></div></td><td>' + NQ.phaseBadge(s.phase) + '</td><td><select class="inp" style="height:34px;min-width:150px" data-change="setTeacher" data-sid="' + s.id + '" aria-label="Guru pendamping ' + esc(s.nick) + '">' + d.teachers.map((x) => '<option value="' + x.id + '"' + (x.id === s.teacherId ? ' selected' : '') + '>' + esc(x.short) + '</option>').join('') + '</select></td><td>' + NQ.badge(s.account, 'ok') + '</td><td>' + usage(s) + '<div class="small muted" style="margin-top:3px">' + (s.lastActive ? 'Terakhir ' + NQ.fmtDate(s.lastActive) : '') + '</div></td><td>' + (E.doneAssessments(s.id).length ? NQ.badge('Sudah', 'ok') : NQ.badge('Belum', 'mut')) + '</td><td>' + guardianBadge(s) + '</td><td>' + NQ.btn('Kode wali', 'openCode', { cls: 'btn-g btn-sm', icon: 'link', data: { sid: s.id } }) + '</td></tr>';
    }).join('');
    return NQ.pageHead('Manajemen siswa', 'Daftar siswa, guru pendamping, dan status akun. Akun anak dibuat dan dikelola oleh sekolah.', NQ.btn('Daftarkan siswa', 'openAddStudent', { cls: 'btn-p', icon: 'userPlus' })) +
      '<div class="row between">' + NQ.chips([{ id: 'all', label: 'Semua', count: d.students.length }].concat(['A', 'B', 'C'].map((p) => ({ id: p, label: 'Fase ' + p, count: d.students.filter((s) => s.phase === p).length }))), ph, 'setAdminPhase') + '<label class="search">' + I('search', 17) + '<input class="inp" id="admin-search" placeholder="Cari nama atau kelas" data-input="filterRows" data-target=".rowsel" aria-label="Cari siswa"></label></div>' +
      '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Siswa</th><th>Fase</th><th>Guru pendamping</th><th>Akun</th><th>Penggunaan</th><th>Asesmen</th><th>Akun wali</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' + privacy;
  };

  A.teachers = function () {
    const d = D();
    const cards = d.teachers.map((t) => {
      const ss = E.studentsOf(t.id);
      return '<div class="card card-b stack" style="gap:12px"><div class="row" style="flex-wrap:nowrap">' + NQ.avatar(t.name, t.av, 46) + '<div style="min-width:0;flex:1"><b>' + esc(t.name) + '</b><div class="small muted">' + esc(t.role) + '</div><div class="small muted">' + esc(t.email) + '</div></div>' + NQ.badge(t.status, t.status === 'Aktif' ? 'ok' : 'warn', t.status === 'Aktif' ? 'check' : 'mail') + '</div>' +
        '<div><div class="sec-t">Siswa yang didampingi (' + ss.length + ')</div><div class="members">' + (ss.length ? ss.map((s) => '<span class="mem">' + NQ.avatar(s.name, s.av, 22) + esc(s.nick) + ' <span class="muted" style="font-weight:500">Fase ' + s.phase + '</span></span>').join('') : '<span class="small muted">Belum ada siswa.</span>') + '</div></div>' +
        '<div class="row">' + NQ.btn('Atur siswa', 'openAssignStudents', { cls: 'btn-s btn-sm', icon: 'users', data: { tid: t.id } }) + (t.status !== 'Aktif' ? NQ.btn(t.inviteDate ? 'Undangan dikirim ulang ' + NQ.fmtDate(t.inviteDate) : 'Kirim ulang undangan', 'resendInvite', { cls: 'btn-g btn-sm', icon: 'send', data: { tid: t.id } }) : '') + '</div></div>';
    }).join('');
    return NQ.pageHead('Guru & GPK', 'Tambahkan guru, kirim undangan, dan atur penugasan siswa ke guru pendamping.', NQ.btn('Tambah / undang guru', 'openAddTeacher', { cls: 'btn-p', icon: 'userPlus' })) + '<div class="grid g3">' + cards + '</div>' + NQ.notice('Undangan pada demo bersifat simulasi: tidak ada email yang benar-benar dikirim.', 'mut', 'info');
  };

  A.license = function () {
    const d = D(), m = metrics(), lic = d.license;
    const plans = NQ.PRICING.plans.map((p) => {
      const cur = p.id === lic.plan;
      const req = lic.upgrade && lic.upgrade.plan === p.id;
      return '<div class="price' + (cur ? ' hl' : '') + '"><div class="row between"><h4>' + p.name + '</h4>' + (cur ? NQ.badge('Paket aktif', 'p', 'check') : req ? NQ.badge('Diminta', 'info', 'clock') : '') + '</div><div class="pv">' + p.price + '<small>' + p.per + '</small></div><p><b>' + p.seats + ' kursi siswa</b></p><p>' + p.desc + '</p>' + (!cur && p.seats > m.plan.seats ? NQ.btn(req ? 'Permintaan terkirim' : 'Ajukan upgrade', 'openUpgrade', { cls: req ? 'btn-s btn-sm' : 'btn-soft btn-sm', data: { plan: p.id }, disabled: !!req }) : '') + '</div>';
    }).join('');
    return NQ.pageHead('Manajemen lisensi', 'Status langganan sekolah dan penggunaan kursi siswa.') +
      '<div class="grid g-main"><div class="card card-b stack"><div class="row between"><div><span class="eyebrow">Langganan aktif</span><h3 style="font-size:22px;margin-top:6px">' + m.plan.name + ' · ' + m.plan.seats + ' siswa</h3><p class="muted">Periode ' + esc(lic.period) + '</p></div>' + NQ.badge(lic.status, 'ok', 'check') + '</div>' +
      '<div><div class="row between small"><span>Kursi terpakai</span><b class="num">' + m.ss.length + ' / ' + m.plan.seats + '</b></div>' + NQ.pbar(m.ss.length / m.plan.seats, 'var(--p)', 10) + '<p class="small muted" style="margin-top:6px">' + (m.plan.seats - m.ss.length) + ' kursi tersedia. Kursi terhitung saat siswa didaftarkan, bukan saat siswa login.</p></div>' +
      (lic.upgrade ? NQ.notice('Permintaan upgrade ke <b>' + NQ.PRICING.plans.find((p) => p.id === lic.upgrade.plan).name + '</b> dikirim ' + NQ.fmtDate(lic.upgrade.date) + '. Status: ' + esc(lic.upgrade.status) + '.', 'info', 'clock') : '') + '</div>' +
      '<div class="card card-b" style="display:grid;place-items:center">' + NQ.donut(m.ss.length, m.plan.seats, 'kursi') + '</div></div>' +
      '<div><div class="row between" style="margin-bottom:12px"><h3 style="font-size:17px">Pilihan paket</h3>' + NQ.badge('Harga simulasi, belum final', 'warn', 'info') + '</div><div class="grid g3">' + plans + '</div></div>' +
      NQ.notice('Tidak ada pembayaran sungguhan pada demo. Permintaan upgrade hanya tercatat sebagai simulasi.', 'mut', 'card');
  };

  A.reports = function () {
    const d = D(), m = metrics();
    const byPhase = ['A', 'B', 'C'].map((p) => {
      const ss = d.students.filter((s) => s.phase === p);
      const acts = d.assignments.filter((a) => a.status === 'completed' && ss.some((s) => s.id === a.sid)).length;
      const asm = ss.filter((s) => E.doneAssessments(s.id).length).length;
      return { label: 'Fase ' + p, values: [asm, acts] };
    });
    const teacherRows = d.teachers.filter((t) => t.status === 'Aktif').map((t) => {
      const ss = E.studentsOf(t.id);
      const asmCreated = d.assessments.filter((a) => a.by === t.id).length;
      const asg = d.assignments.filter((a) => a.by === t.id);
      return '<tr><td><div class="who">' + NQ.avatar(t.name, t.av, 32) + '<div><b>' + esc(t.name) + '</b><small>' + esc(t.role) + '</small></div></div></td><td class="num">' + ss.length + '</td><td class="num">' + asmCreated + '</td><td class="num">' + asg.length + '</td><td class="num">' + asg.filter((a) => a.status === 'completed').length + '</td></tr>';
    }).join('');
    const months = {};
    Object.keys(d.events).forEach((sid) => d.events[sid].forEach((e) => { const k = e.d.slice(0, 7); months[k] = months[k] || new Set(); months[k].add(sid); }));
    const monthRows = Object.keys(months).sort().map((k) => '<div><div class="row between small"><span>' + NQ.monthName(Number(k.slice(5, 7))) + ' ' + k.slice(0, 4) + '</span><b class="num">' + months[k].size + ' siswa aktif</b></div>' + NQ.pbar(months[k].size / d.students.length, 'var(--p)', 8) + '</div>').join('');
    return NQ.pageHead('Laporan institusi', 'Ringkasan penggunaan NUMERIQ di tingkat sekolah. Laporan ini tidak memuat hasil belajar individual.') +
      '<div class="stats">' + NQ.stat('Siswa menyelesaikan asesmen', m.assessed, 'dari ' + m.ss.length + ' siswa terdaftar', 'clipboard', 'p') + NQ.stat('Modul diselesaikan', m.completedMods, 'Total penugasan ' + d.assignments.length, 'puzzle', 'ok') + NQ.stat('Asesmen dibuat', d.assessments.length, 'Termasuk asesmen awal sekolah', 'file', 'info') + NQ.stat('Wali terhubung', d.students.filter((s) => s.guardianStatus === 'linked').length, 'Dengan persetujuan tercatat', 'link', 'warn') + '</div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><div><h3>Distribusi penggunaan per fase</h3><p>Jumlah siswa yang sudah asesmen dan modul yang diselesaikan.</p></div></div><div class="card-b">' + NQ.vbars(byPhase, [{ label: 'Siswa sudah asesmen', color: 'var(--p)' }, { label: 'Modul selesai', color: 'var(--d-af)' }], { label: 'Penggunaan per fase' }) + '</div></div>' +
      '<div class="card"><div class="card-h"><div><h3>Siswa aktif per bulan</h3><p>Siswa yang mengerjakan minimal satu aktivitas.</p></div></div><div class="card-b stack">' + monthRows + '</div></div></div>' +
      '<div class="card"><div class="card-h"><h3>Aktivitas guru</h3></div><div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Guru</th><th>Siswa</th><th>Asesmen dibuat</th><th>Modul ditugaskan</th><th>Modul selesai</th></tr></thead><tbody>' + teacherRows + '</tbody></table></div></div>' + privacy;
  };

  /* ---------- modals ---------- */
  NQ.modals.addTeacher = function () {
    const body = '<form data-form="addTeacher" id="t-form" class="stack"><div class="form-grid"><label class="field"><span>Nama lengkap & gelar</span><input class="inp" name="name" id="t-name" required placeholder="Ibu Maya Sari, S.Pd."></label><label class="field"><span>Email sekolah</span><input class="inp" type="email" name="email" id="t-email" required placeholder="nama@sekolah.demo"></label></div><label class="field"><span>Peran</span><select class="inp" name="role" id="t-role"><option>Guru Pendamping Khusus (GPK)</option><option>Guru Kelas</option><option>Guru Kelas & GPK</option></select></label>' + NQ.notice('Guru akan menerima undangan untuk membuat kata sandi sendiri (simulasi).', 'mut', 'mail') + '</form>';
    return { title: 'Tambah & undang guru', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="t-form">' + I('send', 16) + '<span>Kirim undangan</span></button>' };
  };
  NQ.modals.addStudent = function (m) {
    const d = D(), plan = E.seatPlan();
    const full = d.students.length >= plan.seats;
    const body = (full ? NQ.notice('Kursi lisensi sudah penuh (' + d.students.length + '/' + plan.seats + '). Ajukan upgrade untuk menambah siswa.', 'warn', 'alert') : '') + '<form data-form="addStudent" id="s-form" class="stack"><div class="form-grid"><label class="field"><span>Nama lengkap siswa</span><input class="inp" name="name" id="s-name" required placeholder="Nama siswa (fiktif)"></label><label class="field"><span>Tanggal lahir</span><input class="inp" type="date" name="dob" id="s-dob" required></label><label class="field"><span>Kelas</span><select class="inp" name="grade" id="s-grade">' + [1, 2, 3, 4, 5, 6].map((g) => '<option value="' + g + '">Kelas ' + g + ' · Fase ' + NQ.phaseOfGrade(g) + '</option>').join('') + '</select><small>Fase ditentukan otomatis dari kelas.</small></label><label class="field"><span>Rombel</span><input class="inp" name="cls" id="s-cls" placeholder="Contoh: 3B"></label><label class="field"><span>Guru pendamping</span><select class="inp" name="teacherId" id="s-teacher">' + d.teachers.map((t) => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join('') + '</select></label><label class="field"><span>Nama wali</span><input class="inp" name="guardian" id="s-guardian" placeholder="Nama orang tua / wali"></label></div>' + (m.err ? '<p class="form-err">' + esc(m.err) + '</p>' : '') + NQ.notice('Setelah didaftarkan, sekolah membagikan <b>kode tautan wali</b>. Orang tua memakai kode itu untuk menghubungkan akun dan memberikan persetujuan.', 'p', 'link') + '</form>';
    return { title: 'Daftarkan siswa', sub: plan.name + ' · ' + d.students.length + '/' + plan.seats + ' kursi terpakai', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="s-form"' + (full ? ' disabled' : '') + '>' + I('userPlus', 16) + '<span>Daftarkan</span></button>', size: 'mid' };
  };
  NQ.modals.code = function (m) {
    const s = E.student(m.sid);
    const body = '<p>Bagikan kode berikut kepada wali <b>' + esc(s.name) + '</b> melalui jalur resmi sekolah (surat atau pertemuan wali murid).</p><div style="text-align:center;padding:20px;border:2px dashed var(--bd2);border-radius:16px"><div class="small muted">Kode tautan wali</div><div class="mono" style="font-size:30px;font-weight:600;letter-spacing:.06em;margin-top:6px;user-select:all">' + esc(s.parentCode) + '</div><div class="small muted" style="margin-top:6px">Wali juga diminta memasukkan tanggal lahir anak untuk verifikasi.</div></div>' + NQ.notice('Status saat ini: ' + (s.guardianStatus === 'linked' ? 'akun wali sudah terhubung (' + esc(s.guardian) + ').' : 'akun wali belum terhubung.'), s.guardianStatus === 'linked' ? 'ok' : 'mut', 'info');
    return { title: 'Kode tautan wali', body: body, foot: NQ.btn('Salin kode', 'copyCode', { cls: 'btn-s', icon: 'file', data: { code: s.parentCode } }) + NQ.btn('Selesai', 'closeModal', { cls: 'btn-p' }) };
  };
  NQ.modals.assignStudents = function (m) {
    const t = E.teacher(m.tid), d = D();
    const body = '<form data-form="assignStudents" id="as-st-form" class="stack"><input type="hidden" name="tid" value="' + t.id + '"><p class="muted">Pilih siswa yang didampingi ' + esc(t.name) + '. Siswa yang dipindahkan akan hilang dari dashboard guru sebelumnya.</p><div class="grid g2" style="gap:10px">' + d.students.slice().sort((a, b) => a.grade - b.grade).map((s) => { const on = s.teacherId === t.id; const cur = E.teacher(s.teacherId); return '<label class="check' + (on ? ' on' : '') + '"><input type="checkbox" name="sid" value="' + s.id + '"' + (on ? ' checked' : '') + '><span class="ck-b"><b>' + esc(s.name) + '</b><small>Kelas ' + s.cls + ' · Fase ' + s.phase + (on ? '' : ' · saat ini: ' + esc(cur.short)) + '</small></span></label>'; }).join('') + '</div></form>';
    return { title: 'Atur siswa · ' + esc(t.short), body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="as-st-form">' + I('check', 16) + '<span>Simpan penugasan</span></button>', size: 'mid' };
  };
  NQ.modals.upgrade = function (m) {
    const p = NQ.PRICING.plans.find((x) => x.id === m.plan);
    const body = '<p>Ajukan perubahan paket dari <b>' + E.seatPlan().name + '</b> ke <b>' + p.name + '</b> (' + p.seats + ' kursi, ' + p.price + p.per + ' — harga simulasi).</p><form data-form="upgrade" id="up-form" class="stack"><input type="hidden" name="plan" value="' + p.id + '"><label class="field"><span>Catatan untuk tim NUMERIQ</span><textarea class="inp" name="note" id="up-note" placeholder="Contoh: tahun ajaran depan ada 2 kelas inklusi baru."></textarea></label></form>' + NQ.notice('Ini hanya permintaan. Tidak ada tagihan atau pembayaran yang diproses pada demo.', 'mut', 'card');
    return { title: 'Ajukan upgrade lisensi', body: body, foot: NQ.btn('Batal', 'closeModal') + '<button class="btn btn-p" type="submit" form="up-form">' + I('send', 16) + '<span>Kirim permintaan</span></button>' };
  };

  /* ---------- actions ---------- */
  Object.assign(NQ.actions, {
    setAdminPhase(ds) { NQ.state.ui.adminPhase = ds.v; NQ.render(); },
    openAddTeacher() { NQ.openModal({ type: 'addTeacher' }); },
    openAddStudent() { NQ.openModal({ type: 'addStudent' }); },
    openCode(ds) { NQ.openModal({ type: 'code', sid: ds.sid }); },
    openAssignStudents(ds) { NQ.openModal({ type: 'assignStudents', tid: ds.tid }); },
    openUpgrade(ds) { NQ.openModal({ type: 'upgrade', plan: ds.plan }); },
    resendInvite(ds) { E.resendInvite(ds.tid); NQ.toast('Undangan dikirim ulang (simulasi).'); NQ.render(); },
    copyCode(ds) {
      try { navigator.clipboard.writeText(ds.code).then(() => NQ.toast('Kode disalin.'), () => NQ.toast('Pilih kode lalu salin secara manual.', 'warn')); }
      catch (e) { NQ.toast('Pilih kode lalu salin secara manual.', 'warn'); }
    }
  });
  NQ.inputs.setTeacher = function (el) { E.setTeacher(el.dataset.sid, el.value); NQ.toast('Guru pendamping ' + E.student(el.dataset.sid).nick + ' diperbarui.'); NQ.render(); };
  Object.assign(NQ.forms, {
    addTeacher(fd) { const t = E.addTeacher({ name: fd.get('name'), email: fd.get('email'), role: fd.get('role') }); NQ.state.ui.modal = null; NQ.toast('Undangan untuk ' + t.name + ' tercatat (simulasi).'); NQ.go('teachers'); },
    addStudent(fd) {
      const r = E.addStudent({ name: fd.get('name'), dob: fd.get('dob'), grade: fd.get('grade'), cls: fd.get('cls'), teacherId: fd.get('teacherId'), guardian: fd.get('guardian') });
      if (r.error) { NQ.state.ui.modal.err = r.error; NQ.render(); return; }
      NQ.toast(r.student.name + ' terdaftar di Fase ' + r.student.phase + '.');
      NQ.openModal({ type: 'code', sid: r.student.id });
    },
    assignStudents(fd) {
      const tid = fd.get('tid'), sids = fd.getAll('sid');
      D().students.forEach((s) => { if (sids.indexOf(s.id) >= 0) s.teacherId = tid; });
      const orphan = D().students.filter((s) => s.teacherId === tid && sids.indexOf(s.id) < 0);
      NQ.store.save();
      NQ.state.ui.modal = null;
      NQ.toast('Penugasan siswa disimpan.' + (orphan.length ? ' ' + orphan.length + ' siswa tetap pada guru ini; pindahkan melalui guru lain.' : ''));
      NQ.render();
    },
    upgrade(fd) { E.requestUpgrade(fd.get('plan'), fd.get('note')); NQ.state.ui.modal = null; NQ.toast('Permintaan upgrade terkirim (simulasi).'); NQ.render(); }
  });
})();
