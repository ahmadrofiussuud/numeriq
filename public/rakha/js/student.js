/* NUMERIQ — Student dashboard (ramah anak, tanpa ranking) */
(function () {
  const NQ = window.NQ;
  const E = NQ.E, I = NQ.icon, esc = NQ.esc;
  const D = () => NQ.store.data;
  const S = (NQ.views.student = {});
  const me = () => E.student(NQ.state.session.id);
  const COLORS = ['#5F43B2', '#4CC3A0', '#F28B74', '#62B2EA', '#E7A93B'];
  const compColor = { tenframe: '#F28B74', numberline: '#62B2EA', blocks: '#4CC3A0', choice: '#5F43B2', story: '#E7A93B' };

  function activities(s) {
    const asg = E.assignmentsOf(s.id);
    return {
      pendingAsm: E.pendingAssessments(s.id),
      todo: asg.filter((a) => a.status !== 'completed'),
      done: asg.filter((a) => a.status === 'completed'),
      log: D().log.filter((l) => l.sid === s.id)
    };
  }
  function doneCount(s) {
    const a = activities(s);
    return E.doneAssessments(s.id).length + a.done.length + a.log.filter((l) => l.type === 'practice').length;
  }

  function taskCard(kind, title, sub, act, data, color, icon, btn) {
    const attrs = Object.keys(data).map((k) => ' data-' + k + '="' + esc(data[k]) + '"').join('');
    return '<div class="task"><span class="ti" style="background:' + color + '">' + I(icon, 30) + '</span><div><b>' + esc(title) + '</b><small>' + sub + '</small></div><button class="btn btn-p btn-lg" data-act="' + act + '"' + attrs + '>' + I('play', 18) + '<span>' + btn + '</span></button></div>';
  }

  S.home = function () {
    const s = me();
    const a = activities(s);
    const p = E.profile(s.id);
    const tasks = a.pendingAsm.map((x) => taskCard('asm', x.title, 'Asesmen · ' + NQ.ITEMBANK[x.phase].length + ' soal · tenggat ' + NQ.fmtDate(x.due), 'startAsm', { id: x.id }, '#5F43B2', 'clipboard', 'Mulai'))
      .concat(a.todo.map((x) => { const m = NQ.MOD[x.moduleId]; return taskCard('mod', m.name, 'Dari ' + esc(E.teacher(x.by).short) + ' · ' + m.items.length + ' langkah · ± ' + m.dur + ' menit', 'startMod', { mod: m.id, asg: x.id }, compColor[m.comp[0]], NQ.COMPONENTS[m.comp[0]].icon, 'Mainkan'); })).join('');
    const assignedIds = a.todo.map((x) => x.moduleId);
    const recs = p.needs.map((k) => E.moduleFor(k.id)).filter((m) => m && !m.draft && assignedIds.indexOf(m.id) < 0);
    const learning = p.kcs.filter((k) => k.status === 'needs' || k.status === 'developing').slice(0, 3);
    const mastered = p.counts.mastered || 0;
    const hist = E.history(s.id).slice(0, 4);
    const bubble = a.pendingAsm.length ? 'Ada asesmen baru untukmu. Kerjakan pelan-pelan, ya!' : a.todo.length ? 'Gurumu menyiapkan aktivitas seru. Ayo coba!' : 'Kamu sudah menyelesaikan semua tugas. Hebat!';
    return '<div class="kid-hero"><div class="kh-t"><h1>Halo, ' + esc(s.nick) + '!</h1><p>Kelas ' + s.cls + ' · ' + esc(NQ.SCHOOL.name) + '</p><div class="bubble">' + esc(bubble) + '</div></div>' + NQ.img(NQ.kidArt(s.id), 'Siswa bersemangat belajar', 'kh-art') + '</div>' +
      '<section class="kid-sec"><h2>' + I('flag', 22) + 'Yang perlu dikerjakan</h2><div class="stack">' + (tasks || '<div class="task"><span class="ti" style="background:var(--k-mint)">' + I('check', 30) + '</span><div><b>Semua tugas selesai!</b><small>Kamu bisa mencoba aktivitas di Ruang Latihan.</small></div><button class="btn btn-s btn-lg" data-act="nav" data-page="activities">Ruang Latihan</button></div>') + '</div></section>' +
      '<div class="grid g2"><section class="kid-sec"><h2>' + I('star', 22) + 'Progres belajarku</h2><div class="card card-b stack"><div class="row" style="gap:18px;flex-wrap:nowrap">' + NQ.ring(p.kcs.length ? mastered / p.kcs.length : 0, 86, 'var(--k-mint)', mastered + '') + '<div><b class="kid-t" style="font-size:18px">' + mastered + ' kemampuan sudah kamu kuasai</b><p class="muted">Kamu sudah menyelesaikan ' + doneCount(s) + ' aktivitas. Terus semangat!</p></div></div>' +
      (learning.length ? '<div><div class="sec-t">Sedang kamu pelajari</div><div class="stack s8">' + learning.map((k) => '<div class="skill"><span class="sk-i" style="background:' + NQ.DOMAINS[k.kc.domain].light + ';color:' + NQ.DOMAINS[k.kc.domain].color + '">' + I('sparkle', 18) + '</span><b>' + esc(k.kc.idn) + '</b></div>').join('') + '</div></div>' : '') +
      '<button class="linkbtn" data-act="nav" data-page="progress">Lihat semua progres' + I('arrowR', 15) + '</button></div></section>' +
      '<section class="kid-sec"><h2>' + I('bulb', 22) + 'Rekomendasi untukmu</h2><div class="stack">' + (recs.length ? recs.slice(0, 2).map((m) => '<button class="play" data-act="startMod" data-mod="' + m.id + '" data-mode="practice"><span class="pi" style="background:' + compColor[m.comp[0]] + '">' + I(NQ.COMPONENTS[m.comp[0]].icon, 26) + '</span><b>' + esc(m.name) + '</b><small>' + esc(NQ.COMPONENTS[m.comp[0]].name) + ' · latihan bebas</small></button>').join('') : '<div class="card card-b"><p class="muted">Belum ada rekomendasi tambahan. Coba aktivitas di Ruang Latihan!</p></div>') + '</div></section></div>' +
      '<section class="kid-sec"><h2>' + I('clock', 22) + 'Yang sudah kamu kerjakan</h2><div class="card card-b"><div class="stack s8">' + (hist.length ? hist.map((h) => '<div class="mini-item"><span class="hist-ic t-ok">' + I('check', 18) + '</span><div class="mi-b"><b>' + esc(h.type === 'practice' ? 'Latihan di kelas' : h.title) + '</b><small>' + NQ.fmtDate(h.d) + '</small></div><span class="bdg t-ok">Hebat, kamu sudah berlatih!</span></div>').join('') : '<p class="muted">Belum ada aktivitas.</p>') + '</div></div></section>';
  };

  S.assess = function () {
    const s = me();
    const pend = E.pendingAssessments(s.id), done = E.doneAssessments(s.id);
    return '<div class="kid-hero"><div class="kh-t"><h1>Asesmen</h1><p>Asesmen membantu gurumu memilih aktivitas yang paling pas untukmu. Tidak ada nilai merah, jadi santai saja!</p></div>' + NQ.img('scene-kuis-tablet', 'Siswa menjawab soal di tablet', 'kh-art') + '</div>' +
      '<section class="kid-sec"><h2>Siap dikerjakan</h2><div class="stack">' + (pend.length ? pend.map((x) => taskCard('asm', x.title, NQ.ITEMBANK[x.phase].length + ' soal · satu soal per layar · tenggat ' + NQ.fmtDate(x.due), 'startAsm', { id: x.id }, '#5F43B2', 'clipboard', 'Mulai')).join('') : '<div class="card card-b"><p class="muted">Tidak ada asesmen yang menunggu. Kerja bagus!</p></div>') + '</div></section>' +
      '<section class="kid-sec"><h2>Sudah selesai</h2><div class="stack">' + (done.length ? done.map((x) => '<div class="task"><span class="ti" style="background:var(--k-mint)">' + I('check', 30) + '</span><div><b>' + esc(x.title) + '</b><small>Selesai ' + NQ.fmtDate(x.done[s.id]) + ' · Terima kasih sudah mencoba!</small></div><span class="bdg t-ok">' + I('star', 13) + 'Selesai</span></div>').join('') : '<div class="card card-b"><p class="muted">Belum ada.</p></div>') + '</div></section>';
  };

  S.activities = function () {
    const s = me();
    const a = activities(s);
    const phaseMods = NQ.MODULES.filter((m) => m.phase === s.phase && !m.draft);
    return '<div class="kid-hero"><div class="kh-t"><h1>Aktivitas</h1><p>Main sambil belajar! Tugas dari guru ada di atas, dan kamu bebas mencoba Ruang Latihan kapan saja.</p></div>' + NQ.img('scene-tenframe-blocks', 'Siswa belajar dengan ten frame dan balok', 'kh-art') + '</div>' +
      '<section class="kid-sec"><h2>' + I('flag', 22) + 'Tugas dari guru</h2><div class="stack">' + (a.todo.length ? a.todo.map((x) => { const m = NQ.MOD[x.moduleId]; return taskCard('mod', m.name, (x.note ? esc(x.note) + ' · ' : '') + m.items.length + ' langkah · tenggat ' + NQ.fmtDate(x.due), 'startMod', { mod: m.id, asg: x.id }, compColor[m.comp[0]], NQ.COMPONENTS[m.comp[0]].icon, 'Mainkan'); }).join('') : '<div class="card card-b"><p class="muted">Tidak ada tugas modul saat ini.</p></div>') +
      a.done.map((x) => { const m = NQ.MOD[x.moduleId]; return '<div class="task" style="border-style:dashed"><span class="ti" style="background:var(--k-mint)">' + I('check', 30) + '</span><div><b>' + esc(m.name) + '</b><small>Selesai ' + NQ.fmtDate(x.result.date) + ' · Kamu semakin memahami konsep ini.</small></div><button class="btn btn-s" data-act="startMod" data-mod="' + m.id + '" data-mode="practice">Main lagi</button></div>'; }).join('') + '</div></section>' +
      '<section class="kid-sec"><h2>' + I('puzzle', 22) + 'Ruang Latihan</h2><p class="muted" style="margin:-4px 0 14px">Latihan bebas untuk ' + NQ.PHASES[s.phase].name + '. Pilih alat yang kamu suka!</p><div class="play-grid">' +
      phaseMods.map((m) => { const c = m.comp[0]; return '<button class="play" data-act="startMod" data-mod="' + m.id + '" data-mode="practice"><span class="pi" style="background:' + compColor[c] + '">' + I(NQ.COMPONENTS[c].icon, 26) + '</span><b>' + esc(m.name) + '</b><small>' + m.comp.map((x) => NQ.COMPONENTS[x].name).join(' · ') + ' · ± ' + m.dur + ' menit</small></button>'; }).join('') + '</div></section>';
  };

  S.progress = function () {
    const s = me();
    const p = E.profile(s.id);
    const a = activities(s);
    const n = doneCount(s);
    const mastered = p.kcs.filter((k) => k.status === 'mastered');
    const learning = p.kcs.filter((k) => k.status === 'needs' || k.status === 'developing');
    const hintsUsed = a.log.some((l) => l.hints > 0);
    const badges = [
      { t: 'Langkah Pertama', d: 'Menyelesaikan aktivitas pertama', on: n >= 1, c: '#5F43B2', i: 'flag' },
      { t: 'Penjelajah Asesmen', d: 'Menyelesaikan sebuah asesmen', on: E.doneAssessments(s.id).length > 0, c: '#62B2EA', i: 'clipboard' },
      { t: 'Rajin Berlatih', d: 'Menyelesaikan 3 aktivitas', on: n >= 3, c: '#4CC3A0', i: 'star' },
      { t: 'Berani Bertanya', d: 'Memakai petunjuk saat belajar', on: hintsUsed, c: '#E7A93B', i: 'bulb' },
      { t: 'Pemahaman Tumbuh', d: 'Menguasai kemampuan baru setelah berlatih', on: a.done.some((x) => x.result && x.result.after >= 0.85), c: '#F28B74', i: 'trend' },
      { t: 'Ahli Nilai Tempat', d: 'Menguasai kemampuan nilai tempat', on: p.kcs.some((k) => k.kc.domain === 'NR' && k.status === 'mastered' && /Place Value|Tens/.test(k.kc.name)), c: '#2F7EC0', i: 'blocks' }
    ];
    const next = p.needs.map((k) => E.moduleFor(k.id)).find((m) => m && !m.draft);
    return '<div class="kid-hero"><div class="kh-t"><h1>Progresku</h1><p>Lihat seberapa jauh kamu sudah belajar. Setiap latihan membuatmu semakin paham!</p><div class="bubble">Hebat, kamu sudah berlatih ' + n + ' kali!</div></div>' + NQ.img('scene-siswa-paham', 'Siswa senang karena paham', 'kh-art') + '</div>' +
      '<div class="stats">' + NQ.stat('Aktivitas selesai', n, 'Asesmen, modul, dan latihan', 'check2', 'ok') + NQ.stat('Kemampuan dikuasai', mastered.length, 'dari ' + p.kcs.length + ' kemampuan ' + NQ.PHASES[s.phase].name, 'star', 'p') + NQ.stat('Sedang dipelajari', learning.length, 'Terus berlatih, ya!', 'sparkle', 'info') + NQ.stat('Lencana', badges.filter((b) => b.on).length, 'dari ' + badges.length + ' lencana', 'award', 'warn') + '</div>' +
      '<section class="kid-sec"><h2>' + I('award', 22) + 'Lencana pencapaian</h2><div class="badges">' + badges.map((b) => '<div class="bdg-k' + (b.on ? '' : ' lock') + '"><span class="bk-i" style="background:' + b.c + '">' + I(b.i, 26) + '</span><b>' + b.t + '</b><small>' + (b.on ? b.d : 'Belum terbuka · ' + b.d) + '</small></div>').join('') + '</div></section>' +
      '<div class="grid g2"><section class="kid-sec"><h2>' + I('sparkle', 22) + 'Sedang kamu pelajari</h2><div class="stack s8">' + (learning.length ? learning.map((k) => '<div class="skill"><span class="sk-i" style="background:' + NQ.DOMAINS[k.kc.domain].light + ';color:' + NQ.DOMAINS[k.kc.domain].color + '">' + I('sparkle', 18) + '</span><div><b>' + esc(k.kc.idn) + '</b><div class="small muted">' + NQ.STATUS[k.status].kid + '</div></div></div>').join('') : '<div class="card card-b"><p class="muted">Semua kemampuan sudah kamu kuasai!</p></div>') + '</div></section>' +
      '<section class="kid-sec"><h2>' + I('check2', 22) + 'Sudah kamu kuasai</h2><div class="stack s8">' + mastered.map((k) => '<div class="skill"><span class="sk-i" style="background:var(--ok-l);color:var(--ok)">' + I('star', 18) + '</span><b>' + esc(k.kc.idn) + '</b></div>').join('') + '</div></section></div>' +
      (next ? '<section class="kid-sec"><h2>' + I('arrowR', 22) + 'Aktivitas berikutnya</h2>' + taskCard('mod', next.name, NQ.COMPONENTS[next.comp[0]].name + ' · ± ' + next.dur + ' menit', 'startMod', { mod: next.id, mode: 'practice' }, compColor[next.comp[0]], NQ.COMPONENTS[next.comp[0]].icon, 'Coba') + '</section>' : '') +
      '<p class="muted small" style="text-align:center">Progres ini hanya untukmu. NUMERIQ tidak membandingkan kamu dengan teman-temanmu.</p>';
  };

  Object.assign(NQ.actions, {
    startAsm(ds) { NQ.player.startAssessment(me().id, ds.id); },
    startMod(ds) {
      const asg = ds.asg ? D().assignments.find((x) => x.id === ds.asg) : null;
      NQ.player.startModule(me().id, ds.mod, asg ? asg.id : null, asg ? 'module' : 'practice', asg ? asg.level : 2);
    }
  });
})();
