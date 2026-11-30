/* NUMERIQ — landing page */
(function () {
  const NQ = window.NQ;
  NQ.views = NQ.views || {};
  const I = NQ.icon, esc = NQ.esc;

  NQ.views.landing = function () {
    const st = NQ.E.kcState('s3', 'B-NR-2');
    const pv3 = st.patterns.find((p) => p.code === 'E-PV3');
    const ui = NQ.state.ui;
    const bpPhase = ui.bpPhase || 'B';

    const nav = '<header class="lp-nav"><div class="lp-wrap"><a href="#" class="brand" data-act="lpTop" style="text-decoration:none;padding:0">' + NQ.logo(42) + '</a><nav class="lp-links" aria-label="Navigasi halaman"><a href="#masalah" data-act="lpJump" data-to="masalah">Masalah</a><a href="#solusi" data-act="lpJump" data-to="solusi">Solusi</a><a href="#cara-kerja" data-act="lpJump" data-to="cara-kerja">Cara kerja</a><a href="#blueprint" data-act="lpJump" data-to="blueprint">Fase & domain</a><a href="#peran" data-act="lpJump" data-to="peran">Pengguna</a><a href="#etika" data-act="lpJump" data-to="etika">Batasan</a></nav>' + NQ.btn('Masuk ke demo', 'openSwitcher', { cls: 'btn-p', iconR: 'arrowR' }) + '</div></header>';

    const hero = '<section class="hero"><div class="lp-wrap"><div><span class="hero-k"><b>Prototype demo</b>Pendampingan numerasi untuk anak SD dengan diskalkulia</span>' +
      '<h1>Understand the <em>Pattern</em>, Personalize the Learning.</h1>' +
      '<p class="hero-sub">NUMERIQ membantu guru dan orang tua memahami <b>mengapa</b> seorang anak keliru, bukan hanya <b>bahwa</b> ia keliru. Asesmen sesuai fase, analisis pola kesalahan, dan estimasi penguasaan kompetensi diubah menjadi rekomendasi pendampingan yang bisa langsung dipakai.</p>' +
      '<div class="hero-cta">' + NQ.btn('Coba demo interaktif', 'openSwitcher', { cls: 'btn-p btn-lg', iconR: 'arrowR' }) + NQ.btn('Lihat cara kerja', 'lpJump', { cls: 'btn-s btn-lg', data: { to: 'cara-kerja' } }) + '</div>' +
      '<div class="hero-trust"><span>' + I('shield', 16) + 'Bukan alat diagnosis klinis</span><span>' + I('user', 16) + 'Guru tetap pengambil keputusan</span><span>' + I('lock', 16) + 'Akses sesuai peran</span></div></div>' +
      '<div class="hero-art"><div class="hero-ill">' + NQ.img('scene-kolaborasi', 'Guru dan siswa belajar bersama memakai NUMERIQ') + '</div>' +
      '<div class="float-card fc-1"><span class="pd-l">Pola kesalahan</span><b><span class="code">E-PV3</span> × ' + (pv3 ? pv3.count : 3) + '</b><small>Nilai digit dianggap sama dengan angkanya</small></div>' +
      '<div class="float-card fc-2"><span class="pd-l">Estimasi penguasaan KC</span><b class="num">' + NQ.dec(st.L) + '</b>' + NQ.pbar(st.L, 'var(--warn-b)', 6) + '</div>' +
      '<div class="float-card fc-3">' + I('puzzle', 18) + '<span>Modul: <b>Nilai Tempat sampai Ribuan</b></span></div></div>' +
      '</div></section>';

    const patternDemo = '<div class="pattern-demo" aria-label="Contoh alur analisis pola">' +
      '<div class="pd-card"><span class="pd-step">JAWABAN SISWA</span><div class="row between"><div class="pd-q">Berapa nilai digit 6 pada bilangan 3.642?</div>' + NQ.phaseBadge('B') + '</div><div class="pd-ans"><span>600</span><span class="sel">6</span><span>60</span></div><p class="muted small" style="margin-top:10px">Raka (kelas 4, data fiktif) memilih “6”. Jawaban ini tercatat dengan kode <span class="code">E-PV3</span>.</p></div>' +
      '<div class="pd-arrow">' + I('chevD', 22) + '</div>' +
      '<div class="pd-split"><div class="pd-card"><span class="pd-step">POLA KESALAHAN</span><div class="pd-l" style="margin-top:4px">Nilai digit dianggap sama dengan angkanya</div><div class="pd-big num">' + (pv3 ? pv3.count : 3) + '×</div><small class="muted">bukti pada KC yang sama. Satu kesalahan saja tidak dijadikan dasar.</small></div>' +
      '<div class="pd-card"><span class="pd-step">ESTIMASI BKT</span><div class="pd-l" style="margin-top:4px">Place Value Understanding</div><div class="pd-big num">' + NQ.dec(st.L) + '</div>' + NQ.pbar(st.L, 'var(--warn-b)', 7) + '<small class="muted" style="display:block;margin-top:6px">' + st.n + ' bukti · ' + NQ.STATUS[st.status].t + '</small></div></div>' +
      '<div class="pd-arrow">' + I('chevD', 22) + '</div>' +
      '<div class="pd-card accent"><span class="pd-step" style="background:#fff;color:var(--p)">REKOMENDASI UNTUK GURU</span><div class="row between" style="margin-top:4px"><div><div class="pd-l">Kelompok belajar</div><b style="font-size:16px">Representasi & Nilai Tempat · Fase B</b></div><span class="bdg" style="background:rgba(255,255,255,.18);color:#fff">2 siswa</span></div><div style="margin-top:12px;display:flex;gap:10px;align-items:center">' + I('blocks', 18) + '<small>Modul: Nilai Tempat sampai Ribuan (Base-Ten Blocks)</small></div></div>' +
      '</div>';

    const problem = '<section class="lp-sec alt" id="masalah"><div class="lp-wrap problem"><div class="lp-h" style="margin:0"><span class="eyebrow">Masalah</span><h2>Guru tahu jawabannya salah. Yang sulit adalah mengetahui alasannya.</h2><p>Pembelajaran matematika yang seragam belum tentu sesuai dengan kebutuhan setiap anak dengan diskalkulia. Nilai akhir yang sama bisa berasal dari kesulitan yang sangat berbeda, dan masing-masing membutuhkan pendampingan yang berbeda pula.</p><div class="problem-ill">' + NQ.img('scene-masalah', 'Siswa kebingungan mengerjakan soal 8 − 3') + '</div></div>' +
      '<div class="same-ans"><p class="muted small" style="font-weight:600">Soal: “24 × 3 = …” — tiga jawaban keliru, tiga kebutuhan berbeda</p>' +
      [['27', 'Menjumlah, bukan mengalikan', 'Perlu penguatan makna perkalian sebagai kelompok yang sama besar.'], ['62', 'Kesalahan menyimpan (regrouping)', 'Perlu latihan nilai tempat saat 12 satuan menjadi 1 puluhan dan 2 satuan.'], ['612', 'Menggabungkan hasil tanpa nilai tempat', 'Perlu penguatan representasi bilangan dan nilai tempat.']].map((r) => '<div class="sa"><span class="sa-n num">' + r[0] + '</span><div><b>' + r[1] + '</b><small>' + r[2] + '</small></div></div>').join('') + '</div></div></section>';

    const feats = [
      ['clipboard', 'Asesmen sesuai fase', 'Soal berbeda untuk Fase A, B, dan C, disusun dalam empat domain numerasi.'],
      ['user', 'Individual Learning Profile', 'Profil per siswa: kompetensi yang dikuasai, yang sedang dikuatkan, dan riwayatnya.'],
      ['search', 'Analisis pola kesalahan', 'Setiap pilihan jawaban punya kode kesalahan. Pola baru dianggap berulang bila muncul lebih dari sekali.'],
      ['trend', 'Bayesian Knowledge Tracing', 'Estimasi penguasaan setiap Knowledge Component (KC) yang diperbarui setiap ada bukti baru.'],
      ['layers', 'Adaptive Learning Grouping', 'Siswa dengan kebutuhan serupa dikelompokkan per KC dan fase, bukan per tingkat keparahan.'],
      ['puzzle', 'Modul remediasi per fase', 'Ten frame, garis bilangan, blok basis sepuluh, dan soal cerita bergambar.'],
      ['grid', 'Dashboard guru', 'Guru meninjau bukti, mengoreksi dugaan sistem, dan menugaskan modul.'],
      ['heart', 'Pemantauan orang tua', 'Perkembangan dalam bahasa sederhana dan ide kegiatan belajar di rumah.']
    ];
    const solution = '<section class="lp-sec" id="solusi"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Solusi</span><h2>Satu platform, dari asesmen sampai pendampingan</h2><p>Delapan komponen NUMERIQ saling terhubung. Hasil asesmen langsung mengisi profil siswa, profil membentuk kelompok, dan kelompok menentukan modul yang direkomendasikan.</p></div><div class="feat-grid">' + feats.map((f) => '<div class="feat"><span class="fi">' + I(f[0], 20) + '</span><h4>' + f[1] + '</h4><p>' + f[2] + '</p></div>').join('') + '</div></div></section>';

    const pipe = [
      ['Mencatat respons', 'Setiap jawaban siswa disimpan beserta soalnya.'],
      ['Mengidentifikasi KC', 'Setiap soal terhubung ke satu Knowledge Component.'],
      ['Memeriksa kode kesalahan', 'Pilihan jawaban keliru membawa kode pola kesalahan.'],
      ['Mengumpulkan bukti pola', 'Kode yang sama ≥ 2 kali pada KC yang sama menjadi pola berulang.'],
      ['Memperbarui estimasi BKT', 'P(L) diperbarui dengan parameter L0, T, G, dan S.'],
      ['Menyusun rekomendasi', 'KC dengan estimasi rendah dipetakan ke modul yang sesuai fase.'],
      ['Membantu pengelompokan', 'Guru meninjau, menyetujui, atau mengoreksi kelompok.']
    ];
    const how = '<section class="lp-sec alt" id="cara-kerja"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Cara kerja</span><h2>Dari satu jawaban menjadi rekomendasi yang bisa ditinjau guru</h2><p>Tujuh langkah ini berjalan setiap kali siswa mengerjakan asesmen atau modul. Pada demo, seluruh perhitungan berjalan di browser dengan data fiktif dan rumus yang bisa diperiksa di Lab BKT.</p></div><div class="how-ex"><div class="how-ex-t"><span class="eyebrow">Contoh nyata di demo</span><h3>Satu jawaban Raka, dibaca sampai menjadi rekomendasi</h3><p>Raka (kelas 4, fiktif) memilih “6” untuk nilai digit 6 pada 3.642. NUMERIQ mencatat kode pola kesalahannya, memperbarui estimasi penguasaan, lalu mengusulkan kelompok dan modul. Ibu Rina yang memutuskan.</p>' + NQ.img('scene-guru-analisis', 'Guru meninjau data perkembangan siswa di tablet', 'how-ill') + '</div>' + patternDemo + '</div><div class="pipeline">' + pipe.map((p) => '<div class="pp"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>').join('') + '</div></div></section>';

    const examples = {
      A: { NS: 'Mana yang lebih banyak dari dua kelompok benda?', NR: 'Representasikan 34 dengan puluhan dan satuan.', AF: 'Ada 5 apel ditambah 3 apel. Berapa jumlahnya?', MR: 'Ada 9 burung, 4 terbang. Operasi apa yang tepat?' },
      B: { NS: 'Bandingkan 3.450 dan 3.540.', NR: 'Berapa nilai digit 6 pada bilangan 3.642?', AF: 'Selesaikan 24 × 3 dengan representasi visual.', MR: '36 pensil dibagi sama rata ke dalam 4 kotak.' },
      C: { NS: 'Bandingkan 0,6 dan 0,45.', NR: 'Tentukan nilai digit 4 pada bilangan 504.218.', AF: 'Selesaikan 3/4 + 1/4 dengan model visual.', MR: 'Jika 3 buku Rp45.000, berapa harga 5 buku?' }
    };
    const bp = '<section class="lp-sec" id="blueprint"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Assessment blueprint</span><h2>3 fase × 4 domain numerasi</h2><p>Setiap siswa mengikuti asesmen sesuai fasenya. Kompetensi di bawah ini adalah draft internal NUMERIQ yang masih perlu divalidasi ahli dan bukan representasi lengkap seluruh elemen Matematika SD.</p></div>' +
      '<div class="bp-tabs">' + NQ.chips(['A', 'B', 'C'].map((p) => ({ id: p, label: NQ.PHASES[p].name + ' · ' + NQ.PHASES[p].grades })), bpPhase, 'lpPhase') + '</div>' +
      '<p class="muted" style="margin-bottom:16px">' + esc(NQ.PHASES[bpPhase].goal) + '</p>' +
      '<div class="bp-grid">' + NQ.DOMAIN_ORDER.map((d) => {
        const dm = NQ.DOMAINS[d];
        const kcs = NQ.kcsOfPhase(bpPhase).filter((k) => k.domain === d);
        return '<div class="bp" style="--dc:' + dm.color + '"><span class="eyebrow" style="color:' + dm.color + '">Domain ' + dm.no + '</span><h4>' + dm.name + '</h4><ul>' + kcs.map((k) => '<li><span class="code">' + k.id + '</span>' + esc(k.name) + '</li>').join('') + '</ul><div class="ex"><b>Contoh soal:</b> ' + esc(examples[bpPhase][d]) + '</div></div>';
      }).join('') + '</div></div></section>';

    const roles = [
      ['admin', 'persona-admin', 'Admin Sekolah', 'Mengelola guru, siswa, lisensi, dan laporan penggunaan institusi.', ['Kelola guru & siswa', 'Status lisensi & kursi', 'Laporan penggunaan per fase']],
      ['teacher', 'persona-guru', 'Guru / GPK', 'Pengguna utama: meninjau profil, bukti pola, dan menugaskan remediasi.', ['Individual Learning Profile', 'Adaptive Learning Grouping', 'Simulasi BKT yang bisa diperiksa']],
      ['student', 'persona-siswa', 'Siswa', 'Tampilan ramah anak, satu soal per layar, umpan balik yang positif.', ['Asesmen sesuai fase', 'Modul interaktif', 'Progres tanpa ranking']],
      ['parent', 'persona-ortu', 'Orang Tua / Wali', 'Memantau perkembangan dalam bahasa sederhana dan mendampingi di rumah.', ['Verifikasi & persetujuan wali', 'Laporan perkembangan', 'Kegiatan belajar di rumah']]
    ];
    const rolesSec = '<section class="lp-sec alt" id="peran"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Empat jenis pengguna</span><h2>Setiap peran hanya melihat yang menjadi kewenangannya</h2><p>Pilih salah satu peran untuk langsung masuk ke dashboard demo. Di dalam demo, gunakan tombol <b>Mode demo</b> di kanan atas untuk berpindah peran kapan saja.</p></div><div class="role-grid">' + roles.map((r) => '<div class="rc"><div class="rc-ill">' + NQ.img(r[1], 'Ilustrasi ' + r[2]) + '</div><h4>' + r[2] + '</h4><p>' + r[3] + '</p><ul>' + r[4].map((x) => '<li>' + I('check', 15) + x + '</li>').join('') + '</ul>' + NQ.btn('Buka dashboard', 'enterRole', { cls: 'btn-soft', iconR: 'arrowR', data: { role: r[0] } }) + '</div>').join('') + '</div></div></section>';

    const ethics = '<section class="lp-sec" id="etika"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Batasan & etika</span><h2>Dirancang untuk mendampingi, bukan memberi label</h2></div><div class="eth-wrap"><div class="eth-ill">' + NQ.img('scene-guru-dampingi', 'Guru mendampingi siswa belajar dengan tablet') + '</div><div class="ethics">' +
      '<div class="eth"><h4>' + I('shield', 18) + 'Bukan diagnosis klinis</h4><p>NUMERIQ tidak mendiagnosis diskalkulia, tidak menentukan tingkat keparahan, dan tidak melakukan screening klinis. Yang ditampilkan adalah kebutuhan belajar dan estimasi penguasaan kompetensi.</p></div>' +
      '<div class="eth"><h4>' + I('user', 18) + 'Guru memegang keputusan</h4><p>Setiap dugaan pola kesalahan dan kelompok dapat diterima, ditolak, atau dikoreksi guru. Bila bukti belum cukup, sistem menandai “Evidence Belum Cukup”.</p></div>' +
      '<div class="eth"><h4>' + I('lock', 18) + 'Privasi & persetujuan wali</h4><p>Akun anak dikelola sekolah atau wali. Orang tua menghubungkan akun melalui verifikasi dan persetujuan. Admin sekolah tidak melihat profil belajar individual.</p></div>' +
      '</div></div></div></section>';

    const plans = NQ.PRICING.plans;
    const price = '<section class="lp-sec alt" id="harga"><div class="lp-wrap"><div class="lp-h"><span class="eyebrow">Model berlangganan</span><h2>Lisensi sekolah dan Home Plan</h2><p>' + NQ.badge('Harga simulasi', 'warn', 'info') + ' Angka di bawah adalah simulasi rancangan awal untuk keperluan presentasi dan belum merupakan harga final yang tervalidasi.</p></div><div class="price-grid">' +
      plans.map((p, i) => '<div class="price' + (i === 1 ? ' hl' : '') + '"><span class="eyebrow">Lisensi sekolah</span><h4>' + p.name + '</h4><div class="pv">' + p.price + '<small>' + p.per + '</small></div><p><b>' + p.seats + ' kursi siswa</b> · ' + p.desc + '</p></div>').join('') +
      '<div class="price"><span class="eyebrow">Keluarga</span><h4>' + NQ.PRICING.home.name + '</h4><div class="pv">' + NQ.PRICING.home.price + '<small>' + NQ.PRICING.home.per + '</small></div><p>' + NQ.PRICING.home.desc + ' Anak yang sudah mendapat akses dari sekolah tidak ditagih ulang.</p></div>' +
      '</div></div></section>';

    const cta = '<section class="lp-sec"><div class="lp-wrap"><div class="cta-band"><div class="cta-ill">' + NQ.img('scene-belajar-bersama', 'Tiga siswa belajar bersama') + '</div><div class="cta-t"><h2>Jelajahi alur lengkap NUMERIQ dalam 5 menit</h2><p>Panduan demo menuntun Anda dari admin sekolah, guru, siswa, sampai orang tua.</p><div class="row" style="margin-top:18px">' + NQ.btn('Buka panduan demo', 'openGuide', { cls: 'btn-s btn-lg', icon: 'map' }) + NQ.btn('Masuk ke demo', 'openSwitcher', { cls: 'btn-soft btn-lg', iconR: 'arrowR' }) + '</div></div></div></div></section>';

    const foot = '<footer class="lp-foot"><div class="lp-wrap"><div class="brand" style="padding:0">' + NQ.logo(34) + '</div><p>Prototype untuk kompetisi Business Model Canvas. Seluruh nama sekolah, guru, siswa, dan orang tua adalah fiktif. Fitur berjalan sebagai simulasi frontend: tidak ada backend produksi, pembayaran sungguhan, atau hasil yang tervalidasi secara ilmiah maupun klinis.</p></div></footer>';

    return '<div class="lp">' + nav + '<main>' + hero + problem + solution + how + bp + rolesSec + ethics + price + cta + '</main>' + foot + '</div>';
  };
})();
