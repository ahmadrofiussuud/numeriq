/* NUMERIQ — UI helpers, badges, charts */
(function () {
  const NQ = window.NQ;
  NQ.views = NQ.views || {};
  NQ.actions = NQ.actions || {};
  NQ.forms = NQ.forms || {};
  NQ.inputs = NQ.inputs || {};
  NQ.modals = NQ.modals || {};
  const MONTHS =['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  NQ.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  NQ.fmtDate = (iso, long) => {
    if (!iso) return '—';
    const p = iso.split('-').map(Number);
    return p[2] + ' ' + (long ? MONTHS_LONG : MONTHS)[p[1] - 1] + ' ' + p[0];
  };
  NQ.monthName = (m) => MONTHS_LONG[m - 1];
  NQ.dec = (v, d) => (v == null ? '—' : Number(v).toFixed(d == null ? 2 : d).replace('.', ','));
  NQ.num = (n) => Number(n).toLocaleString('id-ID');
  NQ.initials = (name) => name.replace(/^(Ibu|Bapak|Pak)\s+/, '').split(/[\s,]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  NQ.avatar = (name, color, size) => {
    size = size || 36;
    return '<span class="av" style="--av:' + (color || '#5F43B2') + ';width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.38) + 'px">' + NQ.esc(NQ.initials(name)) + '</span>';
  };

  NQ.badge = (text, tone, icon) => '<span class="bdg t-' + (tone || 'p') + '">' + (icon ? NQ.icon(icon, 13) : '') + NQ.esc(text) + '</span>';

  NQ.STATUS = {
    mastered: { t: 'Dikuasai', tone: 'ok', parent: 'Sudah dikuasai', kid: 'Sudah kamu kuasai' },
    developing: { t: 'Berkembang', tone: 'info', parent: 'Sedang dipelajari', kid: 'Sedang kamu pelajari' },
    needs: { t: 'Perlu Penguatan', tone: 'warn', parent: 'Perlu latihan lagi', kid: 'Yuk, latihan lagi' },
    insufficient: { t: 'Evidence Belum Cukup', tone: 'mut', parent: 'Masih diamati guru', kid: 'Baru mulai' },
    none: { t: 'Belum Ada Data', tone: 'mut', parent: 'Belum dipelajari', kid: 'Belum dimulai' }
  };
  NQ.stBadge = (status, aud) => {
    const s = NQ.STATUS[status];
    return NQ.badge(aud === 'parent' ? s.parent : aud === 'kid' ? s.kid : s.t, s.tone);
  };
  NQ.toneColor = { ok: 'var(--ok)', info: 'var(--info)', warn: 'var(--warn-b)', mut: 'var(--tx3)', p: 'var(--p)' };

  NQ.phaseBadge = (ph) => '<span class="phase ph-' + ph + '">Fase ' + ph + '</span>';
  NQ.domainTag = (d, short) => {
    const dm = NQ.DOMAINS[d];
    return '<span class="dtag" style="--dc:' + dm.color + '"><i></i>' + NQ.esc(short ? dm.idn : dm.name) + '</span>';
  };

  NQ.pbar = (v, color, h) => '<div class="pbar" style="height:' + (h || 8) + 'px"><span style="width:' + Math.max(0, Math.min(100, v * 100)).toFixed(1) + '%;background:' + (color || 'var(--p)') + '"></span></div>';

  NQ.masteryBar = (k) => {
    if (!k.n) return '<div class="mbar empty"><div class="pbar"><span style="width:0"></span></div><span class="mval">—</span></div>';
    const tone = NQ.STATUS[k.status].tone;
    return '<div class="mbar"><div class="pbar"><span style="width:' + (k.L * 100).toFixed(1) + '%;background:' + NQ.toneColor[tone] + '"></span><i class="thr" style="left:85%"></i></div><span class="mval num">' + NQ.dec(k.L) + '</span></div>';
  };

  NQ.ring = (v, size, color, label) => {
    size = size || 64;
    const r = size / 2 - 6, c = 2 * Math.PI * r;
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + NQ.esc(label || '') + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--p-l)" stroke-width="7"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (color || 'var(--p)') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * Math.max(0, Math.min(1, v))).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="var(--tx)" font-size="' + Math.round(size * 0.24) + '" font-weight="700">' + NQ.esc(label || '') + '</text></svg>';
  };

  NQ.stat = (label, value, sub, icon, tone) =>
    '<div class="stat"><div class="stat-ic t-' + (tone || 'p') + '">' + NQ.icon(icon || 'grid', 20) + '</div><div class="stat-body"><div class="stat-v num">' + value + '</div><div class="stat-l">' + NQ.esc(label) + '</div>' + (sub ? '<div class="stat-s">' + sub + '</div>' : '') + '</div></div>';

  NQ.pageHead = (title, sub, actions) =>
    '<div class="phead"><div class="phead-t"><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="phead-a">' + actions + '</div>' : '') + '</div>';

  /* welcome banner with an illustration from assets/img */
  NQ.welcome = (title, sub, actions, art, alt) =>
    '<div class="welcome"><div class="wl-t"><h1>' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + (actions ? '<div class="phead-a">' + actions + '</div>' : '') + '</div><div class="wl-art">' + NQ.img(art, alt || '') + '</div></div>';
  /* illustration choice per demo student (art only) */
  NQ.kidArt = (sid) => (['s1', 's4', 's6', 's8', 's10'].indexOf(sid) >= 0 ? 'persona-siswa' : 'persona-siswa-sd');

  NQ.empty = (icon, title, text, action) =>
    '<div class="empty">' + NQ.icon(icon, 28) + '<h4>' + NQ.esc(title) + '</h4><p>' + text + '</p>' + (action || '') + '</div>';

  NQ.notice = (text, tone, icon) => '<div class="notice t-' + (tone || 'p') + '">' + NQ.icon(icon || 'info', 18) + '<div>' + text + '</div></div>';

  NQ.btn = (label, act, opts) => {
    opts = opts || {};
    const attrs = Object.keys(opts.data || {}).map((k) => ' data-' + k + '="' + NQ.esc(opts.data[k]) + '"').join('');
    return '<button type="' + (opts.type || 'button') + '" class="btn ' + (opts.cls || 'btn-s') + '"' + (act ? ' data-act="' + act + '"' : '') + attrs + (opts.disabled ? ' disabled' : '') + (opts.title ? ' title="' + NQ.esc(opts.title) + '"' : '') + '>' + (opts.icon ? NQ.icon(opts.icon, 16) : '') + '<span>' + label + '</span>' + (opts.iconR ? NQ.icon(opts.iconR, 16) : '') + '</button>';
  };

  NQ.toast = function (msg, tone) {
    let host = document.getElementById('toasts');
    if (!host) { host = document.createElement('div'); host.id = 'toasts'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast t-' + (tone || 'ok');
    el.setAttribute('role', 'status');
    el.innerHTML = NQ.icon(tone === 'warn' ? 'alert' : 'check2', 18) + '<span>' + NQ.esc(msg) + '</span>';
    host.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3000);
  };

  /* Mastery trace chart (BKT). series: [{vals:[L0..], obs:[..], color, label}] */
  NQ.masteryChart = function (series, opts) {
    opts = opts || {};
    const W = 640, H = opts.h || 220, pl = 44, pr = 16, pt = 14, pb = 30;
    const n = Math.max(2, ...series.map((s) => s.vals.length));
    const x = (i) => pl + (i * (W - pl - pr)) / (n - 1);
    const y = (v) => pt + (1 - v) * (H - pt - pb);
    let g = '';
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
      g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--bd)" stroke-width="1"/>';
      g += '<text x="' + (pl - 8) + '" y="' + y(v) + '" text-anchor="end" dominant-baseline="central" fill="var(--tx2)" font-size="11">' + NQ.dec(v) + '</text>';
    });
    g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(0.85) + '" y2="' + y(0.85) + '" stroke="var(--ok)" stroke-width="1.2" stroke-dasharray="5 4"/>';
    g += '<text x="' + (W - pr) + '" y="' + (y(0.85) - 7) + '" text-anchor="end" fill="var(--ok)" font-size="11" font-weight="600">Ambang dikuasai 0,85</text>';
    for (let i = 0; i < n; i++) {
      if (n > 14 && i % 2 && i !== n - 1) continue;
      g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" fill="var(--tx2)" font-size="11">' + (i === 0 ? 'Awal' : i) + '</text>';
    }
    series.forEach((s) => {
      const pts = s.vals.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1));
      if (series.length === 1) g += '<path d="M' + x(0) + ',' + y(0) + ' L' + pts.join(' L') + ' L' + x(s.vals.length - 1) + ',' + y(0) + ' Z" fill="' + s.color + '" opacity=".08"/>';
      g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s.color + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
      s.vals.forEach((v, i) => {
        if (i === 0) { g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="var(--sf)" stroke="var(--tx3)" stroke-width="1.5"/>'; return; }
        const ok = s.obs[i - 1];
        const last = i === s.vals.length - 1;
        g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (last ? 5.5 : 4) + '" fill="' + (ok ? s.color : 'var(--sf)') + '" stroke="' + s.color + '" stroke-width="2"><title>Bukti ' + i + ': ' + (ok ? 'sesuai kunci' : 'belum sesuai') + ' · P(L) = ' + NQ.dec(v) + '</title></circle>';
      });
    });
    const legend = series.length > 1 || opts.legend
      ? '<div class="legend">' + series.map((s) => '<span><i style="background:' + s.color + '"></i>' + NQ.esc(s.label) + '</span>').join('') + '<span><i class="hollow"></i>Titik kosong = jawaban belum sesuai</span></div>'
      : '<div class="legend"><span><i style="background:' + series[0].color + '"></i>Titik penuh = sesuai kunci</span><span><i class="hollow"></i>Titik kosong = belum sesuai</span></div>';
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik estimasi penguasaan">' + g + '</svg>' + legend + '</div>';
  };

  /* Grouped vertical bars. data: [{label, values:[..]}], keys:[{label,color}] */
  NQ.vbars = function (data, keys, opts) {
    opts = opts || {};
    const W = 520, H = opts.h || 220, pl = 34, pr = 10, pt = 16, pb = 34;
    const max = Math.max(1, ...data.flatMap((d) => d.values));
    const top = Math.ceil(max / 2) * 2;
    const y = (v) => pt + (1 - v / top) * (H - pt - pb);
    const gw = (W - pl - pr) / data.length;
    const bw = Math.min(34, (gw - 18) / keys.length);
    let g = '';
    for (let v = 0; v <= top; v += top <= 6 ? 1 : 2) {
      g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--bd)"/><text x="' + (pl - 8) + '" y="' + y(v) + '" text-anchor="end" dominant-baseline="central" fill="var(--tx2)" font-size="11">' + v + '</text>';
    }
    data.forEach((d, i) => {
      const x0 = pl + i * gw + (gw - bw * keys.length - 4 * (keys.length - 1)) / 2;
      d.values.forEach((v, j) => {
        const bx = x0 + j * (bw + 4);
        g += '<rect x="' + bx + '" y="' + y(v) + '" width="' + bw + '" height="' + (y(0) - y(v)) + '" rx="4" fill="' + keys[j].color + '"><title>' + NQ.esc(d.label + ' · ' + keys[j].label + ': ' + v) + '</title></rect>';
        g += '<text x="' + (bx + bw / 2) + '" y="' + (y(v) - 6) + '" text-anchor="middle" fill="var(--tx)" font-size="11" font-weight="600">' + v + '</text>';
      });
      g += '<text x="' + (pl + i * gw + gw / 2) + '" y="' + (H - 10) + '" text-anchor="middle" fill="var(--tx2)" font-size="12">' + NQ.esc(d.label) + '</text>';
    });
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + NQ.esc(opts.label || 'Grafik batang') + '">' + g + '</svg><div class="legend">' + keys.map((k) => '<span><i style="background:' + k.color + '"></i>' + NQ.esc(k.label) + '</span>').join('') + '</div></div>';
  };

  NQ.donut = function (used, total, label) {
    const size = 150, r = 58, c = 2 * Math.PI * r, v = used / total;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + used + ' dari ' + total + ' kursi"><circle cx="75" cy="75" r="' + r + '" fill="none" stroke="var(--p-l)" stroke-width="16"/><circle cx="75" cy="75" r="' + r + '" fill="none" stroke="var(--p)" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + (c * v).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 75 75)"/><text x="75" y="70" text-anchor="middle" fill="var(--tx)" font-size="28" font-weight="800">' + used + '</text><text x="75" y="92" text-anchor="middle" fill="var(--tx2)" font-size="12">dari ' + total + ' ' + NQ.esc(label || '') + '</text></svg>';
  };

  NQ.tabs = (items, active, act, extra) =>
    '<div class="tabs" role="tablist">' + items.map((t) => '<button class="tab' + (t.id === active ? ' on' : '') + '" role="tab" aria-selected="' + (t.id === active) + '" data-act="' + act + '" data-v="' + t.id + '"' + (extra || '') + '>' + (t.icon ? NQ.icon(t.icon, 16) : '') + NQ.esc(t.label) + (t.count != null ? '<em>' + t.count + '</em>' : '') + '</button>').join('') + '</div>';

  NQ.chips = (items, active, act) =>
    '<div class="chips">' + items.map((t) => '<button class="chip' + (t.id === active ? ' on' : '') + '" data-act="' + act + '" data-v="' + t.id + '">' + NQ.esc(t.label) + (t.count != null ? ' <em>' + t.count + '</em>' : '') + '</button>').join('') + '</div>';

  NQ.speak = function (text) {
    try {
      if (!window.speechSynthesis) { NQ.toast('Fitur suara tidak tersedia di peramban ini.', 'warn'); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/□/g, 'kotak kosong').replace(/×/g, 'kali').replace(/−/g, 'kurang'));
      u.lang = 'id-ID';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) { NQ.toast('Fitur suara tidak tersedia.', 'warn'); }
  };
})();
