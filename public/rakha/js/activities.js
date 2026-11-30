/* NUMERIQ — reusable interactive components & activity player
   Components: Ten Frame, Number Line, Base-Ten Blocks, Response Choice, Visual Story Problem */
(function () {
  const NQ = window.NQ;
  const esc = (s) => NQ.esc(s);

  /* ---------- sprites ---------- */
  const SP = {
    apple: '<path d="M20 12c-3-3-11-3-12 6-1 8 5 16 9 16 2 0 2-1 3-1s1 1 3 1c4 0 10-8 9-16-1-9-9-9-12-6z" fill="#E8574A"/><path d="M14 16c-2 1-3 3-3 6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M20 12c0-4 2-6 4-7" stroke="#6B4A2B" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M22 9c3-3 7-2 8-1-2 3-6 3-8 1z" fill="#4CAF6A"/>',
    star: '<path d="m20 4 4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L20 27.6l-9.3 4.9 1.8-10.3L5 14.9l10.4-1.5z" fill="#F6C445" stroke="#E0A92A" stroke-width="1.5" stroke-linejoin="round"/>',
    cookie: '<circle cx="20" cy="20" r="14" fill="#D9A066"/><circle cx="20" cy="20" r="14" fill="none" stroke="#B9823F" stroke-width="2"/><circle cx="15" cy="15" r="2.2" fill="#5A3A22"/><circle cx="24" cy="17" r="2" fill="#5A3A22"/><circle cx="18" cy="25" r="2.2" fill="#5A3A22"/><circle cx="26" cy="25" r="1.6" fill="#5A3A22"/>',
    pencil: '<g transform="rotate(-35 20 20)"><rect x="8" y="16" width="20" height="8" rx="1.5" fill="#F6C445"/><rect x="8" y="16" width="4" height="8" fill="#F28B74"/><path d="M28 16l7 4-7 4z" fill="#EBD3A8"/><path d="M33 19l2 1-2 1z" fill="#242136"/></g>',
    book: '<rect x="8" y="8" width="22" height="26" rx="2" fill="#5AA9E6"/><rect x="11" y="8" width="3" height="26" fill="#3D86C2"/><rect x="17" y="13" width="10" height="3" rx="1" fill="#fff" opacity=".8"/>',
    marble: '<circle cx="20" cy="20" r="12" fill="#4CC3A0"/><circle cx="16" cy="15" r="4" fill="#fff" opacity=".55"/><path d="M12 24c4 4 12 4 16-2" stroke="#2E9C7C" stroke-width="2" fill="none"/>',
    bird: '<ellipse cx="19" cy="22" rx="12" ry="9" fill="#62B2EA"/><circle cx="27" cy="15" r="6" fill="#62B2EA"/><circle cx="29" cy="14" r="1.6" fill="#242136"/><path d="M33 15l5 1.5-5 1.5z" fill="#F6A93B"/><path d="M12 20c3 4 8 4 10 1" stroke="#3E8FC9" stroke-width="2" fill="none" stroke-linecap="round"/>',
    box: '<path d="M8 15l12-6 12 6v14l-12 6-12-6z" fill="#D9A066"/><path d="M8 15l12 6 12-6M20 21v14" stroke="#9C6B35" stroke-width="1.6" fill="none"/>'
  };
  NQ.sprite = (name, size) => '<svg class="sprite" width="' + size + '" height="' + size + '" viewBox="0 0 40 40" aria-hidden="true">' + (SP[name] || SP.star) + '</svg>';
  const sprites = (s, n, size) => { let h = ''; for (let i = 0; i < n; i++) h += NQ.sprite(s, size); return h; };

  /* ---------- static visuals ---------- */
  const tenframe = (n, opts) => {
    opts = opts || {};
    let h = '<div class="tf' + (opts.small ? ' sm' : '') + '">';
    for (let i = 0; i < 10; i++) h += '<span class="tf-c">' + (i < n ? '<i></i>' : '') + '</span>';
    return h + '</div>';
  };
  const rod = () => '<span class="b-rod"></span>';
  const unit = () => '<span class="b-unit"></span>';
  const flat = () => '<span class="b-flat"></span>';
  const cube = () => '<span class="b-cube"><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M8 20 30 10l22 10v24L30 54 8 44z" fill="#9FD0F2"/><path d="M8 20l22 10 22-10M30 30v24" stroke="#3D86C2" stroke-width="2" fill="none"/><path d="M8 20 30 10l22 10-22 10z" fill="#C3E2F8" stroke="#3D86C2" stroke-width="2"/><path d="M8 20v24l22 10 22-10V20" stroke="#3D86C2" stroke-width="2" fill="none"/></svg></span>';
  const blockSet = (c) => {
    let h = '<div class="bset">';
    if (c.th) { h += '<div class="bgrp g-th">'; for (let i = 0; i < c.th; i++) h += cube(); h += '</div>'; }
    if (c.h) { h += '<div class="bgrp g-h">'; for (let i = 0; i < c.h; i++) h += flat(); h += '</div>'; }
    if (c.t) { h += '<div class="bgrp g-t">'; for (let i = 0; i < c.t; i++) h += rod(); h += '</div>'; }
    if (c.o) { h += '<div class="bgrp g-o">'; for (let i = 0; i < c.o; i++) h += unit(); h += '</div>'; }
    return h + '</div>';
  };
  const fracbar = (n, d, color, label) => {
    let h = '<div class="fbar-row"><div class="fbar">';
    for (let i = 0; i < d; i++) h += '<span' + (i < n ? ' class="on" style="background:' + (color || 'var(--k-coral)') + '"' : '') + '></span>';
    return h + '</div>' + (label !== false ? '<b class="fbar-l">' + n + '/' + d + '</b>' : '') + '</div>';
  };
  const PV_NAMES = { ht: 'Ratus ribuan', tt: 'Puluh ribuan', th: 'Ribuan', h: 'Ratusan', t: 'Puluhan', o: 'Satuan' };
  const PV_VAL = { ht: 100000, tt: 10000, th: 1000, h: 100, t: 10, o: 1 };

  NQ.viz = function (v) {
    if (!v) return '';
    switch (v.kind) {
      case 'tenframe': return '<div class="viz">' + tenframe(v.n) + '</div>';
      case 'objects': {
        const size = v.groups.reduce((a, g) => a + g.n, 0) > 12 ? 28 : 36;
        return '<div class="viz objs">' + v.groups.map((g) => '<div class="og">' + sprites(g.s, g.n, size) + '</div>').join(v.op ? '<b class="op">' + esc(v.op) + '</b>' : '') + '</div>';
      }
      case 'compare':
        return '<div class="viz cmp"><div class="cmp-box"><span class="cmp-l">Kelompok A</span><div class="og">' + sprites(v.a.s, v.a.n, v.a.big ? 58 : 30) + '</div></div><div class="cmp-box"><span class="cmp-l">Kelompok B</span><div class="og">' + sprites(v.b.s, v.b.n, v.b.big ? 58 : 30) + '</div></div></div>';
      case 'number': {
        const chars = v.text.split('');
        let pos = chars.filter((c) => c !== '.').length;
        const names = ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan', 'Puluh ribuan', 'Ratus ribuan'];
        return '<div class="viz bignum">' + chars.map((c, i) => {
          if (c === '.') return '<span class="sep">.</span>';
          pos--;
          return '<span class="dg' + (i === v.hi ? ' hi' : '') + '">' + c + (v.places ? '<small>' + names[pos] + '</small>' : '') + '</span>';
        }).join('') + '</div>';
      }
      case 'word': return '<div class="viz word">“' + esc(v.text) + '”</div>';
      case 'compareNums': return '<div class="viz cmpn"><span>' + esc(v.a) + '</span><em>atau</em><span>' + esc(v.b) + '</span></div>';
      case 'fracbars': {
        const colors = ['var(--k-coral)', 'var(--k-sky)', 'var(--k-mint)'];
        return '<div class="viz fracs' + (v.op === '+' ? ' plus' : '') + '">' + v.bars.map((b, i) => fracbar(b[0], b[1], colors[i % 3])).join(v.op === '+' ? '<b class="op">+</b>' : '') + '</div>';
      }
      case 'array': {
        let h = '<div class="viz"><div class="arr" style="grid-template-columns:repeat(' + v.c + ',1fr)">';
        for (let i = 0; i < v.r * v.c; i++) h += '<i></i>';
        return h + '</div></div>';
      }
      case 'groupsOf': {
        let h = '<div class="viz grpof">';
        for (let i = 0; i < v.times; i++) h += '<div class="grpof-row">' + blockSet({ t: v.t, o: v.o }) + '<b>' + (v.t * 10 + v.o) + '</b></div>';
        return h + '</div>';
      }
      case 'blocks': return '<div class="viz">' + blockSet(v) + '</div>';
      case 'pvchart': {
        const keys = ['ht', 'tt', 'th', 'h', 't', 'o'];
        const d = v.digits.padStart(6, '0').split('');
        return '<div class="viz"><div class="pvt-wrap"><table class="pvt"><tr>' + keys.map((k, i) => '<th' + (i === v.hi ? ' class="hi"' : '') + '>' + PV_NAMES[k] + '</th>').join('') + '</tr><tr>' + d.map((x, i) => '<td' + (i === v.hi ? ' class="hi"' : '') + '>' + x + '</td>').join('') + '</tr></table></div></div>';
      }
    }
    return '';
  };

  /* ---------- player ---------- */
  const P = (NQ.player = {});
  const S = () => NQ.state;
  const pl = () => S().ui.player;
  const OK_MSG = ['Hebat, kamu berhasil!', 'Mantap! Kamu semakin memahami konsep ini.', 'Bagus sekali, terus semangat!', 'Keren! Caramu berpikir sudah tepat.'];

  P.startAssessment = function (sid, asmId) {
    const asm = NQ.store.data.assessments.find((a) => a.id === asmId);
    S().ui.player = { mode: 'assessment', sid: sid, asmId: asmId, title: asm.title, items: NQ.ITEMBANK[asm.phase], idx: 0, answers: [], intro: true };
    NQ.render();
  };
  P.startModule = function (sid, moduleId, assignmentId, mode, level) {
    const m = NQ.MOD[moduleId];
    S().ui.player = { mode: mode, sid: sid, moduleId: moduleId, assignmentId: assignmentId || null, level: level || 2, title: m.name, items: m.items, idx: 0, firsts: [], hints: 0, intro: true };
    P.resetItem();
    NQ.render();
  };
  P.resetItem = function () {
    const p = pl();
    const it = p.items[p.idx];
    p.tries = 0; p.solved = false; p.feedback = null; p.wrong = []; p.showHint = p.level === 1; p.step = 0; p.first = null;
    p.cur = {};
    if (it && it.type === 'tenframe') p.cur.cells = Array(10).fill(false);
    if (it && it.type === 'blocks') { p.cur.counts = {}; it.places.forEach((k) => (p.cur.counts[k] = 0)); }
    if (it && it.type === 'numberline') p.cur.value = null;
  };

  const kcLine = (p) => {
    if (p.mode === 'assessment') return '';
    const m = NQ.MOD[p.moduleId];
    return '<span class="pl-kc">' + NQ.esc(NQ.KCS[m.kc].idn) + '</span>';
  };

  P.view = function () {
    const p = pl();
    if (!p) return '';
    const total = p.items.length;
    let body;
    if (p.intro) body = introView(p);
    else if (p.finished) body = finishView(p);
    else if (p.mode === 'assessment') body = assessmentItem(p);
    else body = moduleItem(p);
    const dots = p.intro || p.finished ? '' : '<div class="pl-dots" aria-label="Soal ' + (p.idx + 1) + ' dari ' + total + '">' + p.items.map((_, i) => '<i class="' + (i < p.idx ? 'done' : i === p.idx ? 'now' : '') + '"></i>').join('') + '</div>';
    const confirm = p.confirmExit ? '<div class="pl-confirm"><div><b>Keluar dari aktivitas?</b><span>' + (p.mode === 'assessment' ? 'Jawabanmu di asesmen ini belum tersimpan.' : 'Langkah yang sudah dikerjakan belum tersimpan.') + '</span></div><div class="row"><button class="btn btn-s" data-act="plExitNo">Lanjutkan</button><button class="btn btn-p" data-act="plExitYes">Ya, keluar</button></div></div>' : '';
    return '<div class="player" role="dialog" aria-modal="true" aria-label="' + esc(p.title) + '"><div class="pl-top"><button class="pl-x" data-act="plClose" aria-label="Tutup">' + NQ.icon('x', 22) + '</button><div class="pl-title"><b>' + esc(p.title) + '</b>' + kcLine(p) + '</div>' + dots + (p.mode === 'preview' ? '<span class="bdg t-info">Pratinjau guru · tidak direkam</span>' : p.mode === 'practice' ? '<span class="bdg t-mut">Latihan bebas</span>' : '') + '</div>' + confirm + '<div class="pl-body">' + body + '</div></div>';
  };

  function introView(p) {
    if (p.mode === 'assessment') {
      return '<div class="pl-card intro">' + NQ.img('scene-kuis-tablet', 'Siswa mengerjakan soal di tablet', 'pl-ill') + '<h2>Halo! Ayo mulai asesmen.</h2><p>Ada <b>' + p.items.length + ' soal</b>. Satu soal di setiap layar. Tidak ada batas waktu, jadi kerjakan pelan-pelan saja.</p><ul class="pl-tips"><li>' + NQ.icon('volume', 18) + 'Tekan tombol <b>Dengarkan</b> untuk mendengar soal.</li><li>' + NQ.icon('smile', 18) + 'Tidak apa-apa kalau belum yakin. Pilih jawaban yang menurutmu paling tepat.</li></ul><button class="btn btn-p btn-xl" data-act="plBegin">Mulai' + NQ.icon('arrowR', 20) + '</button></div>';
    }
    const m = NQ.MOD[p.moduleId];
    const lv = NQ.LEVELS[p.level - 1];
    return '<div class="pl-card intro">' + NQ.img('scene-tenframe-blocks', 'Siswa belajar dengan ten frame dan balok', 'pl-ill') + '<h2>' + esc(m.name) + '</h2><p>' + esc(m.instr) + '</p><div class="pl-meta"><span>' + NQ.icon('clock', 16) + '± ' + m.dur + ' menit</span><span>' + NQ.icon('list', 16) + p.items.length + ' langkah</span>' + (p.mode !== 'practice' ? '<span>' + NQ.icon('bulb', 16) + esc(lv.name) + '</span>' : '') + '</div><button class="btn btn-p btn-xl" data-act="plBegin">Ayo mulai' + NQ.icon('arrowR', 20) + '</button></div>';
  }

  function finishView(p) {
    if (p.mode === 'assessment') {
      return '<div class="pl-card intro">' + NQ.img('scene-belajar-bersama', 'Siswa senang belajar bersama', 'pl-ill') + '<h2>Hebat, kamu sudah menyelesaikan asesmen!</h2><p>Terima kasih sudah mencoba dengan sungguh-sungguh. Gurumu akan melihat jawabanmu untuk memilih aktivitas yang paling pas untukmu.</p><button class="btn btn-p btn-xl" data-act="plDone">Kembali ke beranda</button></div>';
    }
    let stars = '';
    for (let i = 0; i < p.items.length; i++) stars += '<span class="star-pop" style="animation-delay:' + i * 0.08 + 's">' + NQ.icon('star', 30) + '</span>';
    const note = p.mode === 'preview' ? '<p class="muted">Mode pratinjau: hasil tidak direkam ke profil siswa.</p>' : p.mode === 'practice' ? '<p class="muted">Latihan bebas tercatat di riwayatmu.</p>' : '<p class="muted">Hasilmu sudah dikirim ke gurumu.</p>';
    return '<div class="pl-card intro">' + NQ.img(p.sid ? NQ.kidArt(p.sid) : 'persona-siswa-sd', 'Siswa bersemangat', 'pl-ill') + '<h2>Hebat, kamu sudah berlatih!</h2><p>Kamu menyelesaikan ' + p.items.length + ' langkah. Kamu semakin memahami konsep ini.</p><div class="stars">' + stars + '</div>' + note + '<button class="btn btn-p btn-xl" data-act="plDone">Selesai</button></div>';
  }

  function promptBar(text, extra) {
    return '<div class="pl-prompt"><h2>' + esc(text) + '</h2><button class="btn btn-g btn-sm" data-act="plSpeak" data-t="' + esc(text) + '">' + NQ.icon('volume', 18) + '<span>Dengarkan</span></button>' + (extra || '') + '</div>';
  }

  function assessmentItem(p) {
    const it = p.items[p.idx];
    const sel = p.answers[p.idx];
    const opts = '<div class="opts' + (it.options.some((o) => o.t.length > 12) ? ' long' : '') + '">' + it.options.map((o, i) => '<button class="opt' + (sel === i ? ' sel' : '') + '" data-act="plPick" data-i="' + i + '">' + esc(o.t) + '</button>').join('') + '</div>';
    const encourage = sel != null ? '<div class="fb soft">' + NQ.icon('smile', 20) + '<span>Jawaban tersimpan. Kamu hebat sudah mencoba!</span></div>' : '';
    const last = p.idx === p.items.length - 1;
    return '<div class="pl-card"><div class="pl-count">Soal ' + (p.idx + 1) + ' dari ' + p.items.length + '</div>' + promptBar(it.prompt) + NQ.viz(it.visual) + opts + encourage + '<div class="pl-nav">' + (p.idx > 0 ? '<button class="btn btn-s btn-lg" data-act="plPrev">' + NQ.icon('arrowL', 18) + 'Sebelumnya</button>' : '<span></span>') + '<button class="btn btn-p btn-lg" data-act="plNext"' + (sel == null ? ' disabled' : '') + '>' + (last ? 'Selesai' : 'Lanjut') + NQ.icon(last ? 'check' : 'arrowR', 18) + '</button></div></div>';
  }

  function feedbackBox(p, it) {
    if (!p.feedback) return '';
    if (p.feedback === 'ok') return '<div class="fb ok">' + NQ.icon('star', 22) + '<span>' + esc(p.okMsg) + '</span></div>';
    if (p.feedback === 'retry') return '<div class="fb retry">' + NQ.icon('smile', 22) + '<span><b>Yuk, kita coba lagi bersama.</b> ' + esc(it.hint || '') + '</span></div>';
    return '<div class="fb reveal">' + NQ.icon('bulb', 22) + '<span><b>Tidak apa-apa, kita lihat bersama ya.</b> ' + esc(p.revealText || it.hint || '') + '</span></div>';
  }

  function hintArea(p, it) {
    if (p.feedback) return '';
    if (p.showHint) return '<div class="hint">' + NQ.icon('bulb', 18) + '<span>' + esc(it.hint || '') + '</span></div>';
    if (p.level === 2 || p.mode === 'practice' || p.mode === 'preview') return '<button class="btn btn-g btn-sm hint-btn" data-act="plHint">' + NQ.icon('bulb', 16) + '<span>Lihat petunjuk</span></button>';
    return '';
  }

  function moduleItem(p) {
    const it = p.items[p.idx];
    let inner = '';
    if (it.type === 'choice') inner = NQ.viz(it.visual) + choiceOpts(p, it.options);
    else if (it.type === 'tenframe') inner = tenframeInteractive(p, it);
    else if (it.type === 'blocks') inner = it.style === 'chart' ? chartInteractive(p, it) : blocksInteractive(p, it);
    else if (it.type === 'numberline') inner = numberlineInteractive(p, it);
    else if (it.type === 'story') inner = storyInteractive(p, it);
    const needsCheck = ['tenframe', 'blocks', 'numberline'].indexOf(it.type) >= 0;
    const last = p.idx === p.items.length - 1;
    const action = p.solved
      ? '<button class="btn btn-p btn-lg" data-act="plNextItem">' + (last ? 'Lihat hasil' : 'Lanjut') + NQ.icon('arrowR', 18) + '</button>'
      : needsCheck ? '<button class="btn btn-p btn-lg" data-act="plCheck">Periksa' + NQ.icon('check', 18) + '</button>' : '';
    const comp = NQ.COMPONENTS[it.type];
    const prompt = it.type === 'story' ? it.text : it.prompt;
    return '<div class="pl-card"><div class="pl-count">' + NQ.icon(comp.icon, 15) + comp.name + ' · Langkah ' + (p.idx + 1) + ' dari ' + p.items.length + (it.check ? ' · <b>Mastery check</b>' : '') + '</div>' + promptBar(prompt) + inner + hintArea(p, it) + feedbackBox(p, it) + '<div class="pl-nav"><span></span>' + action + '</div></div>';
  }

  function choiceOpts(p, options, stepMode) {
    const correctIdx = options.findIndex((o) => o.c);
    return '<div class="opts' + (options.some((o) => o.t.length > 12) ? ' long' : '') + '">' + options.map((o, i) => {
      let cls = 'opt';
      if (p.wrong.indexOf(i) >= 0) cls += ' wrong';
      if (p.solved && !stepMode && i === correctIdx) cls += ' right';
      return '<button class="' + cls + '" data-act="' + (stepMode ? 'plStep' : 'plChoose') + '" data-i="' + i + '"' + ((p.solved && !stepMode) || p.wrong.indexOf(i) >= 0 ? ' disabled' : '') + '>' + esc(o.t) + '</button>';
    }).join('') + '</div>';
  }

  function tenframeInteractive(p, it) {
    let h = '<div class="viz"><div class="tf big">';
    p.cur.cells.forEach((on, i) => (h += '<button class="tf-c' + (on ? ' on' : '') + '" data-act="tfCell" data-i="' + i + '" aria-label="Kotak ' + (i + 1) + (on ? ', terisi' : ', kosong') + '"' + (p.solved ? ' disabled' : '') + '>' + (on ? '<i></i>' : '') + '</button>'));
    h += '</div></div><p class="pl-help">Ketuk kotak untuk menaruh atau mengambil titik.</p>';
    return h;
  }

  function blocksInteractive(p, it) {
    const val = it.places.reduce((a, k) => a + p.cur.counts[k] * PV_VAL[k], 0);
    let h = '<div class="bb">';
    it.places.forEach((k) => {
      const c = p.cur.counts[k];
      const set = {}; set[k] = c;
      h += '<div class="bb-col"><div class="bb-h">' + PV_NAMES[k] + '<small>' + NQ.num(PV_VAL[k]) + '</small></div><div class="bb-area">' + (c ? blockSet(set) : '<span class="bb-empty">kosong</span>') + '</div><div class="bb-ctl"><button class="btn btn-s btn-ic" data-act="blk" data-k="' + k + '" data-d="-1" aria-label="Kurangi ' + PV_NAMES[k] + '"' + (c === 0 || p.solved ? ' disabled' : '') + '>' + NQ.icon('minus', 18) + '</button><b class="num">' + c + '</b><button class="btn btn-s btn-ic" data-act="blk" data-k="' + k + '" data-d="1" aria-label="Tambah ' + PV_NAMES[k] + '"' + (c === 9 || p.solved ? ' disabled' : '') + '>' + NQ.icon('plus', 18) + '</button></div></div>';
    });
    h += '</div><div class="bb-total">Bilangan yang kamu buat: <b class="num">' + NQ.num(val) + '</b></div>';
    return h;
  }

  function chartInteractive(p, it) {
    const val = it.places.reduce((a, k) => a + p.cur.counts[k] * PV_VAL[k], 0);
    let h = '<div class="pvt-wrap"><table class="pvt inter"><tr>' + it.places.map((k) => '<th>' + PV_NAMES[k] + '</th>').join('') + '</tr><tr>';
    it.places.forEach((k) => {
      const c = p.cur.counts[k];
      h += '<td><button class="pv-step" data-act="blk" data-k="' + k + '" data-d="1" aria-label="Naikkan ' + PV_NAMES[k] + '"' + (c === 9 || p.solved ? ' disabled' : '') + '>' + NQ.icon('chevD', 18, 'flip') + '</button><b class="num">' + c + '</b><button class="pv-step" data-act="blk" data-k="' + k + '" data-d="-1" aria-label="Turunkan ' + PV_NAMES[k] + '"' + (c === 0 || p.solved ? ' disabled' : '') + '>' + NQ.icon('chevD', 18) + '</button></td>';
    });
    h += '</tr></table></div><div class="bb-total">Bilangan pada tabel: <b class="num">' + NQ.num(val) + '</b></div>';
    return h;
  }

  P.fmtVal = function (v, it) {
    if (v == null) return '—';
    if (it.fmt === 'int') return NQ.num(Math.round(v));
    if (it.fmt === 'dec') return String(Math.round(v * 100) / 100).replace('.', ',');
    // fraction: express on denominators 2,4,8
    const dens = [1, 2, 3, 4, 5, 6, 8, 10];
    for (const d of dens) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-6) return n === 0 ? '0' : n === d ? '1' : n + '/' + d; }
    return v.toFixed(2);
  };

  function numberlineInteractive(p, it) {
    const pct = (v) => ((v - it.min) / (it.max - it.min)) * 100;
    let ticks = '';
    for (let v = it.min; v <= it.max + 1e-9; v += it.ticks) ticks += '<i class="nl-t" style="left:' + pct(v) + '%"></i>';
    const labels = it.labels.map((v) => '<span style="left:' + pct(v) + '%">' + P.fmtVal(v, it) + '</span>').join('');
    const v = p.cur.value;
    const mark = '<div class="nl-mark' + (v == null ? ' hide' : '') + '" style="left:' + (v == null ? 0 : pct(v)) + '%"><span class="nl-pin"></span></div>';
    const target = p.solved ? '<div class="nl-target" style="left:' + pct(it.target) + '%"><b>' + P.fmtVal(it.target, it) + '</b></div>' : '';
    return '<div class="viz nl-wrap"><div class="nl-track" tabindex="0" role="slider" aria-label="Garis bilangan" aria-valuemin="' + it.min + '" aria-valuemax="' + it.max + '" aria-valuenow="' + (v == null ? '' : v) + '" data-min="' + it.min + '" data-max="' + it.max + '" data-step="' + it.step + '"' + (p.solved ? ' data-locked="1"' : '') + '><div class="nl-line"></div>' + ticks + target + mark + '</div><div class="nl-labels">' + labels + '</div></div><p class="pl-help">Ketuk atau geser pada garis untuk menaruh penanda. Bisa juga memakai tombol panah.</p>';
  }

  function storyInteractive(p, it) {
    let scene = '';
    if (it.scene && it.scene.length) scene = '<div class="viz objs">' + it.scene.map((g) => '<div class="og">' + sprites(g.s, g.n, 30) + '</div>').join('') + '</div>';
    if (it.fracModel) {
      const f = it.fracModel;
      let cells = '';
      for (let i = 0; i < f.d; i++) cells += '<span class="' + (i < f.n[0] ? 'a' : i < f.n[0] + f.n[1] ? 'b' : '') + '"></span>';
      scene = '<div class="viz"><div class="fbar story-fbar">' + cells + '</div><div class="legend center"><span><i style="background:var(--k-coral)"></i>Kakak ' + f.n[0] + '/' + f.d + '</span><span><i style="background:var(--k-sky)"></i>Adik ' + f.n[1] + '/' + f.d + '</span></div></div>';
    }
    let model = '';
    if (it.model && p.step > 0) {
      const m = it.model;
      const tot = m.parts[0] + m.parts[1];
      model = '<div class="barmodel"><div class="bm-total">' + (p.solved ? m.total : '?') + '<small>' + (m.take ? 'semula' : 'semuanya') + '</small></div><div class="bm-bar"><span style="flex:' + m.parts[0] / tot + '">' + (m.take ? (p.solved ? m.parts[0] : '?') : m.parts[0]) + '</span><span class="' + (m.take ? 'take' : 'b') + '" style="flex:' + m.parts[1] / tot + '">' + m.parts[1] + (m.take ? ' diambil' : '') + '</span></div><div class="bm-cap">Model batang</div></div>';
    }
    const steps = it.steps.map((st, i) => {
      if (i > p.step) return '<div class="st locked"><span class="st-n">' + (i + 1) + '</span><span>' + esc(st.q) + '</span></div>';
      if (i < p.step || (i === p.step && p.solved)) {
        const right = st.options.find((o) => o.c);
        return '<div class="st done"><span class="st-n">' + NQ.icon('check', 14) + '</span><span>' + esc(st.q) + ' <b>' + esc(right.t) + '</b></span></div>';
      }
      return '<div class="st now"><span class="st-n">' + (i + 1) + '</span><div class="st-b"><span>' + esc(st.q) + '</span>' + choiceOpts(p, st.options, true) + '</div></div>';
    }).join('');
    return scene + model + '<div class="steps">' + steps + '</div>';
  }

  /* ---------- player actions ---------- */
  function markFirst(p, ok, err, prompt) { if (!p.first) p.first = { c: ok ? 1 : 0, e: ok ? null : err || null, prompt: prompt }; }
  function solve(p) { p.solved = true; p.feedback = 'ok'; p.okMsg = OK_MSG[Math.floor(Math.random() * OK_MSG.length)]; }
  function miss(p, it, err, reveal) {
    p.tries++;
    if (!p.first) markFirst(p, false, err, it.prompt || it.text);
    if (p.tries >= 2) { p.solved = true; p.feedback = 'reveal'; p.revealText = reveal || it.hint; }
    else p.feedback = 'retry';
  }

  P.actions = {
    plBegin() { pl().intro = false; NQ.render(); },
    plClose() {
      const p = pl();
      if (p.intro || p.finished || p.mode === 'preview') { S().ui.player = null; NQ.render(); return; }
      p.confirmExit = true; NQ.render();
    },
    plExitNo() { pl().confirmExit = false; NQ.render(); },
    plExitYes() { S().ui.player = null; NQ.render(); },
    plSpeak(ds) { NQ.speak(ds.t); },
    plPick(ds) { const p = pl(); p.answers[p.idx] = Number(ds.i); NQ.render(); },
    plPrev() { const p = pl(); if (p.idx > 0) p.idx--; NQ.render(); },
    plNext() {
      const p = pl();
      if (p.answers[p.idx] == null) return;
      if (p.idx < p.items.length - 1) { p.idx++; NQ.render(); return; }
      NQ.E.recordAssessment(p.sid, p.asmId, p.items.map((it, i) => ({ item: it, opt: p.answers[i] })));
      p.finished = true;
      NQ.render();
    },
    plHint() { const p = pl(); p.showHint = true; p.hints++; NQ.render(); },
    plChoose(ds) {
      const p = pl(); const it = p.items[p.idx]; const o = it.options[Number(ds.i)];
      if (p.solved) return;
      if (o.c) { markFirst(p, true, null, it.prompt); solve(p); }
      else { p.wrong.push(Number(ds.i)); const right = it.options.find((x) => x.c); miss(p, it, o.e, 'Jawabannya ' + right.t + '. ' + (it.hint || '')); }
      NQ.render();
    },
    plStep(ds) {
      const p = pl(); const it = p.items[p.idx]; const st = it.steps[p.step]; const o = st.options[Number(ds.i)];
      if (o.c) {
        if (p.step === 0 && !p.first && p.tries === 0) p.stepOk = true;
        p.wrong = [];
        p.feedback = null;
        p.tries = 0;
        if (p.step < it.steps.length - 1) { p.step++; }
        else { markFirst(p, true, null, it.text); solve(p); }
      } else {
        p.wrong.push(Number(ds.i));
        if (!p.first) markFirst(p, false, o.e, it.text);
        p.tries++;
        if (p.tries >= 2) {
          const right = st.options.find((x) => x.c);
          p.wrong = []; p.tries = 0;
          p.feedbackNote = 'Jawabannya: ' + right.t;
          if (p.step < it.steps.length - 1) { p.step++; p.feedback = null; NQ.toast('Kita lanjut bersama. Jawabannya: ' + right.t, 'ok'); }
          else { p.solved = true; p.feedback = 'reveal'; p.revealText = 'Jawabannya ' + right.t + '. ' + (it.hint || ''); }
        } else p.feedback = 'retry';
      }
      NQ.render();
    },
    tfCell(ds) { const p = pl(); if (p.solved) return; const i = Number(ds.i); p.cur.cells[i] = !p.cur.cells[i]; p.feedback = p.feedback === 'retry' ? null : p.feedback; NQ.render(); },
    blk(ds) { const p = pl(); if (p.solved) return; const k = ds.k; p.cur.counts[k] = Math.max(0, Math.min(9, p.cur.counts[k] + Number(ds.d))); if (p.feedback === 'retry') p.feedback = null; NQ.render(); },
    plCheck() {
      const p = pl(); const it = p.items[p.idx];
      if (it.type === 'tenframe') {
        const n = p.cur.cells.filter(Boolean).length;
        if (n === it.target) { markFirst(p, true, null, it.prompt); solve(p); }
        else miss(p, it, 'E-CNT', 'Ten frame berisi ' + it.target + ' titik: ' + (it.target >= 5 ? 'satu baris penuh dan ' + (it.target - 5) + ' lagi.' : it.target + ' titik di baris atas.'));
        if (p.solved && p.feedback === 'reveal') { p.cur.cells = Array(10).fill(false).map((_, i) => i < it.target); }
      } else if (it.type === 'blocks') {
        const val = it.places.reduce((a, k) => a + p.cur.counts[k] * PV_VAL[k], 0);
        if (val === it.target) { markFirst(p, true, null, it.prompt); solve(p); }
        else {
          // simple rule-based code: swapped digits -> PV2, otherwise PV3/PV1
          const digits = String(it.target).split('').map(Number);
          const got = it.places.map((k) => p.cur.counts[k]);
          const swapped = got.slice().sort().join() === digits.slice().sort().join();
          miss(p, it, swapped ? 'E-PV2' : 'E-PV1', it.hint);
          if (p.solved) it.places.forEach((k, i) => (p.cur.counts[k] = digits[digits.length - it.places.length + i] || 0));
        }
      } else if (it.type === 'numberline') {
        if (p.cur.value == null) { NQ.toast('Taruh penanda pada garis dulu, ya.', 'warn'); return; }
        if (Math.abs(p.cur.value - it.target) <= it.tol) { markFirst(p, true, null, it.prompt); solve(p); }
        else miss(p, it, NQ.MOD[p.moduleId].errors[0], 'Letak ' + P.fmtVal(it.target, it) + ' ditandai di garis. ' + (it.hint || ''));
      }
      NQ.render();
    },
    plNextItem() {
      const p = pl();
      const it = p.items[p.idx];
      p.firsts.push(p.first || { c: 1, e: null, prompt: it.prompt || it.text });
      if (p.idx < p.items.length - 1) { p.idx++; P.resetItem(); NQ.render(); return; }
      if (p.mode !== 'preview') p.result = NQ.E.completeModule(p.sid, p.moduleId, p.assignmentId, p.firsts, p.hints, p.mode);
      p.finished = true;
      NQ.render();
    },
    plDone() { S().ui.player = null; NQ.render(); }
  };

  /* number line pointer handling (delegated from app.js) */
  P.nlSet = function (track, clientX) {
    const p = pl();
    if (!p || track.dataset.locked) return;
    const r = track.getBoundingClientRect();
    const min = Number(track.dataset.min), max = Number(track.dataset.max), step = Number(track.dataset.step);
    let ratio = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    let v = min + ratio * (max - min);
    v = Math.round(v / step) * step;
    P.nlApply(track, v);
  };
  P.nlApply = function (track, v) {
    const p = pl();
    const min = Number(track.dataset.min), max = Number(track.dataset.max);
    v = Math.max(min, Math.min(max, v));
    p.cur.value = v;
    if (p.feedback === 'retry') { p.feedback = null; const fb = track.closest('.pl-card').querySelector('.fb'); if (fb) fb.remove(); }
    const mark = track.querySelector('.nl-mark');
    mark.classList.remove('hide');
    mark.style.left = ((v - min) / (max - min)) * 100 + '%';
    track.setAttribute('aria-valuenow', v);
  };
})();
