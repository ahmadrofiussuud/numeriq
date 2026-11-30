/* NUMERIQ — learning engine (frontend simulation)
   - Bayesian Knowledge Tracing per Knowledge Component (KC)
   - Rule-based error pattern analysis
   - Adaptive learning grouping
   Semua perhitungan berjalan di browser pada data fiktif; bukan hasil tervalidasi. */
(function () {
  const NQ = window.NQ;
  const E = (NQ.E = {});

  /* ---------- store ---------- */
  NQ.store = {
    key: 'numeriq-demo-data',
    data: null,
    load() {
      try {
        const raw = localStorage.getItem(this.key);
        if (raw) {
          const d = JSON.parse(raw);
          if (d && d.v === NQ.DATA_VERSION) { this.data = d; return; }
        }
      } catch (e) { /* storage unavailable */ }
      this.fresh();
    },
    fresh() {
      this.data = NQ.makeSeed();
      // fill computed "after" values for seeded completed assignments
      this.data.assignments.forEach((a) => {
        if (a.status === 'completed' && a.result && a.result.after == null) {
          const m = NQ.MOD[a.moduleId];
          a.result.after = E.kcState(a.sid, m.kc).L;
        }
      });
    },
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* ignore */ } },
    reset() { this.fresh(); this.save(); }
  };
  const D = () => NQ.store.data;

  E.today = function () {
    const d = new Date();
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return iso < NQ.TODAY ? NQ.TODAY : iso;
  };

  /* ---------- BKT ---------- */
  E.BKT = { L0: 0.3, T: 0.15, G: 0.2, S: 0.1 };
  E.THRESH = { mastered: 0.85, developing: 0.6, minEvidence: 3 };
  E.trace = function (obs, p) {
    p = p || E.BKT;
    let L = p.L0;
    const steps = [];
    obs.forEach((c, i) => {
      const prior = L;
      const num = c ? L * (1 - p.S) : L * p.S;
      const den = c ? L * (1 - p.S) + (1 - L) * p.G : L * p.S + (1 - L) * (1 - p.G);
      const post = den ? num / den : L;
      L = post + (1 - post) * p.T;
      steps.push({ i: i + 1, c: c, prior: prior, post: post, next: L });
    });
    return { L: L, steps: steps };
  };
  E.status = (n, L) => (n === 0 ? 'none' : n < E.THRESH.minEvidence ? 'insufficient' : L >= E.THRESH.mastered ? 'mastered' : L >= E.THRESH.developing ? 'developing' : 'needs');

  /* ---------- lookups ---------- */
  E.student = (id) => D().students.find((s) => s.id === id);
  E.teacher = (id) => D().teachers.find((t) => t.id === id);
  E.parent = (id) => D().parents.find((p) => p.id === id);
  E.events = (sid) => D().events[sid] || [];
  E.studentsOf = (tid) => D().students.filter((s) => s.teacherId === tid);
  E.reviewKey = (sid, kc, code) => sid + '|' + kc + '|' + code;

  E.kcState = function (sid, kcId, opt) {
    opt = opt || {};
    let evs = E.events(sid).filter((e) => e.kc === kcId);
    if (opt.until) evs = evs.filter((e) => e.d <= opt.until);
    const obs = evs.map((e) => (e.c ? 1 : 0));
    const tr = E.trace(obs);
    const counts = {};
    evs.forEach((e) => { if (!e.c && e.e) counts[e.e] = (counts[e.e] || 0) + 1; });
    const patterns = Object.keys(counts).map((code) => {
      const rv = D().reviews[E.reviewKey(sid, kcId, code)] || null;
      return {
        code: code,
        eff: rv && rv.status === 'corrected' ? rv.to : code,
        count: counts[code],
        review: rv ? rv.status : 'pending',
        level: counts[code] >= 2 ? 'pattern' : 'single',
        items: evs.filter((e) => e.e === code)
      };
    }).sort((a, b) => b.count - a.count);
    const L = obs.length ? tr.L : E.BKT.L0;
    return {
      id: kcId, kc: NQ.KCS[kcId], evs: evs, obs: obs, n: obs.length, L: L,
      series: [E.BKT.L0].concat(tr.steps.map((s) => s.next)),
      steps: tr.steps, status: E.status(obs.length, L), patterns: patterns,
      correct: obs.filter((x) => x).length
    };
  };

  E.profile = function (sid, opt) {
    const s = E.student(sid);
    const kcs = NQ.kcsOfPhase(s.phase).map((k) => E.kcState(sid, k.id, opt));
    const count = (list) => list.reduce((acc, k) => { acc[k.status] = (acc[k.status] || 0) + 1; return acc; }, {});
    const byDomain = {};
    NQ.DOMAIN_ORDER.forEach((d) => {
      const list = kcs.filter((k) => k.kc.domain === d);
      const seen = list.filter((k) => k.n > 0);
      byDomain[d] = { list: list, avg: seen.length ? seen.reduce((a, k) => a + k.L, 0) / seen.length : null, counts: count(list) };
    });
    const toReview = [];
    kcs.forEach((k) => k.patterns.forEach((p) => { if (p.level === 'pattern' && p.review === 'pending') toReview.push(Object.assign({ kcId: k.id, sid: sid }, p)); }));
    return {
      s: s, kcs: kcs, byDomain: byDomain, counts: count(kcs),
      assessed: E.events(sid).length > 0,
      needs: kcs.filter((k) => k.status === 'needs'),
      toReview: toReview
    };
  };

  /* ---------- modules & assignments ---------- */
  E.moduleFor = function (kcId, code) {
    const list = NQ.MODULES.filter((m) => m.kc === kcId);
    const ready = list.filter((m) => !m.draft);
    return ready.find((m) => !code || m.errors.indexOf(code) >= 0) || ready[0] || list[0] || null;
  };
  E.assignmentsOf = (sid) => D().assignments.filter((a) => a.sid === sid);
  E.pendingAssessments = (sid) => D().assessments.filter((a) => a.students.indexOf(sid) >= 0 && !a.done[sid]);
  E.doneAssessments = (sid) => D().assessments.filter((a) => a.done[sid]);

  /* ---------- adaptive grouping ---------- */
  E.groups = function (tid, phaseFilter) {
    const students = E.studentsOf(tid).filter((s) => !phaseFilter || s.phase === phaseFilter);
    const clusters = {};
    const review = [];
    const insufficient = [];
    const ensure = (kcId) => {
      if (!clusters[kcId]) {
        const kc = NQ.KCS[kcId];
        clusters[kcId] = { key: kcId, kc: kc, domain: kc.domain, phase: kc.phase, members: [], removed: [], changes: [] };
      }
      return clusters[kcId];
    };
    const profiles = {};
    students.forEach((s) => {
      const p = E.profile(s.id);
      profiles[s.id] = p;
      if (!p.assessed) return;
      p.kcs.forEach((k) => {
        if (k.status === 'needs') {
          const strong = k.patterns.filter((x) => x.level === 'pattern' && x.review !== 'rejected');
          if (strong.length) ensure(k.id).members.push({ sid: s.id, st: k, basis: 'auto', patterns: strong });
          else if (!D().reviewDismissed[s.id + '|' + k.id]) review.push({ sid: s.id, st: k, reason: k.patterns.length ? 'Estimasi rendah, pola kesalahan belum berulang atau ditolak guru' : 'Estimasi rendah tanpa kode pola kesalahan' });
        } else if (k.status === 'insufficient' && k.patterns.length) {
          insufficient.push({ sid: s.id, st: k });
        }
      });
    });
    // teacher overrides
    Object.keys(D().groupOverrides).forEach((kcId) => {
      const ov = D().groupOverrides[kcId];
      const kc = NQ.KCS[kcId];
      if (phaseFilter && kc.phase !== phaseFilter) return;
      (ov.added || []).forEach((sid) => {
        const s = E.student(sid);
        if (!s || s.teacherId !== tid) return;
        const c = ensure(kcId);
        if (!c.members.find((m) => m.sid === sid)) c.members.push({ sid: sid, st: E.kcState(sid, kcId), basis: 'manual', patterns: [] });
        const ri = review.findIndex((r) => r.sid === sid && r.st.id === kcId);
        if (ri >= 0) review.splice(ri, 1);
        const ii = insufficient.findIndex((r) => r.sid === sid && r.st.id === kcId);
        if (ii >= 0) insufficient.splice(ii, 1);
      });
    });
    Object.values(clusters).forEach((c) => {
      const ov = D().groupOverrides[c.key] || {};
      const removed = ov.removed || [];
      c.removed = c.members.filter((m) => removed.indexOf(m.sid) >= 0);
      c.members = c.members.filter((m) => removed.indexOf(m.sid) < 0);
      const ap = D().groupApprovals[c.key];
      c.approval = ap || null;
      if (ap) {
        ap.members.forEach((sid) => {
          const s = E.student(sid);
          if (!s || s.teacherId !== tid) return;
          if (!c.members.find((m) => m.sid === sid) && removed.indexOf(sid) < 0) {
            c.changes.push({ sid: sid, st: E.kcState(sid, c.key) });
          }
        });
        c.newSinceApproval = c.members.filter((m) => ap.members.indexOf(m.sid) < 0).map((m) => m.sid);
      }
      c.module = E.moduleFor(c.key, c.members[0] && c.members[0].patterns[0] ? c.members[0].patterns[0].eff : null);
    });
    const list = Object.values(clusters).filter((c) => c.members.length || c.changes.length || c.removed.length);
    return { clusters: list, review: review, insufficient: insufficient, profiles: profiles };
  };

  /* ---------- mutations ---------- */
  const save = () => NQ.store.save();
  E.touch = (sid) => { const s = E.student(sid); if (s) s.lastActive = E.today(); };

  E.recordAssessment = function (sid, asmId, answers) {
    const asm = D().assessments.find((a) => a.id === asmId);
    const d = E.today();
    answers.forEach((ans) => {
      const it = ans.item, opt = it.options[ans.opt];
      D().events[sid] = D().events[sid] || [];
      D().events[sid].push({ kc: it.kc, c: opt.c ? 1 : 0, e: opt.c ? null : opt.e || null, d: d, src: asmId, q: it.prompt, a: opt.t, key: it.options.find((o) => o.c).t, item: it.id });
    });
    asm.done[sid] = d;
    E.touch(sid);
    D().log.push({ sid: sid, type: 'assessment', title: asm.title, date: d });
    save();
  };

  E.completeModule = function (sid, moduleId, assignmentId, results, hints, mode) {
    const m = NQ.MOD[moduleId];
    const d = E.today();
    E.touch(sid);
    if (mode === 'practice') {
      D().log.push({ sid: sid, type: 'practice', title: 'Latihan bebas: ' + m.name, date: d, hints: hints });
      save();
      return null;
    }
    const before = E.kcState(sid, m.kc);
    D().events[sid] = D().events[sid] || [];
    results.forEach((r) => D().events[sid].push({ kc: m.kc, c: r.c ? 1 : 0, e: r.c ? null : r.e || null, d: d, src: assignmentId || 'self:' + moduleId, q: 'Modul ' + m.name + ': ' + r.prompt, a: r.c ? 'Sesuai kunci (percobaan pertama)' : 'Belum sesuai pada percobaan pertama', key: null }));
    const after = E.kcState(sid, m.kc);
    const res = { score: results.filter((r) => r.c).length, total: results.length, before: before.n ? before.L : null, after: after.L, hints: hints, date: d };
    if (assignmentId) {
      const a = D().assignments.find((x) => x.id === assignmentId);
      if (a) { a.status = 'completed'; a.result = res; }
    }
    D().log.push({ sid: sid, type: 'module', title: m.name, date: d, hints: hints });
    save();
    return res;
  };

  E.assign = function (moduleId, sids, level, due, by, note) {
    const created = [];
    sids.forEach((sid) => {
      const exists = D().assignments.find((a) => a.sid === sid && a.moduleId === moduleId && a.status !== 'completed');
      if (exists) return;
      const a = { id: 'as' + Date.now().toString(36) + Math.floor(Math.random() * 1000), moduleId: moduleId, sid: sid, by: by, level: level, date: E.today(), due: due, status: 'assigned', note: note || '' };
      D().assignments.push(a);
      created.push(a);
    });
    save();
    return created;
  };

  E.review = function (sid, kcId, code, status, to) {
    const k = E.reviewKey(sid, kcId, code);
    if (status === 'pending') delete D().reviews[k];
    else D().reviews[k] = { status: status, to: to || null, date: E.today() };
    save();
  };

  E.groupOverride = function (kcId, sid, op) {
    const ov = (D().groupOverrides[kcId] = D().groupOverrides[kcId] || { added: [], removed: [] });
    const rm = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); };
    if (op === 'remove') { rm(ov.added, sid); if (ov.removed.indexOf(sid) < 0) ov.removed.push(sid); }
    if (op === 'restore') rm(ov.removed, sid);
    if (op === 'add') { rm(ov.removed, sid); if (ov.added.indexOf(sid) < 0) ov.added.push(sid); }
    save();
  };
  E.approveGroup = function (kcId, tid, sids, moduleId) {
    D().groupApprovals[kcId] = { date: E.today(), by: tid, members: sids.slice(), moduleId: moduleId };
    save();
  };
  E.dismissReview = function (sid, kcId) { D().reviewDismissed[sid + '|' + kcId] = true; save(); };

  E.createAssessment = function (o) {
    const a = { id: 'asm-' + Date.now().toString(36), title: o.title, phase: o.phase, by: o.by, created: E.today(), due: o.due, students: o.sids, done: {} };
    D().assessments.push(a);
    save();
    return a;
  };

  E.addNote = function (sid, by, text) {
    (D().notes[sid] = D().notes[sid] || []).push({ by: by, date: E.today(), text: text });
    save();
  };

  /* admin */
  E.seatPlan = () => NQ.PRICING.plans.find((p) => p.id === D().license.plan);
  E.addTeacher = function (o) {
    const t = { id: 't' + Date.now().toString(36), name: o.name, short: o.name.split(',')[0], role: o.role, email: o.email, status: 'Undangan terkirim', av: '#8C7AE6', joined: null };
    D().teachers.push(t);
    save();
    return t;
  };
  E.addStudent = function (o) {
    if (D().students.length >= E.seatPlan().seats) return { error: 'Kursi lisensi sudah penuh. Ajukan upgrade paket untuk menambah siswa.' };
    const grade = Number(o.grade);
    const code = 'BC-' + grade + String.fromCharCode(65 + Math.floor(Math.random() * 3)) + '-' + String(1000 + Math.floor(Math.random() * 8999));
    const s = { id: 's' + Date.now().toString(36), name: o.name, nick: o.name.split(' ')[0], grade: grade, cls: o.cls || grade + 'A', phase: NQ.phaseOfGrade(grade), teacherId: o.teacherId, parentCode: code, dob: o.dob || '', av: '#7C6CD6', guardian: o.guardian || '—', guardianStatus: 'pending', account: 'Aktif', lastActive: null };
    D().students.push(s);
    D().events[s.id] = [];
    save();
    return { student: s };
  };
  E.setTeacher = function (sid, tid) { const s = E.student(sid); if (s) s.teacherId = tid; save(); };
  E.requestUpgrade = function (plan, note) { D().license.upgrade = { plan: plan, note: note, date: E.today(), status: 'Menunggu konfirmasi tim NUMERIQ' }; save(); };
  E.resendInvite = function (tid) { const t = E.teacher(tid); if (t) t.inviteDate = E.today(); save(); };

  /* parent linking */
  E.verifyLink = function (code, dob) {
    const s = D().students.find((x) => x.parentCode.toUpperCase() === String(code || '').trim().toUpperCase());
    if (!s) return { error: 'Kode tautan tidak ditemukan. Periksa kembali kode dari sekolah.' };
    if (s.dob && s.dob !== dob) return { error: 'Tanggal lahir anak tidak cocok dengan data sekolah.' };
    return { student: s };
  };
  E.linkChild = function (pid, sid) {
    const p = E.parent(pid), s = E.student(sid);
    if (p.children.indexOf(sid) < 0) p.children.push(sid);
    p.consentAt = E.today();
    s.guardianStatus = 'linked';
    s.guardian = p.name;
    save();
  };

  /* history for a student (grouped) */
  E.history = function (sid) {
    const groups = {};
    E.events(sid).forEach((e) => {
      const k = e.src + '|' + e.d;
      (groups[k] = groups[k] || { src: e.src, d: e.d, evs: [] }).evs.push(e);
    });
    const out = Object.values(groups).map((g) => {
      let title, type;
      const asm = D().assessments.find((a) => a.id === g.src);
      const asg = D().assignments.find((a) => a.id === g.src);
      if (asm) { title = asm.title; type = 'assessment'; }
      else if (asg) { title = NQ.MOD[asg.moduleId].name; type = 'module'; }
      else if (g.src.indexOf('self:') === 0) { title = NQ.MOD[g.src.slice(5)].name; type = 'module'; }
      else { title = 'Latihan kelas terpantau'; type = 'practice'; }
      return Object.assign(g, { title: title, type: type });
    });
    D().log.filter((l) => l.sid === sid && l.type === 'practice').forEach((l) => out.push({ src: 'log', d: l.date, evs: [], title: l.title, type: 'free' }));
    return out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  };
})();
