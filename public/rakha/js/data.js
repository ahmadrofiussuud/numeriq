/* NUMERIQ — catalog & fictional demo data.
   Semua data siswa, guru, sekolah dan orang tua di file ini FIKTIF. */
(function () {
  const NQ = (window.NQ = window.NQ || {});
  NQ.DATA_VERSION = 3;
  NQ.TODAY = '2026-11-30';

  NQ.PHASES = {
    A: { id: 'A', name: 'Fase A', grades: 'Kelas 1–2', goal: 'Mengukur fondasi pemahaman numerasi.' },
    B: { id: 'B', name: 'Fase B', grades: 'Kelas 3–4', goal: 'Mengukur perkembangan pemahaman bilangan dan operasi.' },
    C: { id: 'C', name: 'Fase C', grades: 'Kelas 5–6', goal: 'Mengukur penguasaan bilangan, operasi, dan penalaran numerasi yang lebih kompleks.' }
  };
  NQ.phaseOfGrade = (g) => (g <= 2 ? 'A' : g <= 4 ? 'B' : 'C');

  NQ.DOMAIN_ORDER = ['NS', 'NR', 'AF', 'MR'];
  NQ.DOMAINS = {
    NS: { id: 'NS', no: '01', name: 'Number Sense', idn: 'Pemahaman Bilangan', parent: 'Memahami banyak & besar bilangan', group: 'Number Sense Group', color: 'var(--d-ns)', light: 'var(--d-ns-l)' },
    NR: { id: 'NR', no: '02', name: 'Number Representation & Place Value', idn: 'Representasi & Nilai Tempat', parent: 'Membaca, menulis & nilai tempat', group: 'Number Representation & Place Value Group', color: 'var(--d-nr)', light: 'var(--d-nr-l)' },
    AF: { id: 'AF', no: '03', name: 'Arithmetic & Fact Retrieval', idn: 'Aritmetika & Fakta Dasar', parent: 'Berhitung & operasi', group: 'Arithmetic & Fact Retrieval Group', color: 'var(--d-af)', light: 'var(--d-af-l)' },
    MR: { id: 'MR', no: '04', name: 'Mathematical Reasoning & Application', idn: 'Penalaran & Aplikasi', parent: 'Memahami & menyelesaikan soal cerita', group: 'Mathematical Reasoning & Application Group', color: 'var(--d-mr)', light: 'var(--d-mr-l)' }
  };

  const KC_ROWS = [
    ['A-NS-1', 'A', 'NS', 'Quantity Recognition', 'Mengenali banyak benda'],
    ['A-NS-2', 'A', 'NS', 'Magnitude Comparison', 'Membandingkan banyak benda'],
    ['A-NS-3', 'A', 'NS', 'Number Order & Part-Whole', 'Urutan bilangan & bagian-keseluruhan'],
    ['A-NR-1', 'A', 'NR', 'Numeral–Quantity Mapping', 'Mencocokkan angka dengan banyak benda'],
    ['A-NR-2', 'A', 'NR', 'Number Reading & Writing', 'Membaca & menulis bilangan'],
    ['A-NR-3', 'A', 'NR', 'Tens–Ones & Number Composition', 'Puluhan, satuan & menyusun bilangan'],
    ['A-AF-1', 'A', 'AF', 'Addition Concepts', 'Konsep penjumlahan'],
    ['A-AF-2', 'A', 'AF', 'Subtraction Concepts', 'Konsep pengurangan'],
    ['A-AF-3', 'A', 'AF', 'Basic Addition–Subtraction Facts', 'Fakta dasar tambah & kurang'],
    ['A-MR-1', 'A', 'MR', 'Problem Comprehension', 'Memahami isi soal'],
    ['A-MR-2', 'A', 'MR', 'Operation Selection', 'Memilih operasi yang tepat'],
    ['A-MR-3', 'A', 'MR', 'Concrete Problem Solving', 'Menyelesaikan masalah dengan benda'],
    ['B-NS-1', 'B', 'NS', 'Number Magnitude up to 10,000', 'Besar bilangan sampai 10.000'],
    ['B-NS-2', 'B', 'NS', 'Fraction Magnitude', 'Besar pecahan'],
    ['B-NS-3', 'B', 'NS', 'Fraction–Decimal Intuition', 'Intuisi pecahan & desimal'],
    ['B-NR-1', 'B', 'NR', 'Number Reading & Writing', 'Membaca & menulis bilangan'],
    ['B-NR-2', 'B', 'NR', 'Place Value Understanding', 'Memahami nilai tempat'],
    ['B-NR-3', 'B', 'NR', 'Number Composition & Decomposition', 'Menyusun & mengurai bilangan'],
    ['B-AF-1', 'B', 'AF', 'Addition & Subtraction Fluency', 'Kelancaran tambah & kurang'],
    ['B-AF-2', 'B', 'AF', 'Multiplication & Division Concepts', 'Konsep perkalian & pembagian'],
    ['B-AF-3', 'B', 'AF', 'Multiplication Facts, Factors & Multiples', 'Fakta perkalian, faktor & kelipatan'],
    ['B-MR-1', 'B', 'MR', 'Problem Representation', 'Menggambarkan isi soal'],
    ['B-MR-2', 'B', 'MR', 'Missing Value Reasoning', 'Mencari nilai yang hilang'],
    ['B-MR-3', 'B', 'MR', 'Contextual Operation Application', 'Menerapkan operasi dalam cerita'],
    ['C-NS-1', 'C', 'NS', 'Number Magnitude up to 1,000,000', 'Besar bilangan sampai 1.000.000'],
    ['C-NS-2', 'C', 'NS', 'Fraction Magnitude', 'Besar pecahan'],
    ['C-NS-3', 'C', 'NS', 'Decimal Magnitude', 'Besar bilangan desimal'],
    ['C-NR-1', 'C', 'NR', 'Number Reading & Place Value', 'Membaca bilangan & nilai tempat'],
    ['C-NR-2', 'C', 'NR', 'Number Composition & Decomposition', 'Menyusun & mengurai bilangan'],
    ['C-NR-3', 'C', 'NR', 'Fraction & Decimal Representation', 'Pecahan & desimal'],
    ['C-AF-1', 'C', 'AF', 'Whole Number Operations', 'Operasi bilangan cacah'],
    ['C-AF-2', 'C', 'AF', 'Fraction Operations', 'Operasi pecahan'],
    ['C-AF-3', 'C', 'AF', 'Factors & Multiples Operations', 'Faktor & kelipatan'],
    ['C-MR-1', 'C', 'MR', 'Multi-Step Problem Solving', 'Soal cerita beberapa langkah'],
    ['C-MR-2', 'C', 'MR', 'Missing Value & Pattern Reasoning', 'Nilai yang hilang & pola'],
    ['C-MR-3', 'C', 'MR', 'Ratio & Proportional Reasoning', 'Perbandingan & harga satuan'],
    ['C-MR-4', 'C', 'MR', 'Financial Numeracy Application', 'Numerasi keuangan sehari-hari']
  ];
  NQ.KCS = {};
  KC_ROWS.forEach((r) => (NQ.KCS[r[0]] = { id: r[0], phase: r[1], domain: r[2], name: r[3], idn: r[4] }));
  NQ.kcsOfPhase = (ph) => KC_ROWS.filter((r) => r[1] === ph).map((r) => NQ.KCS[r[0]]);

  NQ.ERRORS = {
    'E-CNT': { label: 'Kesalahan korespondensi saat menghitung', desc: 'Benda terlewat atau terhitung dua kali saat menghitung satu per satu.', domain: 'NS' },
    'E-SIZE': { label: 'Membandingkan dari ukuran, bukan banyaknya', desc: 'Memilih kelompok berisi benda yang lebih besar, bukan yang jumlahnya lebih banyak.', domain: 'NS' },
    'E-DIG': { label: 'Membandingkan tanpa memperhatikan nilai tempat', desc: 'Membandingkan digit terakhir atau sembarang digit, bukan mulai dari nilai tempat terbesar.', domain: 'NS' },
    'E-FR2': { label: 'Penyebut lebih besar dianggap pecahan lebih besar', desc: 'Menganggap 1/8 lebih besar dari 1/4 karena 8 lebih besar dari 4.', domain: 'NS' },
    'E-DEC': { label: 'Desimal lebih panjang dianggap lebih besar', desc: 'Menganggap 0,45 lebih besar dari 0,6 karena memiliki lebih banyak digit.', domain: 'NS' },
    'E-MIR': { label: 'Tertukar simbol angka yang mirip', desc: 'Tertukar angka dengan bentuk mirip, misalnya 6 dan 9.', domain: 'NR' },
    'E-PV1': { label: 'Menulis bilangan sesuai bunyi', desc: 'Menulis "tiga puluh empat" sebagai 304, atau menggabungkan angka tanpa nilai tempat.', domain: 'NR' },
    'E-PV2': { label: 'Tertukar posisi nilai tempat', desc: 'Menukar puluhan dengan satuan, atau ratusan dengan puluhan.', domain: 'NR' },
    'E-PV3': { label: 'Nilai digit dianggap sama dengan angkanya', desc: 'Menjawab nilai digit 6 pada 3.642 sebagai 6, bukan 600.', domain: 'NR' },
    'E-DREP': { label: 'Kesalahan mengubah desimal ↔ pecahan', desc: 'Mengubah 0,75 menjadi 7/5 atau 75/10.', domain: 'NR' },
    'E-OPS': { label: 'Operasi tidak sesuai situasi', desc: 'Memilih operasi yang tidak sesuai dengan situasi pada soal.', domain: 'AF' },
    'E-FACT': { label: 'Kesalahan mengingat fakta dasar', desc: 'Jawaban dekat dengan fakta lain, misalnya 6 × 8 dijawab 42.', domain: 'AF' },
    'E-MUL': { label: 'Menjumlah alih-alih mengalikan', desc: 'Menjumlahkan bilangan (24 × 3 dijawab 27) atau penjumlahan berulang tidak lengkap.', domain: 'AF' },
    'E-REG': { label: 'Kesalahan menyimpan atau meminjam', desc: 'Kesalahan regrouping pada operasi bersusun.', domain: 'AF' },
    'E-FR1': { label: 'Menjumlahkan pembilang dan penyebut', desc: 'Menjawab 3/4 + 1/4 = 4/8.', domain: 'AF' },
    'E-FM': { label: 'Tertukar konsep faktor dan kelipatan', desc: 'Tertukar KPK dengan FPB atau hasil kali.', domain: 'AF' },
    'E-QST': { label: 'Salah menangkap hal yang ditanyakan', desc: 'Menjawab informasi yang berbeda dari yang ditanyakan soal.', domain: 'MR' },
    'E-KEY': { label: 'Bergantung pada kata kunci', desc: 'Memilih operasi dari satu kata (mis. "lagi" berarti tambah) tanpa memahami situasi.', domain: 'MR' },
    'E-INV': { label: 'Belum memakai hubungan invers', desc: 'Pada soal nilai hilang, langsung menjalankan operasi yang terlihat.', domain: 'MR' },
    'E-MS': { label: 'Berhenti di langkah pertama', desc: 'Hanya menyelesaikan sebagian langkah pada soal beberapa langkah.', domain: 'MR' },
    'E-RAT': { label: 'Penalaran aditif pada soal perbandingan', desc: 'Menambahkan selisih, bukan mengalikan dengan faktor yang sama.', domain: 'MR' }
  };

  NQ.SCHOOL = { name: 'SD Bintang Cendekia', city: 'Kota Harmoni', npsn: 'DEMO-0001', note: 'Sekolah fiktif untuk demonstrasi' };

  /* Harga SIMULASI — ganti dengan angka rancangan BMC tim. */
  NQ.PRICING = {
    plans: [
      { id: 'starter', name: 'Starter', seats: 20, price: 'Rp2.400.000', per: '/tahun', desc: 'Untuk sekolah yang memulai program pendampingan numerasi.' },
      { id: 'growth', name: 'Growth', seats: 35, price: 'Rp3.900.000', per: '/tahun', desc: 'Untuk sekolah dengan beberapa guru pendamping aktif.' },
      { id: 'institution', name: 'Institution', seats: 60, price: 'Rp6.000.000', per: '/tahun', desc: 'Untuk sekolah inklusi dengan layanan pendampingan luas.' }
    ],
    home: { name: 'Home Plan', price: 'Rp39.000', per: '/bulan', desc: 'Untuk keluarga yang sekolah anaknya belum berlangganan NUMERIQ.' }
  };

  /* ---------- Assessment item bank (versi demo: 8 butir per fase) ---------- */
  NQ.ITEMBANK = {
    A: [
      { id: 'A1', kc: 'A-NS-2', prompt: 'Mana yang lebih banyak?', visual: { kind: 'compare', a: { s: 'apple', n: 3, big: 1 }, b: { s: 'star', n: 6 } }, options: [{ t: 'Kelompok A', e: 'E-SIZE' }, { t: 'Kelompok B', c: 1 }, { t: 'Sama banyak', e: 'E-CNT' }] },
      { id: 'A2', kc: 'A-NS-1', prompt: 'Ada berapa titik?', visual: { kind: 'tenframe', n: 7 }, options: [{ t: '6', e: 'E-CNT' }, { t: '7', c: 1 }, { t: '8', e: 'E-CNT' }] },
      { id: 'A3', kc: 'A-NR-1', prompt: 'Angka berapa yang sesuai dengan banyak kue?', visual: { kind: 'objects', groups: [{ s: 'cookie', n: 9 }] }, options: [{ t: '6', e: 'E-MIR' }, { t: '9', c: 1 }, { t: '8', e: 'E-CNT' }] },
      { id: 'A4', kc: 'A-NR-3', prompt: 'Bilangan 34 terdiri dari …', visual: { kind: 'number', text: '34' }, options: [{ t: '3 puluhan dan 4 satuan', c: 1 }, { t: '4 puluhan dan 3 satuan', e: 'E-PV2' }, { t: '30 puluhan dan 4 satuan', e: 'E-PV1' }] },
      { id: 'A5', kc: 'A-AF-1', prompt: 'Ada 5 apel, lalu ditambah 3 apel. Berapa jumlahnya?', visual: { kind: 'objects', groups: [{ s: 'apple', n: 5 }, { s: 'apple', n: 3 }], op: '+' }, options: [{ t: '8', c: 1 }, { t: '7', e: 'E-CNT' }, { t: '2', e: 'E-OPS' }] },
      { id: 'A6', kc: 'A-AF-2', prompt: 'Ada 9 kelereng. 4 kelereng diberikan ke adik. Berapa sisanya?', visual: { kind: 'objects', groups: [{ s: 'marble', n: 9 }] }, options: [{ t: '5', c: 1 }, { t: '13', e: 'E-OPS' }, { t: '6', e: 'E-CNT' }] },
      { id: 'A7', kc: 'A-MR-1', prompt: '“Rani punya 7 pensil. Ia memberi 2 pensil kepada Budi. Berapa pensil Rani sekarang?” Apa yang ditanyakan?', visual: { kind: 'objects', groups: [{ s: 'pencil', n: 7 }] }, options: [{ t: 'Banyak pensil Rani sekarang', c: 1 }, { t: 'Banyak pensil Budi', e: 'E-QST' }, { t: 'Warna pensil Rani', e: 'E-QST' }] },
      { id: 'A8', kc: 'A-MR-2', prompt: 'Ada 9 burung di pohon. 4 burung terbang. Operasi apa yang tepat untuk mencari sisa burung?', visual: { kind: 'objects', groups: [{ s: 'bird', n: 9 }] }, options: [{ t: '9 − 4', c: 1 }, { t: '9 + 4', e: 'E-KEY' }, { t: '4 + 4', e: 'E-OPS' }] }
    ],
    B: [
      { id: 'B1', kc: 'B-NS-1', prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '3.450', b: '3.540' }, options: [{ t: '3.540', c: 1 }, { t: '3.450', e: 'E-DIG' }, { t: 'Sama besar', e: 'E-DIG' }] },
      { id: 'B2', kc: 'B-NS-2', prompt: 'Pecahan mana yang lebih besar?', visual: { kind: 'fracbars', bars: [[1, 4], [1, 8]], op: 'vs' }, options: [{ t: '1/4', c: 1 }, { t: '1/8', e: 'E-FR2' }, { t: 'Sama besar', e: 'E-FR2' }] },
      { id: 'B3', kc: 'B-NR-2', prompt: 'Berapa nilai digit 6 pada bilangan 3.642?', visual: { kind: 'number', text: '3.642', hi: 2 }, options: [{ t: '600', c: 1 }, { t: '6', e: 'E-PV3' }, { t: '60', e: 'E-PV2' }, { t: '6.000', e: 'E-PV2' }] },
      { id: 'B4', kc: 'B-NR-3', prompt: '4.000 + 300 + 5 = …', visual: null, options: [{ t: '4.305', c: 1 }, { t: '435', e: 'E-PV1' }, { t: '4.350', e: 'E-PV2' }] },
      { id: 'B5', kc: 'B-AF-2', prompt: '36 pensil dibagi sama rata ke dalam 4 kotak. Berapa pensil di setiap kotak?', visual: { kind: 'objects', groups: [{ s: 'box', n: 4 }] }, options: [{ t: '9', c: 1 }, { t: '32', e: 'E-OPS' }, { t: '40', e: 'E-OPS' }] },
      { id: 'B6', kc: 'B-AF-3', prompt: '24 × 3 = …', visual: { kind: 'groupsOf', times: 3, t: 2, o: 4 }, options: [{ t: '72', c: 1 }, { t: '27', e: 'E-MUL' }, { t: '62', e: 'E-REG' }, { t: '612', e: 'E-PV1' }] },
      { id: 'B7', kc: 'B-MR-2', prompt: '□ + 25 = 60. Berapa nilai □?', visual: null, options: [{ t: '35', c: 1 }, { t: '85', e: 'E-INV' }, { t: '25', e: 'E-INV' }] },
      { id: 'B8', kc: 'B-MR-3', prompt: 'Perpustakaan punya 120 buku. 45 buku dipinjam, lalu datang 30 buku baru. Berapa buku sekarang?', visual: { kind: 'objects', groups: [{ s: 'book', n: 3 }] }, options: [{ t: '105', c: 1 }, { t: '75', e: 'E-MS' }, { t: '195', e: 'E-KEY' }] }
    ],
    C: [
      { id: 'C1', kc: 'C-NS-3', prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '0,6', b: '0,45' }, options: [{ t: '0,6', c: 1 }, { t: '0,45', e: 'E-DEC' }, { t: 'Sama besar', e: 'E-DEC' }] },
      { id: 'C2', kc: 'C-NS-2', prompt: 'Pecahan mana yang paling dekat dengan 1?', visual: { kind: 'fracbars', bars: [[7, 8], [1, 8], [2, 3]], op: 'vs' }, options: [{ t: '7/8', c: 1 }, { t: '1/8', e: 'E-FR2' }, { t: '2/3', e: 'E-FR2' }] },
      { id: 'C3', kc: 'C-NR-1', prompt: 'Berapa nilai digit 4 pada bilangan 504.218?', visual: { kind: 'pvchart', digits: '504218', hi: 2 }, options: [{ t: '4.000', c: 1 }, { t: '4', e: 'E-PV3' }, { t: '40.000', e: 'E-PV2' }, { t: '400', e: 'E-PV2' }] },
      { id: 'C4', kc: 'C-NR-3', prompt: '0,75 sama dengan pecahan …', visual: null, options: [{ t: '3/4', c: 1 }, { t: '7/5', e: 'E-DREP' }, { t: '75/10', e: 'E-DREP' }] },
      { id: 'C5', kc: 'C-AF-2', prompt: '3/4 + 1/4 = …', visual: { kind: 'fracbars', bars: [[3, 4], [1, 4]], op: '+' }, options: [{ t: '1', c: 1 }, { t: '4/8', e: 'E-FR1' }, { t: '3/16', e: 'E-FR1' }] },
      { id: 'C6', kc: 'C-AF-3', prompt: 'Berapa KPK dari 4 dan 6?', visual: null, options: [{ t: '12', c: 1 }, { t: '24', e: 'E-FM' }, { t: '2', e: 'E-FM' }] },
      { id: 'C7', kc: 'C-MR-3', prompt: '3 buku seharga Rp45.000. Berapa harga 5 buku dengan harga satuan yang sama?', visual: { kind: 'objects', groups: [{ s: 'book', n: 3 }] }, options: [{ t: 'Rp75.000', c: 1 }, { t: 'Rp47.000', e: 'E-RAT' }, { t: 'Rp225.000', e: 'E-MS' }] },
      { id: 'C8', kc: 'C-MR-1', prompt: 'Dina membeli 2 kotak pensil. Setiap kotak berisi 12 pensil. Ia memberikan 7 pensil kepada teman. Berapa sisa pensil Dina?', visual: null, options: [{ t: '17', c: 1 }, { t: '24', e: 'E-MS' }, { t: '5', e: 'E-OPS' }] }
    ]
  };

  /* ---------- Remediation module library ---------- */
  const LEVELS = [
    { lv: 1, name: 'Bantuan penuh', desc: 'Visual lengkap, petunjuk langsung tampil.' },
    { lv: 2, name: 'Bantuan saat diminta', desc: 'Visual lengkap, petunjuk muncul bila siswa meminta.' },
    { lv: 3, name: 'Mandiri', desc: 'Petunjuk hanya muncul setelah siswa mencoba.' }
  ];
  NQ.LEVELS = LEVELS;
  NQ.COMPONENTS = {
    tenframe: { name: 'Ten Frame', icon: 'grid' },
    numberline: { name: 'Number Line', icon: 'pulse' },
    blocks: { name: 'Base-Ten Blocks', icon: 'blocks' },
    choice: { name: 'Response Choice', icon: 'list' },
    story: { name: 'Visual Story Problem', icon: 'book' }
  };
  const O = (t, c, e) => (c ? { t: t, c: 1 } : { t: t, e: e || null });

  NQ.MODULES = [
    {
      id: 'M-A-TF', name: 'Ten Frame: Kenali Banyak Benda', phase: 'A', domain: 'NS', kc: 'A-NS-1', errors: ['E-CNT'], comp: ['tenframe', 'choice'], dur: 10,
      goal: 'Siswa mengenali banyak benda sampai 10 dengan melihat susunan ten frame, tanpa harus menghitung satu per satu.',
      instr: 'Amati titik pada ten frame. Gunakan satu baris penuh (5) sebagai patokan, lalu isi atau pilih jumlah yang sesuai.',
      outcome: 'Jawaban percobaan pertama setiap langkah, penggunaan petunjuk, dan 2 butir mastery check.',
      items: [
        { type: 'tenframe', target: 7, prompt: 'Isi ten frame sampai ada 7 titik.', hint: 'Penuhi satu baris dulu: itu 5. Lalu tambah 2 lagi di baris bawah.' },
        { type: 'choice', prompt: 'Ada berapa titik?', visual: { kind: 'tenframe', n: 8 }, options: [O('7', 0, 'E-CNT'), O('8', 1), O('9', 0, 'E-CNT')], hint: 'Satu baris penuh berarti 5. Lihat berapa titik di baris bawah.' },
        { type: 'tenframe', target: 4, prompt: 'Isi ten frame sampai ada 4 titik.', hint: 'Kurang satu titik lagi untuk memenuhi satu baris.' },
        { type: 'choice', check: 1, prompt: 'Ada berapa titik?', visual: { kind: 'tenframe', n: 6 }, options: [O('5', 0, 'E-CNT'), O('6', 1), O('7', 0, 'E-CNT')], hint: 'Satu baris penuh (5) dan 1 lagi.' },
        { type: 'choice', check: 1, prompt: 'Ada berapa titik?', visual: { kind: 'tenframe', n: 9 }, options: [O('9', 1), O('8', 0, 'E-CNT'), O('10', 0, 'E-CNT')], hint: 'Kalau penuh semua ada 10. Ada berapa kotak yang kosong?' }
      ]
    },
    {
      id: 'M-A-CMP', name: 'Mana yang Lebih Banyak?', phase: 'A', domain: 'NS', kc: 'A-NS-2', errors: ['E-SIZE'], comp: ['choice'], dur: 8,
      goal: 'Siswa membandingkan dua kelompok berdasarkan banyaknya benda, bukan ukuran bendanya.',
      instr: 'Lihat dua kelompok benda. Pasangkan benda satu per satu dari kedua kelompok, lalu tentukan mana yang lebih banyak.',
      outcome: 'Jawaban percobaan pertama dan 1 butir mastery check.',
      items: [
        { type: 'choice', prompt: 'Mana yang lebih banyak?', visual: { kind: 'compare', a: { s: 'apple', n: 2, big: 1 }, b: { s: 'cookie', n: 5 } }, options: [O('Kelompok A', 0, 'E-SIZE'), O('Kelompok B', 1), O('Sama banyak', 0, 'E-CNT')], hint: 'Lupakan besar kecilnya benda. Hitung banyaknya saja.' },
        { type: 'choice', prompt: 'Mana yang lebih banyak?', visual: { kind: 'compare', a: { s: 'star', n: 7 }, b: { s: 'marble', n: 4, big: 1 } }, options: [O('Kelompok A', 1), O('Kelompok B', 0, 'E-SIZE'), O('Sama banyak', 0, 'E-CNT')], hint: 'Pasangkan satu bintang dengan satu kelereng. Mana yang tersisa?' },
        { type: 'choice', prompt: 'Mana yang lebih banyak?', visual: { kind: 'compare', a: { s: 'bird', n: 5 }, b: { s: 'apple', n: 5, big: 1 } }, options: [O('Kelompok A', 0, 'E-CNT'), O('Kelompok B', 0, 'E-SIZE'), O('Sama banyak', 1)], hint: 'Hitung keduanya. Apakah ada yang tersisa saat dipasangkan?' },
        { type: 'choice', check: 1, prompt: 'Mana yang lebih banyak?', visual: { kind: 'compare', a: { s: 'cookie', n: 4, big: 1 }, b: { s: 'star', n: 8 } }, options: [O('Kelompok A', 0, 'E-SIZE'), O('Kelompok B', 1), O('Sama banyak', 0, 'E-CNT')], hint: 'Banyaknya yang dibandingkan, bukan besarnya.' }
      ]
    },
    {
      id: 'M-A-NUM', name: 'Angka dan Banyak Benda', phase: 'A', domain: 'NR', kc: 'A-NR-1', errors: ['E-MIR'], comp: ['choice', 'tenframe'], dur: 8,
      goal: 'Siswa mencocokkan simbol angka dengan banyak benda dan membedakan angka yang bentuknya mirip.',
      instr: 'Hitung benda, lalu pilih angka yang tepat. Perhatikan arah lengkungan angka 6 dan 9.',
      outcome: 'Jawaban percobaan pertama dan 2 butir mastery check.',
      items: [
        { type: 'choice', prompt: 'Ada berapa kue?', visual: { kind: 'objects', groups: [{ s: 'cookie', n: 6 }] }, options: [O('6', 1), O('9', 0, 'E-MIR'), O('5', 0, 'E-CNT')], hint: 'Angka 6 lengkungannya di bawah, seperti perut yang buncit.' },
        { type: 'tenframe', target: 9, prompt: 'Tunjukkan angka 9 di ten frame.', hint: '9 itu satu kurangnya dari 10. Sisakan satu kotak kosong.' },
        { type: 'choice', check: 1, prompt: 'Ada berapa bintang?', visual: { kind: 'objects', groups: [{ s: 'star', n: 9 }] }, options: [O('6', 0, 'E-MIR'), O('9', 1), O('8', 0, 'E-CNT')], hint: 'Angka 9 lengkungannya di atas.' },
        { type: 'choice', check: 1, prompt: 'Mana angka “enam”?', visual: { kind: 'word', text: 'enam' }, options: [O('9', 0, 'E-MIR'), O('6', 1), O('0', 0, 'E-MIR')], hint: 'Enam lengkungannya di bawah.' }
      ]
    },
    {
      id: 'M-A-PV', name: 'Puluhan dan Satuan', phase: 'A', domain: 'NR', kc: 'A-NR-3', errors: ['E-PV1', 'E-PV2'], comp: ['blocks', 'choice'], dur: 12,
      goal: 'Siswa menyusun bilangan dua angka sebagai gabungan puluhan dan satuan.',
      instr: 'Gunakan batang (10) dan kubus (1). Susun puluhan dulu, lalu satuan.',
      outcome: 'Jawaban percobaan pertama, penggunaan petunjuk, dan 2 butir mastery check.',
      items: [
        { type: 'blocks', target: 34, places: ['t', 'o'], prompt: 'Buat bilangan 34 dengan batang puluhan dan kubus satuan.', hint: '34 = 3 puluhan dan 4 satuan. Ambil 3 batang dan 4 kubus.' },
        { type: 'choice', prompt: 'Blok ini menunjukkan bilangan berapa?', visual: { kind: 'blocks', t: 4, o: 2 }, options: [O('42', 1), O('24', 0, 'E-PV2'), O('402', 0, 'E-PV1')], hint: 'Hitung batang dulu (puluhan), lalu kubus (satuan).' },
        { type: 'blocks', target: 27, places: ['t', 'o'], prompt: 'Buat bilangan 27.', hint: '27 = 2 puluhan dan 7 satuan.' },
        { type: 'choice', check: 1, prompt: 'Bilangan 56 terdiri dari …', visual: { kind: 'number', text: '56' }, options: [O('5 puluhan dan 6 satuan', 1), O('6 puluhan dan 5 satuan', 0, 'E-PV2'), O('50 puluhan dan 6 satuan', 0, 'E-PV1')], hint: 'Angka di kiri menunjukkan puluhan.' },
        { type: 'blocks', check: 1, target: 51, places: ['t', 'o'], prompt: 'Buat bilangan 51.', hint: '5 batang dan 1 kubus.' }
      ]
    },
    {
      id: 'M-A-ADD', name: 'Tambah dengan Benda', phase: 'A', domain: 'AF', kc: 'A-AF-1', errors: ['E-CNT', 'E-OPS'], comp: ['choice', 'tenframe', 'story'], dur: 10,
      goal: 'Siswa memahami penjumlahan sebagai menggabungkan dua kelompok benda.',
      instr: 'Gabungkan kedua kelompok, lalu hitung semuanya. Ten frame membantu melihat jumlahnya.',
      outcome: 'Jawaban percobaan pertama dan 1 butir mastery check.',
      items: [
        { type: 'choice', prompt: 'Ada 4 apel ditambah 2 apel. Berapa semuanya?', visual: { kind: 'objects', groups: [{ s: 'apple', n: 4 }, { s: 'apple', n: 2 }], op: '+' }, options: [O('6', 1), O('5', 0, 'E-CNT'), O('2', 0, 'E-OPS')], hint: 'Mulai dari 4, lalu hitung maju 2 kali: 5, 6.' },
        { type: 'tenframe', target: 8, prompt: 'Ada 5 titik lalu ditambah 3 titik. Isi ten frame untuk menunjukkan jumlahnya.', hint: 'Penuhi satu baris (5), lalu tambah 3 di baris bawah.' },
        { type: 'story', text: 'Ada 3 burung di dahan. Lalu datang 4 burung lagi.', scene: [{ s: 'bird', n: 3 }, { s: 'bird', n: 4 }], model: { parts: [3, 4], total: 7 }, steps: [
          { q: 'Apa yang terjadi pada banyak burung?', options: [O('Bertambah', 1), O('Berkurang', 0, 'E-OPS')] },
          { q: 'Berapa burung sekarang?', options: [O('7', 1), O('1', 0, 'E-OPS'), O('6', 0, 'E-CNT')] }
        ], hint: 'Burung yang datang membuat jumlahnya bertambah.' },
        { type: 'choice', check: 1, prompt: '5 kelereng ditambah 4 kelereng. Berapa semuanya?', visual: { kind: 'objects', groups: [{ s: 'marble', n: 5 }, { s: 'marble', n: 4 }], op: '+' }, options: [O('9', 1), O('8', 0, 'E-CNT'), O('1', 0, 'E-OPS')], hint: 'Mulai dari 5, hitung maju 4 kali.' }
      ]
    },
    {
      id: 'M-A-STORY', name: 'Cerita: Tambah atau Kurang?', phase: 'A', domain: 'MR', kc: 'A-MR-2', errors: ['E-KEY', 'E-OPS'], comp: ['story', 'choice'], dur: 10,
      goal: 'Siswa memilih operasi berdasarkan situasi cerita, bukan dari satu kata kunci.',
      instr: 'Bayangkan ceritanya. Apakah bendanya bertambah atau berkurang? Baru pilih operasinya.',
      outcome: 'Jawaban percobaan pertama setiap langkah dan 1 butir mastery check.',
      items: [
        { type: 'story', text: 'Ada 8 kue di piring. Adik makan 3 kue.', scene: [{ s: 'cookie', n: 8 }], model: { parts: [5, 3], total: 8, take: 1 }, steps: [
          { q: 'Kue di piring menjadi …', options: [O('Berkurang', 1), O('Bertambah', 0, 'E-KEY')] },
          { q: 'Operasi yang tepat adalah …', options: [O('8 − 3', 1), O('8 + 3', 0, 'E-KEY')] },
          { q: 'Berapa kue yang tersisa?', options: [O('5', 1), O('11', 0, 'E-OPS')] }
        ], hint: 'Kue yang dimakan tidak ada lagi di piring.' },
        { type: 'story', text: 'Rani punya 4 pita. Ibu memberi 5 pita lagi.', scene: [{ s: 'star', n: 4 }, { s: 'star', n: 5 }], model: { parts: [4, 5], total: 9 }, steps: [
          { q: 'Pita Rani menjadi …', options: [O('Bertambah', 1), O('Berkurang', 0, 'E-KEY')] },
          { q: 'Berapa pita Rani sekarang?', options: [O('9', 1), O('1', 0, 'E-OPS')] }
        ], hint: 'Rani menerima pita, jadi pitanya bertambah.' },
        { type: 'choice', check: 1, prompt: 'Ada 10 balon. 4 balon terbang. Operasi apa yang tepat untuk mencari sisa balon?', visual: { kind: 'objects', groups: [{ s: 'marble', n: 10 }] }, options: [O('10 − 4', 1), O('10 + 4', 0, 'E-KEY')], hint: 'Balon yang terbang tidak ada lagi.' }
      ]
    },
    {
      id: 'M-B-PV', name: 'Nilai Tempat sampai Ribuan', phase: 'B', domain: 'NR', kc: 'B-NR-2', errors: ['E-PV3', 'E-PV2'], comp: ['blocks', 'choice'], dur: 15,
      goal: 'Siswa memahami bahwa nilai sebuah digit bergantung pada posisinya (ribuan, ratusan, puluhan, satuan).',
      instr: 'Susun bilangan dengan blok basis sepuluh, lalu tentukan nilai digit sesuai posisinya.',
      outcome: 'Jawaban percobaan pertama, penggunaan petunjuk, dan 2 butir mastery check.',
      items: [
        { type: 'blocks', target: 243, places: ['h', 't', 'o'], prompt: 'Buat bilangan 243 dengan blok basis sepuluh.', hint: '243 = 2 ratusan, 4 puluhan, 3 satuan.' },
        { type: 'choice', prompt: 'Berapa nilai digit 6 pada bilangan 3.642?', visual: { kind: 'number', text: '3.642', hi: 2, places: true }, options: [O('600', 1), O('6', 0, 'E-PV3'), O('60', 0, 'E-PV2')], hint: 'Digit 6 ada di tempat ratusan. Jadi nilainya 6 ratusan = 600.' },
        { type: 'blocks', target: 1205, places: ['th', 'h', 't', 'o'], prompt: 'Buat bilangan 1.205.', hint: '1 ribuan, 2 ratusan, 0 puluhan, dan 5 satuan.' },
        { type: 'choice', check: 1, prompt: 'Berapa nilai digit 4 pada bilangan 4.180?', visual: { kind: 'number', text: '4.180', hi: 0, places: true }, options: [O('4.000', 1), O('4', 0, 'E-PV3'), O('400', 0, 'E-PV2')], hint: 'Digit paling kiri pada bilangan 4 angka adalah ribuan.' },
        { type: 'choice', check: 1, prompt: 'Pada bilangan 7.359, digit 5 bernilai …', visual: { kind: 'number', text: '7.359', hi: 3, places: true }, options: [O('50', 1), O('5', 0, 'E-PV3'), O('500', 0, 'E-PV2')], hint: 'Digit 5 ada di tempat puluhan.' }
      ]
    },
    {
      id: 'M-B-NL', name: 'Garis Bilangan sampai 10.000', phase: 'B', domain: 'NS', kc: 'B-NS-1', errors: ['E-DIG'], comp: ['numberline', 'choice'], dur: 10,
      goal: 'Siswa memperkirakan letak dan membandingkan bilangan sampai 10.000.',
      instr: 'Letakkan bilangan pada garis bilangan. Gunakan 5.000 sebagai titik tengah.',
      outcome: 'Jarak penempatan pada garis bilangan, jawaban percobaan pertama, dan 2 butir mastery check.',
      items: [
        { type: 'numberline', min: 0, max: 10000, step: 100, target: 3500, tol: 450, fmt: 'int', ticks: 1000, labels: [0, 5000, 10000], prompt: 'Letakkan 3.500 pada garis bilangan.', hint: '3.500 berada setelah 3.000, sedikit sebelum tengah (5.000).' },
        { type: 'numberline', min: 0, max: 10000, step: 100, target: 7200, tol: 450, fmt: 'int', ticks: 1000, labels: [0, 5000, 10000], prompt: 'Letakkan 7.200 pada garis bilangan.', hint: '7.200 sedikit setelah 7.000, di sebelah kanan tengah.' },
        { type: 'choice', check: 1, prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '3.450', b: '3.540' }, options: [O('3.540', 1), O('3.450', 0, 'E-DIG')], hint: 'Ribuannya sama (3). Bandingkan ratusannya: 4 atau 5?' },
        { type: 'choice', check: 1, prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '6.089', b: '6.890' }, options: [O('6.890', 1), O('6.089', 0, 'E-DIG')], hint: 'Mulai bandingkan dari kiri: ribuan, lalu ratusan.' }
      ]
    },
    {
      id: 'M-B-MUL', name: 'Perkalian dengan Array', phase: 'B', domain: 'AF', kc: 'B-AF-3', errors: ['E-MUL', 'E-FACT'], comp: ['choice', 'blocks'], dur: 12,
      goal: 'Siswa memahami perkalian sebagai baris-baris berisi jumlah yang sama.',
      instr: 'Lihat susunan baris dan kolom. Setiap baris berisi jumlah yang sama.',
      outcome: 'Jawaban percobaan pertama dan 2 butir mastery check.',
      items: [
        { type: 'choice', prompt: 'Ada 4 baris, setiap baris berisi 6 titik. Berapa semuanya?', visual: { kind: 'array', r: 4, c: 6 }, options: [O('24', 1), O('10', 0, 'E-MUL'), O('46', 0, 'E-PV1')], hint: '4 baris × 6 titik. Hitung loncat: 6, 12, 18, 24.' },
        { type: 'choice', prompt: '24 × 3 = …', visual: { kind: 'groupsOf', times: 3, t: 2, o: 4 }, options: [O('72', 1), O('27', 0, 'E-MUL'), O('62', 0, 'E-REG')], hint: '3 × 2 puluhan = 6 puluhan. 3 × 4 satuan = 12 satuan. 60 + 12 = 72.' },
        { type: 'choice', check: 1, prompt: '3 × 7 = …', visual: { kind: 'array', r: 3, c: 7 }, options: [O('21', 1), O('10', 0, 'E-MUL'), O('37', 0, 'E-PV1')], hint: 'Hitung loncat 7 sebanyak 3 kali.' },
        { type: 'choice', check: 1, prompt: '6 × 8 = …', visual: { kind: 'array', r: 6, c: 8 }, options: [O('48', 1), O('14', 0, 'E-MUL'), O('42', 0, 'E-FACT')], hint: '5 × 8 = 40, tambah satu baris 8 lagi.' }
      ]
    },
    {
      id: 'M-B-FR', name: 'Membandingkan Pecahan', phase: 'B', domain: 'NS', kc: 'B-NS-2', errors: ['E-FR2'], comp: ['numberline', 'choice'], dur: 10,
      goal: 'Siswa memahami bahwa semakin banyak potongan, semakin kecil ukuran setiap potongan.',
      instr: 'Bandingkan panjang potongan pada model batang pecahan atau garis bilangan.',
      outcome: 'Jarak penempatan, jawaban percobaan pertama, dan 2 butir mastery check.',
      items: [
        { type: 'numberline', min: 0, max: 1, step: 0.125, target: 0.25, tol: 0.07, fmt: 'frac', den: 4, ticks: 0.25, labels: [0, 1], prompt: 'Letakkan 1/4 pada garis bilangan 0 sampai 1.', hint: 'Bagi garis menjadi 4 bagian sama. 1/4 adalah tanda pertama.' },
        { type: 'choice', prompt: 'Pecahan mana yang lebih besar?', visual: { kind: 'fracbars', bars: [[1, 4], [1, 8]], op: 'vs' }, options: [O('1/4', 1), O('1/8', 0, 'E-FR2')], hint: 'Lihat panjang bagian yang diwarnai. Dibagi 8 membuat potongan lebih kecil.' },
        { type: 'choice', check: 1, prompt: 'Pecahan mana yang lebih besar?', visual: { kind: 'fracbars', bars: [[1, 3], [1, 6]], op: 'vs' }, options: [O('1/3', 1), O('1/6', 0, 'E-FR2')], hint: 'Potongan pertiga lebih besar dari potongan perenam.' },
        { type: 'choice', check: 1, prompt: 'Mana yang lebih besar: 2/5 atau 2/10?', visual: { kind: 'fracbars', bars: [[2, 5], [2, 10]], op: 'vs' }, options: [O('2/5', 1), O('2/10', 0, 'E-FR2')], hint: 'Banyak potongannya sama (2), tetapi ukuran potongannya berbeda.' }
      ]
    },
    {
      id: 'M-C-FR', name: 'Menjumlah Pecahan Berpenyebut Sama', phase: 'C', domain: 'AF', kc: 'C-AF-2', errors: ['E-FR1'], comp: ['choice', 'story'], dur: 15,
      goal: 'Siswa memahami bahwa penyebut menunjukkan ukuran potongan, sehingga pada penjumlahan berpenyebut sama hanya pembilang yang dijumlahkan.',
      instr: 'Gunakan model batang pecahan. Perhatikan: ukuran potongan tidak berubah saat digabungkan.',
      outcome: 'Jawaban percobaan pertama setiap langkah dan 2 butir mastery check.',
      items: [
        { type: 'choice', prompt: '3/4 + 1/4 = …', visual: { kind: 'fracbars', bars: [[3, 4], [1, 4]], op: '+' }, options: [O('4/4 = 1', 1), O('4/8', 0, 'E-FR1')], hint: 'Ukuran potongannya tetap per empat. Yang bertambah hanya banyak potongannya.' },
        { type: 'choice', prompt: '2/5 + 1/5 = …', visual: { kind: 'fracbars', bars: [[2, 5], [1, 5]], op: '+' }, options: [O('3/5', 1), O('3/10', 0, 'E-FR1')], hint: 'Dua potongan perlima ditambah satu potongan perlima.' },
        { type: 'story', text: 'Kakak makan 3/8 martabak, adik makan 2/8 martabak.', scene: [], fracModel: { n: [3, 2], d: 8 }, steps: [
          { q: 'Yang ditanyakan: berapa bagian martabak yang dimakan mereka berdua. Informasi apa yang kita cari?', options: [O('Jumlah bagian yang dimakan', 1), O('Sisa martabak', 0, 'E-QST')] },
          { q: 'Operasi yang tepat adalah …', options: [O('3/8 + 2/8', 1), O('3/8 − 2/8', 0, 'E-OPS')] },
          { q: 'Hasilnya adalah …', options: [O('5/8', 1), O('5/16', 0, 'E-FR1')] }
        ], hint: 'Martabaknya tetap dipotong 8. Hitung potongan yang dimakan.' },
        { type: 'choice', check: 1, prompt: '3/8 + 4/8 = …', visual: { kind: 'fracbars', bars: [[3, 8], [4, 8]], op: '+' }, options: [O('7/8', 1), O('7/16', 0, 'E-FR1')], hint: 'Penyebut tetap 8.' },
        { type: 'choice', check: 1, prompt: '1/6 + 4/6 = …', visual: { kind: 'fracbars', bars: [[1, 6], [4, 6]], op: '+' }, options: [O('5/6', 1), O('5/12', 0, 'E-FR1')], hint: 'Satu potongan perenam ditambah empat potongan perenam.' }
      ]
    },
    {
      id: 'M-C-DEC', name: 'Desimal di Garis Bilangan', phase: 'C', domain: 'NS', kc: 'C-NS-3', errors: ['E-DEC'], comp: ['numberline', 'choice'], dur: 12,
      goal: 'Siswa membandingkan bilangan desimal berdasarkan nilai tempat persepuluhan dan perseratusan.',
      instr: 'Letakkan desimal pada garis bilangan 0–1. Ingat: 0,6 sama dengan 0,60.',
      outcome: 'Jarak penempatan, jawaban percobaan pertama, dan 3 butir mastery check.',
      items: [
        { type: 'numberline', min: 0, max: 1, step: 0.05, target: 0.6, tol: 0.06, fmt: 'dec', ticks: 0.1, labels: [0, 0.5, 1], prompt: 'Letakkan 0,6 pada garis bilangan.', hint: '0,6 berarti 6 persepuluh. Hitung 6 tanda dari 0.' },
        { type: 'numberline', min: 0, max: 1, step: 0.05, target: 0.45, tol: 0.06, fmt: 'dec', ticks: 0.1, labels: [0, 0.5, 1], prompt: 'Letakkan 0,45 pada garis bilangan.', hint: '0,45 ada di antara 0,4 dan 0,5, tepat di tengahnya.' },
        { type: 'choice', check: 1, prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '0,6', b: '0,45' }, options: [O('0,6', 1), O('0,45', 0, 'E-DEC')], hint: 'Tulis 0,6 sebagai 0,60 lalu bandingkan dengan 0,45.' },
        { type: 'choice', check: 1, prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '0,3', b: '0,25' }, options: [O('0,3', 1), O('0,25', 0, 'E-DEC')], hint: '0,3 = 0,30.' },
        { type: 'choice', check: 1, prompt: 'Bilangan mana yang lebih besar?', visual: { kind: 'compareNums', a: '0,7', b: '0,72' }, options: [O('0,72', 1), O('0,7', 0, 'E-DEC')], hint: '0,7 = 0,70. Bandingkan dengan 0,72.' }
      ]
    },
    {
      id: 'M-C-MS', name: 'Soal Cerita Bertahap', phase: 'C', domain: 'MR', kc: 'C-MR-1', errors: ['E-MS', 'E-KEY'], comp: ['story', 'choice'], dur: 15,
      goal: 'Siswa menyelesaikan soal cerita beberapa langkah dengan memecahnya menjadi langkah-langkah kecil.',
      instr: 'Baca cerita, tentukan langkah pertama, lalu lanjutkan sampai pertanyaan terjawab.',
      outcome: 'Jawaban percobaan pertama setiap langkah dan 1 butir mastery check.',
      items: [
        { type: 'story', text: 'Dina membeli 2 kotak pensil. Setiap kotak berisi 12 pensil. Ia memberikan 7 pensil kepada teman.', scene: [{ s: 'box', n: 2 }, { s: 'pencil', n: 7 }], model: { parts: [17, 7], total: 24, take: 1 }, steps: [
          { q: 'Langkah 1: berapa pensil yang dibeli Dina?', options: [O('24', 1), O('14', 0, 'E-OPS')] },
          { q: 'Langkah 2: apa yang dilakukan dengan 7 pensil?', options: [O('Dikurangkan', 1), O('Ditambahkan', 0, 'E-KEY')] },
          { q: 'Berapa sisa pensil Dina?', options: [O('17', 1), O('24', 0, 'E-MS')] }
        ], hint: 'Cari jumlah semua pensil dulu, baru kurangi yang diberikan.' },
        { type: 'story', text: 'Ayah membeli 3 bungkus kue. Setiap bungkus berisi 8 kue. Lalu 5 kue dimakan bersama.', scene: [{ s: 'box', n: 3 }, { s: 'cookie', n: 5 }], model: { parts: [19, 5], total: 24, take: 1 }, steps: [
          { q: 'Langkah 1: berapa kue seluruhnya?', options: [O('24', 1), O('11', 0, 'E-OPS')] },
          { q: 'Berapa kue yang tersisa?', options: [O('19', 1), O('24', 0, 'E-MS')] }
        ], hint: '3 bungkus × 8 kue terlebih dahulu.' },
        { type: 'choice', check: 1, prompt: 'Ibu membeli 4 kantong jeruk, setiap kantong berisi 6 jeruk. 9 jeruk dibagikan ke tetangga. Berapa sisa jeruk?', visual: null, options: [O('15', 1), O('24', 0, 'E-MS'), O('19', 0, 'E-OPS')], hint: 'Langkah 1: 4 × 6. Langkah 2: kurangi 9.' }
      ]
    },
    {
      id: 'M-C-RAT', name: 'Harga Satuan & Perbandingan', phase: 'C', domain: 'MR', kc: 'C-MR-3', errors: ['E-RAT'], comp: ['story', 'choice'], dur: 12,
      goal: 'Siswa menggunakan harga satuan untuk menyelesaikan soal perbandingan senilai.',
      instr: 'Cari dulu harga satu barang, lalu kalikan dengan banyak barang yang ditanyakan.',
      outcome: 'Jawaban percobaan pertama setiap langkah dan 1 butir mastery check.',
      items: [
        { type: 'story', text: '3 buku seharga Rp45.000. Berapa harga 5 buku dengan harga satuan yang sama?', scene: [{ s: 'book', n: 3 }], steps: [
          { q: 'Langkah 1: berapa harga 1 buku?', options: [O('Rp15.000', 1), O('Rp42.000', 0, 'E-RAT')] },
          { q: 'Langkah 2: berapa harga 5 buku?', options: [O('Rp75.000', 1), O('Rp47.000', 0, 'E-RAT')] }
        ], hint: 'Rp45.000 dibagi 3 buku = harga satu buku.' },
        { type: 'choice', prompt: '2 botol jus seharga Rp18.000. Berapa harga 6 botol?', visual: null, options: [O('Rp54.000', 1), O('Rp22.000', 0, 'E-RAT'), O('Rp108.000', 0, 'E-MS')], hint: 'Satu botol Rp9.000. Atau: 6 botol = 3 kali 2 botol.' },
        { type: 'choice', check: 1, prompt: '4 pensil seharga Rp10.000. Berapa harga 10 pensil?', visual: null, options: [O('Rp25.000', 1), O('Rp16.000', 0, 'E-RAT')], hint: 'Satu pensil Rp2.500.' }
      ]
    },
    {
      id: 'M-C-PV', name: 'Nilai Tempat Bilangan Besar', phase: 'C', domain: 'NR', kc: 'C-NR-1', prereq: 'B-NR-2', errors: ['E-PV3', 'E-PV2'], comp: ['blocks', 'choice'], dur: 12,
      goal: 'Memperkuat konsep prasyarat nilai tempat (Fase B) dengan tampilan tabel nilai tempat yang sesuai untuk siswa kelas 5–6.',
      instr: 'Susun bilangan pada tabel nilai tempat. Setiap kolom bernilai 10 kali kolom di kanannya.',
      outcome: 'Jawaban percobaan pertama, penggunaan petunjuk, dan 2 butir mastery check.',
      items: [
        { type: 'blocks', style: 'chart', target: 504218, places: ['ht', 'tt', 'th', 'h', 't', 'o'], prompt: 'Susun bilangan 504.218 pada tabel nilai tempat.', hint: '5 ratus ribuan, 0 puluh ribuan, 4 ribuan, 2 ratusan, 1 puluhan, 8 satuan.' },
        { type: 'choice', prompt: 'Berapa nilai digit 4 pada 504.218?', visual: { kind: 'pvchart', digits: '504218', hi: 2 }, options: [O('4.000', 1), O('4', 0, 'E-PV3'), O('40.000', 0, 'E-PV2')], hint: 'Digit 4 berada di kolom ribuan.' },
        { type: 'choice', check: 1, prompt: 'Nilai digit 7 pada 372.105 adalah …', visual: { kind: 'pvchart', digits: '372105', hi: 1 }, options: [O('70.000', 1), O('7', 0, 'E-PV3'), O('7.000', 0, 'E-PV2')], hint: 'Digit 7 berada di kolom puluh ribuan.' },
        { type: 'blocks', check: 1, style: 'chart', target: 230045, places: ['ht', 'tt', 'th', 'h', 't', 'o'], prompt: 'Susun bilangan 230.045.', hint: 'Kolom yang tidak terisi bernilai 0.' }
      ]
    },
    /* draft (belum dapat dimainkan) — memperlihatkan katalog dapat dikembangkan */
    { id: 'M-A-ORD', name: 'Urutan Bilangan & Bagian-Keseluruhan', phase: 'A', domain: 'NS', kc: 'A-NS-3', errors: ['E-CNT'], comp: ['numberline'], dur: 10, draft: 1, goal: 'Siswa mengurutkan bilangan sampai 20 dan memahami bilangan sebagai gabungan dua bagian.', instr: 'Konten dalam pengembangan.', outcome: '—', items: [] },
    { id: 'M-B-DIV', name: 'Pembagian sebagai Berbagi Sama Rata', phase: 'B', domain: 'AF', kc: 'B-AF-2', errors: ['E-OPS'], comp: ['story', 'choice'], dur: 12, draft: 1, goal: 'Siswa memaknai pembagian sebagai membagi sama rata ke beberapa kelompok.', instr: 'Konten dalam pengembangan.', outcome: '—', items: [] },
    { id: 'M-B-MISS', name: 'Mencari Nilai yang Hilang', phase: 'B', domain: 'MR', kc: 'B-MR-2', errors: ['E-INV'], comp: ['choice'], dur: 10, draft: 1, goal: 'Siswa menggunakan hubungan tambah–kurang untuk mencari bilangan yang hilang.', instr: 'Konten dalam pengembangan.', outcome: '—', items: [] },
    { id: 'M-C-FIN', name: 'Belanja Cerdas: Uang Kembalian', phase: 'C', domain: 'MR', kc: 'C-MR-4', errors: ['E-MS'], comp: ['story'], dur: 12, draft: 1, goal: 'Siswa menghitung total belanja dan uang kembalian dalam konteks sehari-hari.', instr: 'Konten dalam pengembangan.', outcome: '—', items: [] }
  ];
  NQ.MOD = {};
  NQ.MODULES.forEach((m) => (NQ.MOD[m.id] = m));

  /* ---------- Learning at home ---------- */
  NQ.HOME_ACTIVITIES = [
    { id: 'h1', phase: 'A', domain: 'NS', title: 'Tebak Cepat Banyak Benda', dur: '10 menit', mat: ['5–10 kancing atau tutup botol', 'Piring kecil'], steps: ['Letakkan beberapa kancing di piring, biarkan anak melihat selama 2 detik.', 'Tutup piring, lalu minta anak menebak banyaknya.', 'Buka dan hitung bersama. Susun dalam baris berisi lima agar mudah dilihat.'], tip: 'Utamakan proses, bukan kecepatan. Pujilah usaha anak.' },
    { id: 'h2', phase: 'A', domain: 'NS', title: 'Mana yang Lebih Banyak?', dur: '5 menit', mat: ['Camilan besar dan kecil (mis. biskuit dan kacang)', 'Dua piring'], steps: ['Taruh 3 biskuit di satu piring dan 6 kacang di piring lain.', 'Tanyakan: “Piring mana yang isinya lebih banyak?”', 'Pasangkan satu biskuit dengan satu kacang untuk mengecek bersama.'], tip: 'Jika anak memilih yang bendanya lebih besar, ajak memasangkan satu-satu.' },
    { id: 'h3', phase: 'A', domain: 'NR', title: 'Ikat Sedotan per Sepuluh', dur: '15 menit', mat: ['30–50 sedotan', 'Karet gelang'], steps: ['Hitung sedotan bersama; setiap 10 sedotan diikat karet.', 'Tunjukkan bahwa 3 ikatan dan 4 sedotan lepas berarti 34.', 'Bergantian: Anda menyebut bilangan, anak menyusunnya.'], tip: 'Sebut “3 puluhan dan 4 satuan” sambil menunjuk ikatan dan sedotan lepas.' },
    { id: 'h4', phase: 'A', domain: 'AF', title: 'Tambah-Kurang di Meja Makan', dur: '5 menit', mat: ['Buah atau sendok di meja makan'], steps: ['Letakkan 5 jeruk, lalu tambahkan 3.', 'Tanyakan berapa semuanya; biarkan anak menghitung maju dari 5.', 'Ambil 2, lalu tanyakan sisanya.'], tip: 'Gunakan benda yang benar-benar dapat disentuh dan dipindahkan anak.' },
    { id: 'h5', phase: 'A', domain: 'MR', title: 'Cerita Belanja Mini', dur: '10 menit', mat: ['Mainan atau barang rumah', 'Koin mainan'], steps: ['Buat cerita: “Kamu punya 6 koin, membeli permen 2 koin.”', 'Tanyakan apakah koinnya bertambah atau berkurang.', 'Minta anak memperagakan dengan koin, lalu menjawab sisanya.'], tip: 'Biarkan anak menceritakan ulang dengan kata-katanya sendiri.' },
    { id: 'h6', phase: 'B', domain: 'NR', title: 'Uang Mainan Nilai Tempat', dur: '15 menit', mat: ['Kertas bertuliskan 1.000, 100, 10, dan 1 (beberapa lembar)'], steps: ['Sebutkan bilangan, misalnya 3.642.', 'Anak menyusunnya dengan lembar 1.000, 100, 10, dan 1.', 'Tanyakan: “Angka 6 ini artinya berapa?” (6 lembar seratus = 600).'], tip: 'Kalau anak menjawab “6”, tunjuk lembarnya dan hitung nilainya bersama.' },
    { id: 'h7', phase: 'B', domain: 'AF', title: 'Susun Array dengan Tutup Botol', dur: '10 menit', mat: ['24 tutup botol atau kancing'], steps: ['Susun tutup botol menjadi 4 baris berisi 6.', 'Tanyakan berapa semuanya; hitung loncat 6, 12, 18, 24.', 'Putar susunannya: 6 baris berisi 4. Apakah jumlahnya sama?'], tip: 'Array membantu anak melihat perkalian, bukan sekadar menghafal.' },
    { id: 'h8', phase: 'B', domain: 'NS', title: 'Potong Roti jadi Pecahan', dur: '10 menit', mat: ['2 lembar roti tawar atau kertas'], steps: ['Potong satu roti menjadi 4 bagian sama, satu lagi menjadi 8.', 'Bandingkan satu potong dari masing-masing.', 'Tanyakan: “Mana yang lebih besar, 1/4 atau 1/8?”'], tip: 'Tekankan: semakin banyak potongan, semakin kecil setiap potongan.' },
    { id: 'h9', phase: 'B', domain: 'MR', title: 'Gambar Dulu, Hitung Kemudian', dur: '10 menit', mat: ['Kertas dan pensil'], steps: ['Bacakan soal cerita pendek tentang kegiatan sehari-hari.', 'Minta anak menggambar isi cerita dengan kotak atau garis.', 'Baru setelah itu tentukan operasi dan hitung.'], tip: 'Gambar tidak perlu bagus; yang penting anak memahami situasinya.' },
    { id: 'h10', phase: 'C', domain: 'AF', title: 'Pecahan dengan Martabak', dur: '10 menit', mat: ['Martabak, pizza, atau gambar lingkaran dibagi 8'], steps: ['Potong menjadi 8 bagian sama.', 'Kakak mengambil 3 potong, adik 2 potong. Berapa bagian yang diambil?', 'Tuliskan bersama: 3/8 + 2/8 = 5/8.'], tip: 'Tunjukkan bahwa ukuran potongan (per delapan) tidak berubah.' },
    { id: 'h11', phase: 'C', domain: 'NS', title: 'Desimal di Label Kemasan', dur: '10 menit', mat: ['Beberapa kemasan makanan atau minuman'], steps: ['Cari angka desimal di label (mis. 0,5 L dan 0,25 L).', 'Tanyakan mana yang lebih banyak isinya.', 'Tulis dengan dua angka di belakang koma: 0,50 dan 0,25.'], tip: 'Mengubah ke dua angka desimal membantu membandingkan.' },
    { id: 'h12', phase: 'C', domain: 'MR', title: 'Harga Satuan di Struk Belanja', dur: '15 menit', mat: ['Struk belanja atau brosur harga'], steps: ['Pilih barang yang dibeli lebih dari satu.', 'Hitung harga satu barang bersama.', 'Tanyakan berapa harganya jika membeli 5 barang.'], tip: 'Biarkan anak memakai kalkulator untuk mengecek, setelah mencoba sendiri.' },
    { id: 'h13', phase: 'C', domain: 'NR', title: 'Membaca Angka Besar', dur: '10 menit', mat: ['Koran, brosur, atau berita daring'], steps: ['Cari bilangan besar, misalnya jumlah penonton atau harga rumah.', 'Minta anak membaca bilangannya dengan nyaring.', 'Tanyakan nilai salah satu digitnya.'], tip: 'Tutup sebagian digit dengan jari untuk membaca per kelompok tiga angka.' }
  ];

  /* ---------- Fictional people & seed state ---------- */
  const STUDENTS = [
    { id: 's1', name: 'Alya Putri Maharani', nick: 'Alya', grade: 2, cls: '2A', teacherId: 't1', parentCode: 'BC-2A-1043', dob: '2018-05-12', av: '#F28B74', guardian: 'Ibu Dewi Maharani', guardianStatus: 'linked', lastActive: '2026-11-27' },
    { id: 's2', name: 'Kevin Saputra', nick: 'Kevin', grade: 1, cls: '1B', teacherId: 't1', parentCode: 'BC-1B-2291', dob: '2019-02-03', av: '#62B2EA', guardian: 'Ibu Wulan Saputra', guardianStatus: 'linked', lastActive: '2026-11-26' },
    { id: 's3', name: 'Raka Aditya Pratama', nick: 'Raka', grade: 4, cls: '4A', teacherId: 't1', parentCode: 'BC-4A-2718', dob: '2016-08-14', av: '#4CC3A0', guardian: 'Bapak Hendra Pratama', guardianStatus: 'pending', lastActive: '2026-11-28' },
    { id: 's4', name: 'Salsabila Zahra', nick: 'Salsa', grade: 4, cls: '4B', teacherId: 't1', parentCode: 'BC-4B-3150', dob: '2016-11-21', av: '#E7A93B', guardian: 'Ibu Nurul Hidayah', guardianStatus: 'linked', lastActive: '2026-11-25' },
    { id: 's5', name: 'Fajar Nugroho', nick: 'Fajar', grade: 3, cls: '3A', teacherId: 't2', parentCode: 'BC-3A-4402', dob: '2017-07-09', av: '#8C7AE6', guardian: 'Bapak Agus Nugroho', guardianStatus: 'none', lastActive: '2026-11-18' },
    { id: 's6', name: 'Nadia Ayu Lestari', nick: 'Nadia', grade: 6, cls: '6A', teacherId: 't2', parentCode: 'BC-6A-5127', dob: '2014-04-30', av: '#E3708A', guardian: 'Ibu Ratna Lestari', guardianStatus: 'linked', lastActive: '2026-11-27' },
    { id: 's7', name: 'Bima Satria Wicaksana', nick: 'Bima', grade: 5, cls: '5A', teacherId: 't2', parentCode: 'BC-5A-6630', dob: '2015-09-17', av: '#3D9BD1', guardian: 'Bapak Yudi Wicaksana', guardianStatus: 'linked', lastActive: '2026-11-24' },
    { id: 's8', name: 'Citra Ayudia Rahman', nick: 'Citra', grade: 6, cls: '6B', teacherId: 't2', parentCode: 'BC-6B-7085', dob: '2014-12-02', av: '#3BAF8F', guardian: 'Ibu Fitri Rahman', guardianStatus: 'pending', lastActive: '2026-11-26' },
    { id: 's9', name: 'Daffa Rizky Ramadhan', nick: 'Daffa', grade: 2, cls: '2B', teacherId: 't1', parentCode: 'BC-2B-8214', dob: '2018-03-25', av: '#C58BE0', guardian: 'Ibu Sinta Ramadhani', guardianStatus: 'none', lastActive: '2026-11-12' },
    { id: 's10', name: 'Keisha Amanda Putri', nick: 'Keisha', grade: 5, cls: '5B', teacherId: 't2', parentCode: 'BC-5B-9361', dob: '2015-06-11', av: '#F08A5D', guardian: 'Ibu Lina Amanda', guardianStatus: 'linked', lastActive: '2026-11-28' }
  ];

  // Response histories per KC: 1 = sesuai kunci, 0 = belum sesuai tanpa kode, 'XXX' = belum sesuai dengan kode E-XXX
  const SEQ = {
    s1: { 'A-NS-1': ['CNT', 'CNT', 1, 'CNT'], 'A-NS-2': ['SIZE', 1, 'SIZE', 1], 'A-MR-1': ['QST', 1] },
    s2: { 'A-NR-1': ['MIR', 'MIR', 1, 'MIR'], 'A-AF-1': ['CNT', 1, 'CNT', 'CNT'], 'A-NR-3': [1, 'PV2', 1, 1] },
    s3: { 'B-NR-2': ['PV3', 'PV3', 1, 'PV2', 'PV3'], 'B-NR-3': ['PV1', 1, 'PV1', 1], 'B-AF-3': ['MUL', 'MUL', 1, 'MUL'] },
    s4: { 'B-NR-2': ['PV3', 1, 'PV3', 'PV3'], 'B-MR-2': ['INV', 1] },
    s5: { 'B-NS-2': ['FR2', 1], 'B-NS-3': ['FR2', 0, 1] },
    s6: { 'C-AF-2': ['FR1', 'FR1', 1, 'FR1'], 'C-NR-3': ['DREP', 1, 1, 1] },
    s7: { 'C-MR-1': ['MS', 'MS', 1, 'MS'], 'C-MR-3': ['RAT', 'RAT', 1, 'RAT'], 'C-NR-1': ['PV3', 'PV3', 1, 'PV3'], 'C-NS-3': ['DEC', 1, 'DEC', 1] },
    s8: { 'C-AF-2': ['FR1', 1, 'FR1', 'FR1'] },
    s10: { 'C-NS-3': ['DEC', 1, 0, 1] }
  };
  // Module tails (evidence from a completed remediation module)
  const TAIL = { s10: { 'C-NS-3': { toks: [1, 1, 1, 1, 'DEC'], src: 'as3', d: '2026-11-19' } } };
  const DEF = [[1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 1, 1], [1, 1, 1, 1], [1, 1, 0, 1, 1]];
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  function evFor(phase, kcId, tok, d, src, i) {
    const c = tok === 1 ? 1 : 0;
    const e = typeof tok === 'string' ? 'E-' + tok : null;
    const item = (NQ.ITEMBANK[phase] || []).find((it) => it.kc === kcId);
    const kc = NQ.KCS[kcId];
    let q, a, key;
    if (src.indexOf('asm-') === 0 && item) {
      q = item.prompt;
      key = item.options.find((o) => o.c).t;
      const wrong = item.options.find((o) => o.e === e) || item.options.find((o) => !o.c);
      a = c ? key : wrong ? wrong.t : 'Jawaban lain';
    } else {
      q = (src === 'practice' ? 'Latihan kelas: ' : 'Modul: ') + kc.idn;
      key = null;
      a = c ? 'Sesuai kunci' : 'Belum sesuai';
    }
    return { kc: kcId, c: c, e: c ? null : e, d: d, src: src, q: q, a: a, key: key };
  }

  NQ.makeSeed = function () {
    const P1 = { A: '2026-10-06', B: '2026-10-07', C: '2026-10-08' };
    const LATER = ['2026-10-21', '2026-11-04', '2026-11-18', '2026-11-24'];
    const events = {};
    const students = STUDENTS.map((s) => Object.assign({ phase: NQ.phaseOfGrade(s.grade), account: 'Aktif' }, s));
    students.forEach((s) => {
      const seq = SEQ[s.id];
      if (!seq) { events[s.id] = []; return; }
      const list = [];
      NQ.kcsOfPhase(s.phase).forEach((k) => {
        const toks = seq[k.id] || DEF[hash(s.id + k.id) % DEF.length];
        toks.forEach((tok, i) => {
          const d = i < 2 ? P1[s.phase] : LATER[Math.min(i - 2, LATER.length - 1)];
          const src = i < 2 ? 'asm-' + s.phase + '1' : 'practice';
          list.push(evFor(s.phase, k.id, tok, d, src, i));
        });
        const tail = TAIL[s.id] && TAIL[s.id][k.id];
        if (tail) tail.toks.forEach((tok, i) => list.push(evFor(s.phase, k.id, tok, tail.d, tail.src, i)));
      });
      list.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
      events[s.id] = list;
    });

    return {
      v: NQ.DATA_VERSION,
      admin: { id: 'admin', name: 'Ibu Sari Wulandari, M.Pd.', role: 'Kepala Sekolah · Admin NUMERIQ', av: '#48308D' },
      teachers: [
        { id: 't1', name: 'Ibu Rina Kartika, S.Pd.', short: 'Ibu Rina', role: 'Guru Pendamping Khusus (GPK)', email: 'rina.kartika@bintangcendekia.demo', status: 'Aktif', av: '#5F43B2', joined: '2026-07-15' },
        { id: 't2', name: 'Bapak Dimas Prasetyo, S.Pd.', short: 'Pak Dimas', role: 'Guru Kelas & GPK', email: 'dimas.prasetyo@bintangcendekia.demo', status: 'Aktif', av: '#2F7EC0', joined: '2026-07-15' },
        { id: 't3', name: 'Ibu Ayu Lestiani, S.Pd.', short: 'Ibu Ayu', role: 'Guru Kelas 3', email: 'ayu.lestiani@bintangcendekia.demo', status: 'Undangan terkirim', av: '#27856B', joined: null }
      ],
      students: students,
      parents: [
        { id: 'p1', name: 'Ibu Dewi Maharani', short: 'Ibu Dewi', children: ['s1'], consentAt: '2026-09-02', av: '#D96C57' },
        { id: 'p2', name: 'Bapak Hendra Pratama', short: 'Pak Hendra', children: [], consentAt: null, av: '#3B8E78' }
      ],
      events: events,
      assessments: [
        { id: 'asm-A1', title: 'Asesmen Awal Fase A', phase: 'A', by: 'school', created: '2026-10-01', due: '2026-10-10', students: ['s1', 's2', 's9'], done: { s1: '2026-10-06', s2: '2026-10-06' } },
        { id: 'asm-B1', title: 'Asesmen Awal Fase B', phase: 'B', by: 'school', created: '2026-10-01', due: '2026-10-10', students: ['s3', 's4', 's5'], done: { s3: '2026-10-07', s4: '2026-10-07', s5: '2026-10-07' } },
        { id: 'asm-C1', title: 'Asesmen Awal Fase C', phase: 'C', by: 'school', created: '2026-10-01', due: '2026-10-10', students: ['s6', 's7', 's8', 's10'], done: { s6: '2026-10-08', s7: '2026-10-08', s8: '2026-10-08', s10: '2026-10-08' } },
        { id: 'asm-B2', title: 'Asesmen Lanjutan Fase B: Nilai Tempat & Operasi', phase: 'B', by: 't1', created: '2026-11-25', due: '2026-12-05', students: ['s3', 's4'], done: {} }
      ],
      assignments: [
        { id: 'as1', moduleId: 'M-B-PV', sid: 's3', by: 't1', level: 1, date: '2026-11-24', due: '2026-12-04', status: 'assigned', note: 'Fokus pada nilai digit ratusan dan ribuan.' },
        { id: 'as2', moduleId: 'M-A-TF', sid: 's1', by: 't1', level: 1, date: '2026-11-20', due: '2026-12-02', status: 'assigned', note: '' },
        { id: 'as3', moduleId: 'M-C-DEC', sid: 's10', by: 't2', level: 2, date: '2026-11-12', due: '2026-11-21', status: 'completed', note: '', result: { score: 4, total: 5, before: 0.691, after: null, hints: 1, date: '2026-11-19' } },
        { id: 'as4', moduleId: 'M-C-FR', sid: 's6', by: 't2', level: 2, date: '2026-11-26', due: '2026-12-06', status: 'assigned', note: 'Gunakan model batang sebelum menjawab.' }
      ],
      reviews: {},
      reviewDismissed: {},
      groupOverrides: {},
      groupApprovals: {
        'B-NR-2': { date: '2026-11-24', by: 't1', members: ['s3', 's4'], moduleId: 'M-B-PV' }
      },
      notes: {
        s1: [{ by: 't1', date: '2026-11-20', text: 'Alya mulai lebih yakin saat melihat susunan lima pada ten frame. Di rumah, ajak Alya menghitung benda yang disusun dalam baris berisi lima.' }],
        s3: [{ by: 't1', date: '2026-11-24', text: 'Raka sedang berlatih memahami nilai tempat (ribuan, ratusan, puluhan, satuan). Modul blok basis sepuluh sudah saya tugaskan minggu ini.' }]
      },
      license: { plan: 'starter', status: 'Aktif', period: 'Juli 2026 – Juni 2027', upgrade: null },
      log: [
        { sid: 's10', type: 'module', title: 'Desimal di Garis Bilangan', date: '2026-11-19' },
        { sid: 's3', type: 'practice', title: 'Latihan bebas: Garis Bilangan sampai 10.000', date: '2026-11-21' }
      ]
    };
  };
})();
