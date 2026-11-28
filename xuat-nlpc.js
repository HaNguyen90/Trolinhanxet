/*! xuat-nlpc.js
 * - Đọc "Sổ điểm tổng kết" (mẫu 2, đã có T/Đ) → tự chọn lời nhận xét từ NGÂN HÀNG
 * - Hiển thị và xuất đầy đủ lời nhận xét cho cả 3 nhóm chung và tất cả các tiêu chí thành phần
 * - Giữ nguyên cấu trúc file mẫu 3 (templates/mau3_nhan_xet_nlpc.xlsx)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XuatNLPC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ===================== 1. KHAI BÁO TIÊU CHÍ ===================== */
  const CRITERIA = [
    { key: 'tuchu',     group: 'nl', label: 'Tự chủ & tự học',     names: ['tự chủ và tự học'] },
    { key: 'giaotiep',  group: 'nl', label: 'Giao tiếp & hợp tác', names: ['giao tiếp và hợp tác'] },
    { key: 'gqvd',      group: 'nl', label: 'GQVĐ & sáng tạo',     names: ['gqvđ và sáng tạo', 'giải quyết vấn đề và sáng tạo'] },
    { key: 'ngonngu',   group: 'dt', label: 'Ngôn ngữ',            names: ['ngôn ngữ'] },
    { key: 'tinhtoan',  group: 'dt', label: 'Tính toán',           names: ['tính toán'] },
    { key: 'khoahoc',   group: 'dt', label: 'Khoa học',            names: ['khoa học'] },
    { key: 'congnghe',  group: 'dt', label: 'Công nghệ',           optional: true, names: ['công nghệ'] },
    { key: 'tinhoc',    group: 'dt', label: 'Tin học',             optional: true, names: ['tin học'] },
    { key: 'thammi',    group: 'dt', label: 'Thẩm mĩ',             names: ['thẩm mĩ', 'thẩm mỹ'] },
    { key: 'thechat',   group: 'dt', label: 'Thể chất',            names: ['thể chất'] },
    { key: 'yeunuoc',   group: 'pc', label: 'Yêu nước',            names: ['yêu nước'] },
    { key: 'nhanai',    group: 'pc', label: 'Nhân ái',             names: ['nhân ái'] },
    { key: 'chamchi',   group: 'pc', label: 'Chăm chỉ',            names: ['chăm chỉ'] },
    { key: 'trungthuc', group: 'pc', label: 'Trung thực',          names: ['trung thực'] },
    { key: 'trachnhiem', group: 'pc', label: 'Trách nhiệm',        names: ['trách nhiệm'] }
  ];

  const GROUPS = {
    nl: { label: 'Năng lực chung',   bank: 'Nhận xét chung về năng lực',     header: 'nhận xét về năng lực' },
    dt: { label: 'Năng lực đặc thù', bank: 'Nhận xét chung về NL đặc thù',   header: 'nhận xét về năng lực đặc thù' },
    pc: { label: 'Phẩm chất',        bank: 'Nhận xét chung về phẩm chất',    header: 'nhận xét về phẩm chất' }
  };

  // Ngân hàng lời nhận xét chi tiết cho TỪNG TIÊU CHÍ theo mức T và Đ
  const CRITERION_BANK = {
    tuchu: {
      T: [
        'Chủ động tự học, tự giác hoàn thành nhiệm vụ.',
        'Biết tự quản lý việc học, làm bài nghiêm túc.',
        'Tự giác ôn bài và chủ động tìm hiểu kiến thức mới.'
      ],
      Đ: [
        'Cần chủ động hơn khi tự học và chuẩn bị bài.',
        'Đôi lúc còn chờ nhắc nhở khi thực hiện nhiệm vụ.',
        'Biết làm bài theo hướng dẫn, cần rèn thêm tính tự giác.'
      ]
    },
    giaotiep: {
      T: [
        'Giao tiếp tự tin, hợp tác tốt với bạn trong nhóm.',
        'Biết lắng nghe và trao đổi ý kiến rõ ràng.',
        'Trao đổi mạch lạc, phối hợp nhịp nhàng khi làm việc nhóm.'
      ],
      Đ: [
        'Hợp tác được với bạn nhưng cần mạnh dạn phát biểu hơn.',
        'Giao tiếp còn hơi rụt rè trong hoạt động nhóm.',
        'Cần chú ý lắng nghe và chia sẻ ý kiến nhiều hơn.'
      ]
    },
    gqvd: {
      T: [
        'Biết tìm cách giải quyết vấn đề linh hoạt, sáng tạo.',
        'Có ý tưởng hay và vận dụng kiến thức tốt.',
        'Nhận diện vấn đề nhanh và đề xuất cách làm hợp lí.'
      ],
      Đ: [
        'Giải quyết được vấn đề cơ bản, cần sáng tạo thêm.',
        'Cần linh hoạt hơn khi gặp tình huống mới.',
        'Biết làm theo mẫu, cần mạnh dạn đề xuất cách giải mới.'
      ]
    },
    ngonngu: {
      T: [
        'Đọc lưu loát, diễn đạt mạch lạc, viết đúng chính tả.',
        'Sử dụng ngôn ngữ tự tin, trình bày ý rõ ràng.',
        'Trình bày ý kiến gãy gọn, viết câu tròn ý và rõ ràng.'
      ],
      Đ: [
        'Đọc, viết đạt yêu cầu; cần rèn thêm cách diễn đạt.',
        'Cần chú ý viết sạch đẹp và chính xác hơn.',
        'Diễn đạt được ý chính, cần nói đủ câu và rõ ràng hơn.'
      ]
    },
    tinhtoan: {
      T: [
        'Tính toán nhanh, chính xác; giải toán mạch lạc.',
        'Vận dụng tốt kiến thức toán học vào bài tập.',
        'Thực hiện phép tính chuẩn xác, trình bày bài giải gọn gàng.'
      ],
      Đ: [
        'Thực hiện được các phép tính cơ bản, cần cẩn thận hơn.',
        'Cần rèn thêm kĩ năng giải toán có lời văn.',
        'Làm được bài tập cơ bản, cần kiểm tra lại kết quả kĩ hơn.'
      ]
    },
    khoahoc: {
      T: [
        'Ham tìm hiểu tự nhiên - xã hội, quan sát tinh tế.',
        'Nêu được nhận xét chính xác từ thực tế.',
        'Biết liên hệ kiến thức tự nhiên và xã hội sát với đời sống.'
      ],
      Đ: [
        'Nắm được kiến thức cơ bản về tự nhiên và xã hội.',
        'Cần tích cực quan sát và liên hệ thực tế nhiều hơn.',
        'Trả lời được câu hỏi đơn giản, cần tìm hiểu sâu hơn.'
      ]
    },
    congnghe: {
      T: [
        'Thực hành thủ công, kĩ thuật khéo léo, đúng quy trình.',
        'Biết giữ gìn dụng cụ và sản phẩm làm ra.',
        'Thao tác gọn gàng, tạo được sản phẩm đúng yêu cầu.'
      ],
      Đ: [
        'Hoàn thành được sản phẩm đơn giản theo hướng dẫn.',
        'Cần thao tác cẩn thận và khéo léo hơn.',
        'Biết sử dụng dụng cụ cơ bản, cần chú ý quy trình làm.'
      ]
    },
    tinhoc: {
      T: [
        'Thao tác máy tính nhanh nhẹn, sử dụng phần mềm tốt.',
        'Tuân thủ tốt quy tắc an toàn khi dùng thiết bị.',
        'Biết khai thác thông tin và sử dụng thiết bị hiệu quả.'
      ],
      Đ: [
        'Thực hiện được các thao tác cơ bản theo hướng dẫn.',
        'Cần rèn thêm kĩ năng sử dụng chuột, bàn phím.',
        'Biết mở và lưu bài cơ bản, cần thao tác chuẩn xác hơn.'
      ]
    },
    thammi: {
      T: [
        'Có năng khiếu thẩm mĩ, cảm thụ nghệ thuật tốt.',
        'Trình bày sản phẩm hài hòa, sáng tạo.',
        'Cảm nhận tốt màu sắc, âm thanh và thể hiện ý tưởng sinh động.'
      ],
      Đ: [
        'Hoàn thành sản phẩm mĩ thuật, âm nhạc đúng yêu cầu.',
        'Cần mạnh dạn thể hiện cảm xúc và sáng tạo hơn.',
        'Tạo được sản phẩm đơn giản, cần chăm chút chi tiết hơn.'
      ]
    },
    thechat: {
      T: [
        'Tham gia tập luyện tích cực, thể lực tốt, nhanh nhẹn.',
        'Thực hiện đúng động tác và có tinh thần thể thao.',
        'Dẻo dai, hào hứng tham gia các trò chơi vận động.'
      ],
      Đ: [
        'Tham gia đầy đủ các hoạt động rèn luyện sức khỏe.',
        'Cần cố gắng thêm để động tác dứt khoát hơn.',
        'Hòa đồng trong trò chơi vận động, cần rèn thêm thể lực.'
      ]
    },
    yeunuoc: {
      T: [
        'Yêu quý quê hương, tự hào về truyền thống tốt đẹp.',
        'Tích cực tham gia các hoạt động tập thể, của trường.',
        'Có ý thức giữ gìn nét đẹp văn hóa và cảnh quan trường lớp.'
      ],
      Đ: [
        'Có ý thức giữ gìn cảnh quan trường lớp sạch đẹp.',
        'Cần thể hiện rõ hơn sự hào hứng khi tham gia phong trào.',
        'Biết tôn trọng truyền thống, cần tích cực tham gia hơn.'
      ]
    },
    nhanai: {
      T: [
        'Biết yêu thương, quan tâm, chia sẻ và giúp đỡ bạn bè.',
        'Lễ phép với thầy cô, thân thiện với mọi người.',
        'Hòa nhã, tôn trọng bạn và sẵn sàng hỗ trợ khi bạn gặp khó.'
      ],
      Đ: [
        'Hòa đồng với bạn bè, biết tôn trọng người khác.',
        'Cần quan tâm và chia sẻ với các bạn nhiều hơn.',
        'Lễ phép với thầy cô, cần chủ động giúp đỡ bạn bè hơn.'
      ]
    },
    chamchi: {
      T: [
        'Chăm chỉ học tập, siêng năng làm việc nhà, việc lớp.',
        'Luôn cố gắng vươn lên trong học tập và rèn luyện.',
        'Chuyên cần, chịu khó hoàn thành đầy đủ bài tập.'
      ],
      Đ: [
        'Có cố gắng trong học tập, làm bài tương đối đầy đủ.',
        'Cần chuyên cần và kiên trì hơn nữa.',
        'Đôi lúc còn mải chơi, cần chăm chỉ ôn luyện đều đặn hơn.'
      ]
    },
    trungthuc: {
      T: [
        'Trung thực, thật thà, dám nhận lỗi và sửa lỗi.',
        'Giữ lời hứa và tôn trọng sự thật.',
        'Ngay thẳng trong học tập, không gian dối khi làm bài.'
      ],
      Đ: [
        'Nhìn chung thật thà trong học tập và sinh hoạt.',
        'Cần thẳng thắn và tự giác hơn khi mắc lỗi.',
        'Biết giữ lời hứa cơ bản, cần rèn thêm tính ngay thẳng.'
      ]
    },
    trachnhiem: {
      T: [
        'Có tinh thần trách nhiệm cao, giữ gìn đồ dùng cẩn thận.',
        'Hoàn thành tốt phần việc được giao.',
        'Tự giác giữ vệ sinh chung và bảo quản đồ dùng học tập.'
      ],
      Đ: [
        'Có ý thức thực hiện nhiệm vụ được phân công.',
        'Cần nâng cao tính trách nhiệm khi làm việc chung.',
        'Biết giữ gìn đồ dùng cá nhân, cần làm việc tập thể chu đáo hơn.'
      ]
    }
  };

  /* ===================== 2. TIỆN ÍCH ===================== */
  const nfc = (s) => String(s == null ? '' : s).normalize('NFC');
  const norm = (s) => nfc(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const unescXml = (s) => String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const colToNum = (L) => L.split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  const numToCol = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

  function normLevel(v) {
    const s = nfc(v).trim().toUpperCase();
    if (s === 'T' || s === 'TỐT') return 'T';
    if (s === 'Đ' || s === 'D' || s === 'ĐẠT') return 'Đ';
    if (s === 'C' || s === 'CCG' || s === 'CẦN CỐ GẮNG') return 'C';
    return '';
  }

  /* ===================== 3. ĐỌC SỔ ĐIỂM (MẪU 2) ===================== */
  function parseSoDiem(rows) {
    let hdr = -1, colOf = {};
    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      const found = {}; let cnt = 0;
      (rows[r] || []).forEach((cell, c) => {
        const n = norm(cell); if (!n) return;
        CRITERIA.forEach((cr) => { if (found[cr.key] == null && cr.names.indexOf(n) >= 0) { found[cr.key] = c; cnt++; } });
      });
      if (cnt >= 10) { hdr = r; colOf = found; break; }
    }
    if (hdr < 0) throw new Error('Không tìm thấy dòng tiêu đề các cột Năng lực/Phẩm chất.');
    const missing = CRITERIA.filter((c) => colOf[c.key] == null && !c.optional).map((c) => c.names[0]);
    if (missing.length) throw new Error('Sổ điểm thiếu cột: ' + missing.join(', '));

    let maCol = -1, tenCol = -1, title = '';
    for (let r = 0; r <= hdr; r++) {
      (rows[r] || []).forEach((cell, c) => {
        const n = norm(cell);
        if (n === 'mã học sinh' && maCol < 0) maCol = c;
        if (n.indexOf('họ và tên') === 0 && tenCol < 0) tenCol = c;
        if (!title && n.indexOf('bảng kết quả đánh giá') >= 0) title = nfc(cell).replace(/\s+/g, ' ').trim();
      });
    }
    if (maCol < 0 || tenCol < 0) throw new Error('Không tìm thấy cột "Mã học sinh" hoặc "Họ và tên học sinh".');

    const students = [];
    for (let r = hdr + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const ma = String(row[maCol] == null ? '' : row[maCol]).trim();
      const ten = nfc(row[tenCol]).replace(/\s+/g, ' ').trim();
      if (!ma || !ten) continue;
      const lv = {};
      CRITERIA.forEach((cr) => { if (colOf[cr.key] != null) lv[cr.key] = normLevel(row[colOf[cr.key]]); });
      students.push({ ma, ten, lv, nx: { nl: '', dt: '', pc: '' }, detailNx: {} });
    }
    if (!students.length) throw new Error('Không đọc được học sinh nào dưới dòng tiêu đề.');

    const mClass = /L[ỚỞỠỢỜ]P\s*:?\s*([0-9A-Za-zÀ-ỹ]+)/i.exec(title);
    const mTerm = /(GIỮA|CUỐI)\s+(?:HỌC\s+)?K[ÌỲÍỴ]\s*(II|I|1|2)\b/i.exec(title);
    let hocKy = '';
    if (mTerm) hocKy = (/giữa/i.test(mTerm[1]) ? 'Giữa kỳ ' : 'Cuối kỳ ') + (/^(II|2)$/i.test(mTerm[2]) ? '2' : '1');
    return { title, lop: mClass ? mClass[1] : '', hocKy, students, absent: CRITERIA.filter((c) => colOf[c.key] == null).map((c) => c.key) };
  }

  /* ===================== 4. CHỌN LỜI NHẬN XÉT ===================== */
  function hashSeed(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function makePicker(list, rnd) {
    let q = [], last = null;
    return function () {
      if (!q.length) {
        q = shuffle(list, rnd);
        if (q.length > 1 && q[q.length - 1] === last) { const t = q[0]; q[0] = q[q.length - 1]; q[q.length - 1] = t; }
      }
      last = q.pop(); return last;
    };
  }

  function groupLevel(lvls, mode) {
    if (lvls.some((l) => !l)) return { lv: '', why: 'thiếu mức đánh giá' };
    if (lvls.some((l) => l === 'C')) return { lv: '', why: 'có mức C (thầy/cô tự nhập)' };
    const t = lvls.filter((l) => l === 'T').length, n = lvls.length;
    return { lv: mode === 'strict' ? (t === n ? 'T' : 'Đ') : (t * 2 > n ? 'T' : 'Đ') };
  }

  function excludeRe(students) {
    const parts = [];
    if (students.every((s) => !('tinhoc' in s.lv))) parts.push('tin học|máy tính|phần mềm|lập trình');
    if (students.every((s) => !('congnghe' in s.lv))) parts.push('công nghệ|kĩ thuật|kỹ thuật');
    return parts.length ? new RegExp(parts.join('|'), 'i') : null;
  }

  function getCriterionSentences(crKey, lv) {
    const cb = CRITERION_BANK[crKey] || {};
    const list = (lv === 'T' ? cb.T : (cb['Đ'] || cb.D)) || [];
    if (list.length) return list.slice();
    return lv === 'T'
      ? ['Hoàn thành tốt nội dung tiêu chí được đánh giá.']
      : ['Đạt yêu cầu cơ bản của tiêu chí, cần rèn luyện thêm.'];
  }

  function buildPools(students, bank) {
    const pools = { group: {}, crit: {} };
    Object.keys(GROUPS).forEach((g) => {
      const b = bank[GROUPS[g].bank];
      if (!b) throw new Error('Ngân hàng thiếu sheet "' + GROUPS[g].bank + '"');
      let T = b.T.slice(), D = b.D.slice();
      const ex = g === 'dt' ? excludeRe(students) : null;
      if (ex) { T = T.filter((t) => !ex.test(t)); D = D.filter((t) => !ex.test(t)); }
      if (!T.length || !D.length) throw new Error('Sheet "' + GROUPS[g].bank + '" thiếu lời nhận xét mức T hoặc Đ');
      pools.group[g] = { T, Đ: D };
    });
    CRITERIA.forEach((cr) => {
      pools.crit[cr.key] = {
        T: getCriterionSentences(cr.key, 'T'),
        Đ: getCriterionSentences(cr.key, 'Đ')
      };
    });
    return pools;
  }

  function buildComments(students, bank, opts) {
    opts = opts || {};
    const mode = opts.mode || 'majority';
    const rnd = rng(hashSeed(String(opts.seed == null ? 'nlpc' : opts.seed)));
    const pools = buildPools(students, bank);
    const pick = {}, detailPick = {}, warnings = [];

    Object.keys(GROUPS).forEach((g) => {
      pick[g] = {
        T: makePicker(pools.group[g].T, rnd),
        Đ: makePicker(pools.group[g]['Đ'], rnd)
      };
    });
    CRITERIA.forEach((cr) => {
      detailPick[cr.key] = {
        T: makePicker(pools.crit[cr.key].T, rnd),
        Đ: makePicker(pools.crit[cr.key]['Đ'], rnd)
      };
    });

    students.forEach((s) => {
      Object.keys(GROUPS).forEach((g) => {
        const lvls = CRITERIA.filter((c) => c.group === g && c.key in s.lv).map((c) => s.lv[c.key]);
        const r = groupLevel(lvls, mode);
        if (!r.lv) { s.nx[g] = ''; warnings.push(s.ten + ' – ' + GROUPS[g].label + ': ' + r.why); }
        else s.nx[g] = pick[g][r.lv]();
      });

      s.detailNx = {};
      CRITERIA.forEach((cr) => {
        const lv = s.lv[cr.key] || 'T';
        const effectiveLv = (lv === 'T' || lv === 'Đ') ? lv : 'T';
        s.detailNx[cr.key] = detailPick[cr.key][effectiveLv]();
      });
    });
    return { warnings, pools };
  }

  function pickNextFromList(list, currentVal) {
    if (!Array.isArray(list) || !list.length) return currentVal;
    if (list.length === 1) return list[0];
    const idx = list.indexOf(currentVal);
    return list[(idx + 1) % list.length];
  }

  function bankFromWorkbook(XLSX, wb) {
    const bank = {};
    wb.SheetNames.forEach((name) => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: '' });
      const d = { T: [], D: [] };
      rows.slice(3).forEach((r) => {
        const txt = String(r[1] || '').trim(), lv = normLevel(r[2]);
        if (txt && lv === 'T') d.T.push(txt);
        if (txt && lv === 'Đ') d.D.push(txt);
      });
      bank[name] = d;
    });
    return bank;
  }

  /* ===================== 5. ĐIỀN VÀO FILE MẪU 3 ===================== */
  async function fillTemplate(JSZip, templateBuf, students, hocKy) {
    const zip = await JSZip.loadAsync(templateBuf);
    const sheetPath = 'xl/worksheets/sheet1.xml', sstPath = 'xl/sharedStrings.xml';
    if (!zip.file(sheetPath) || !zip.file(sstPath)) throw new Error('File mẫu 3 không đúng cấu trúc.');
    let sheet = await zip.file(sheetPath).async('string');
    const sst = await zip.file(sstPath).async('string');

    const oldSi = sst.match(/<si>[\s\S]*?<\/si>|<si\/>/g) || [];
    const oldText = oldSi.map((x) => unescXml((x.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')));

    const sdMatch = /<sheetData>([\s\S]*)<\/sheetData>/.exec(sheet);
    if (!sdMatch) throw new Error('Không tìm thấy sheetData trong file mẫu.');
    const rowsXml = sdMatch[1].match(/<row r="\d+"[^>]*>[\s\S]*?<\/row>|<row r="\d+"[^>]*\/>/g) || [];
    const rowNo = (x) => +/<row r="(\d+)"/.exec(x)[1];
    const headRows = rowsXml.filter((x) => rowNo(x) <= 2);
    const row3 = rowsXml.find((x) => rowNo(x) === 3);
    if (headRows.length < 2 || !row3) throw new Error('File mẫu 3 phải có 2 dòng tiêu đề và ít nhất 1 dòng học sinh mẫu.');

    const colKey = {}, colGroup = {};
    const cellRe = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let m;
    while ((m = cellRe.exec(headRows[1])) !== null) {
      if (!/t="s"/.test(m[3])) continue;
      const v = /<v>(\d+)<\/v>/.exec(m[4] || ''); if (!v) continue;
      const n = norm(oldText[+v[1]]);
      const cr = CRITERIA.find((c) => c.names.indexOf(n) >= 0);
      if (cr) colKey[m[1]] = cr.key;
      Object.keys(GROUPS).forEach((g) => { if (GROUPS[g].header === n) colGroup[m[1]] = g; });
    }
    const missCols = CRITERIA.filter((c) => students.some((s) => c.key in s.lv) && !Object.values(colKey).includes(c.key)).map((c) => c.names[0]);
    if (missCols.length || Object.keys(colGroup).length < 3) throw new Error('File mẫu 3 thiếu cột: ' + (missCols.join(', ') || 'Nhận xét'));

    const rowStyle = {};
    cellRe.lastIndex = 0;
    while ((m = cellRe.exec(row3)) !== null) { const s = /\ss="(\d+)"/.exec(m[3]); rowStyle[m[1]] = s ? s[1] : '0'; }
    const colStyle = {};
    (sheet.match(/<col [^>]*>/g) || []).forEach((c) => {
      const mn = +/min="(\d+)"/.exec(c)[1], mx = +/max="(\d+)"/.exec(c)[1], st = /style="(\d+)"/.exec(c);
      for (let i = mn; i <= mx; i++) colStyle[numToCol(i)] = st ? st[1] : '0';
    });
    const rowAttrs = /<row r="3"([^>]*)>/.exec(row3)[1];
    const dimMatch = /<dimension ref="A1:([A-Z]+)\d+"\/>/.exec(sheet);
    const lastCol = dimMatch ? dimMatch[1] : 'V';
    const lastColNum = colToNum(lastCol);

    const newSi = [], keepMap = {}, textMap = {};
    let refCount = 0;
    const keepOld = (i) => { if (keepMap[i] == null) { newSi.push(oldSi[i]); keepMap[i] = newSi.length - 1; } return keepMap[i]; };
    const addText = (t) => { if (textMap[t] == null) { newSi.push('<si><t xml:space="preserve">' + escXml(t) + '</t></si>'); textMap[t] = newSi.length - 1; } return textMap[t]; };
    const remapHead = (x) => x.replace(/(<c [^>]*t="s"[^>]*>)<v>(\d+)<\/v>/g, (_, a, i) => { refCount++; return a + '<v>' + keepOld(+i) + '</v>'; });

    const headXml = headRows.map(remapHead).join('');
    const cellS = (L, r, text) => { refCount++; return '<c r="' + L + r + '" s="' + (rowStyle[L] || colStyle[L] || '0') + '" t="s"><v>' + addText(text) + '</v></c>'; };
    const cellE = (L, r, text) => { refCount++; return '<c r="' + L + r + '" s="' + (colStyle[L] || '0') + '" t="s"><v>' + addText(text) + '</v></c>'; };

    let body = '';
    students.forEach((s, i) => {
      const r = 3 + i;
      let cells = cellS('A', r, String(i + 1)) + cellS('B', r, s.ma) + cellS('C', r, s.ten) + cellS('D', r, hocKy);
      for (let n = 5; n <= lastColNum; n++) {
        const L = numToCol(n);
        let val = '';
        if (colKey[L]) val = (s.detailNx && s.detailNx[colKey[L]]) || '';
        else if (colGroup[L]) val = s.nx[colGroup[L]] || '';
        if (val) cells += cellE(L, r, val);
      }
      body += '<row r="' + r + '"' + rowAttrs + '>' + cells + '</row>';
    });

    sheet = sheet.replace(/<sheetData>[\s\S]*<\/sheetData>/, () => '<sheetData>' + headXml + body + '</sheetData>')
                 .replace(/<dimension ref="A1:[A-Z]+\d+"\/>/, '<dimension ref="A1:' + lastCol + (2 + students.length) + '"/>');
    const sstHead = /<sst [^>]*>/.exec(sst)[0].replace(/count="\d+"/, 'count="' + refCount + '"').replace(/uniqueCount="\d+"/, 'uniqueCount="' + newSi.length + '"');
    const newSst = sst.slice(0, sst.indexOf('<sst ')) + sstHead + newSi.join('') + '</sst>';
    zip.file(sheetPath, sheet, { createFolders: false });
    zip.file(sstPath, newSst, { createFolders: false });
    return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  }

  /* ===================== 6. GIAO DIỆN ĐỒNG BỘ 2 TAB ===================== */
  const CDN = {
    xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
  };
  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = () => fail(new Error('Không tải được thư viện: ' + src)); document.head.appendChild(s);
    });
  }
  async function ensureLibs() {
    if (!window.XLSX) await loadScript(CDN.xlsx);
    if (!window.JSZip) await loadScript(CDN.jszip);
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function injectSharedStyles() {
    if (document.getElementById('xuatnlpc-css')) return;
    const css = document.createElement('style'); css.id = 'xuatnlpc-css';
    css.textContent =
      '.xn-shell{max-width:1160px;margin:20px auto;background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 4px 18px rgba(15,23,42,.04);overflow:hidden;font-family:inherit;color:#0f172a}' +
      '.xn-topbar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:16px 22px;background:#fff;border-bottom:1px solid #e2e8f0}' +
      '.xn-brand{display:flex;align-items:center;gap:10px}' +
      '.xn-brand-dot{width:10px;height:10px;border-radius:999px;background:#2563eb}' +
      '.xn-brand-title{font-size:17px;font-weight:700;color:#0f172a}' +
      '.xn-tabs{display:inline-flex;background:#f1f5f9;padding:4px;border-radius:10px;gap:4px}' +
      '.xn-tab{padding:8px 16px;border:0;border-radius:8px;background:transparent;color:#475569;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}' +
      '.xn-tab.active{background:#2563eb;color:#fff;box-shadow:0 1px 4px rgba(37,99,235,.25)}' +
      '.xn-panel{padding:20px 22px}' +
      '.xn-panel[hidden]{display:none}' +
      '.xn-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-bottom:14px}' +
      '.xn-card p.s{margin:4px 0 12px;color:#64748b;font-size:13px}' +
      '.xn-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:8px 0}' +
      '.xn-row label{font-size:13px;font-weight:600;color:#334155;display:inline-flex;align-items:center;gap:6px}' +
      '.xn-btn{padding:8px 14px;border:0;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer;font-size:13px;font-weight:600;transition:background .15s}' +
      '.xn-btn:hover:not(:disabled){background:#1d4ed8}' +
      '.xn-btn.alt{background:#e2e8f0;color:#1e293b}' +
      '.xn-btn.alt:hover:not(:disabled){background:#cbd5e1}' +
      '.xn-btn:disabled{opacity:.45;cursor:not-allowed}' +
      '.xn-shell input[type=text],.xn-shell select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;color:#0f172a}' +
      '.xn-shell input[type=file]{font-size:13px;color:#334155}' +
      '.xn-msg{padding:10px 14px;border-radius:10px;font-size:13px;margin:10px 0;line-height:1.45}' +
      '.xn-ok{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}' +
      '.xn-er{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}' +
      '.xn-wa{background:#fef9c3;color:#854d0e;border:1px solid #fef08a}' +
      '.xn-stu-list{display:flex;flex-direction:column;gap:12px;max-height:700px;overflow:auto;padding-right:4px}' +
      '.xn-stu{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px}' +
      '.xn-stu-top{display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;margin-bottom:10px;border-bottom:1px solid #f1f5f9;font-size:13.5px;font-weight:700;color:#0f172a}' +
      '.xn-stu-id{font-size:12px;font-weight:500;color:#64748b}' +
      '.xn-grid-3{display:grid;grid-template-columns:repeat(3,minmax(220px,1fr));gap:10px}' +
      '.xn-grid-crit{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed #e2e8f0}' +
      '.xn-item{display:flex;flex-direction:column;gap:4px}' +
      '.xn-item-hd{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:#475569}' +
      '.xn-lv-pill{padding:1px 6px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px}' +
      '.xn-edit-row{display:flex;align-items:stretch;gap:6px}' +
      '.xn-edit-row textarea{flex:1;min-width:0;min-height:58px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-family:inherit;font-size:12px;line-height:1.35;color:#0f172a;resize:vertical}' +
      '.xn-edit-row textarea:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.12)}' +
      '.xn-swap{flex:0 0 30px;width:30px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all .15s}' +
      '.xn-swap:hover:not(:disabled){background:#2563eb;color:#fff;border-color:#2563eb}' +
      '.xn-swap:disabled{opacity:.35;cursor:not-allowed}' +
      '.xn-crit-ta{min-height:46px !important;font-size:11.5px !important}' +
      '@media(max-width:768px){.xn-grid-3{grid-template-columns:1fr}}';
    document.head.appendChild(css);
  }

  function renderNlpcBody(host, opts) {
    opts = opts || {};
    const base = opts.base || './';
    const bankUrl = opts.bankUrl || base + 'ngan_hang_nhan_xet.json';
    const templateUrl = opts.templateUrl || base + 'mau3_nhan_xet_nlpc.xlsx';
    const templateUrl12 = opts.templateUrl12 || base + 'templates/mau3_nhan_xet_nlpc_lop1-2.xlsx';
    const st = { bank: null, pools: null, templateBuf: null, tpl: null, note: '', data: null, seed: 1, mode: 'majority', hocKy: '', warnings: [], showAll: true };

    host.innerHTML =
      '<div class="xn-card">' +
        '<p class="s">Chọn file Sổ điểm tổng kết (mẫu 2) đã có mức T/Đ. Tất cả các dòng đều là lời nhận xét; bấm <b>↻</b> để đổi từng câu hoặc sửa trực tiếp rồi tải file mẫu 3.</p>' +
        '<div class="xn-row"><label>Sổ điểm (mẫu 2): <input type="file" id="xn-file" accept=".xls,.xlsx"></label></div>' +
        '<div class="xn-row">' +
          '<label>Học kì (cột D): <input type="text" id="xn-hk" size="13" placeholder="VD: Giữa kỳ 1"></label>' +
          '<label>Mức chung: <select id="xn-mode"><option value="majority">Đa số đạt T → mức T</option><option value="strict">Tất cả đạt T mới mức T</option></select></label>' +
          '<button class="xn-btn alt" id="xn-toggle-crit" disabled>Ẩn/hiện chi tiết tiêu chí</button>' +
          '<button class="xn-btn alt" id="xn-shuffle" disabled>Đổi tất cả</button>' +
          '<button class="xn-btn" id="xn-dl" disabled>Tải file mẫu 3 (.xlsx)</button>' +
        '</div>' +
      '</div>' +
      '<div id="xn-msg"></div>' +
      '<div id="xn-prev"></div>';

    const $ = (id) => host.querySelector(id);
    const say = (cls, html) => { $('#xn-msg').innerHTML = html ? '<div class="xn-msg xn-' + cls + '">' + html + '</div>' : ''; };

    function getGroupPool(student, g) {
      if (!st.pools || !st.pools.group[g]) return [];
      const lvls = CRITERIA.filter((c) => c.group === g && c.key in student.lv).map((c) => student.lv[c.key]);
      const r = groupLevel(lvls, st.mode);
      return r.lv ? (st.pools.group[g][r.lv] || []) : [];
    }

    function getCritPool(student, key) {
      if (!st.pools || !st.pools.crit[key]) return [];
      const lv = student.lv[key] === 'Đ' ? 'Đ' : 'T';
      return st.pools.crit[key][lv] || [];
    }

    function renderPreview() {
      const d = st.data; if (!d) return;
      const activeCriteria = CRITERIA.filter((c) => d.students.some((s) => c.key in s.lv));
      let h = '<div class="xn-stu-list">';

      d.students.forEach((s, i) => {
        h += '<div class="xn-stu">' +
          '<div class="xn-stu-top"><span>' + (i + 1) + '. ' + esc(s.ten) + '</span><span class="xn-stu-id">Mã HS: ' + esc(s.ma) + '</span></div>' +
          '<div class="xn-grid-3">' +
            ['nl', 'dt', 'pc'].map((g) => {
              const canSwap = getGroupPool(s, g).length > 1;
              return '<div class="xn-item">' +
                '<div class="xn-item-hd"><span>' + esc(GROUPS[g].label) + '</span></div>' +
                '<div class="xn-edit-row">' +
                  '<textarea data-kind="group" data-i="' + i + '" data-g="' + g + '">' + esc(s.nx[g]) + '</textarea>' +
                  '<button type="button" class="xn-swap" title="Đổi nhận xét khác" data-swap="group" data-i="' + i + '" data-g="' + g + '"' + (canSwap ? '' : ' disabled') + '>↻</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>';

        if (st.showAll) {
          h += '<div class="xn-grid-crit">' +
            activeCriteria.map((cr) => {
              const lv = s.lv[cr.key] || '';
              const txt = (s.detailNx && s.detailNx[cr.key]) || '';
              const canSwap = getCritPool(s, cr.key).length > 1;
              return '<div class="xn-item">' +
                '<div class="xn-item-hd"><span>' + esc(cr.label) + '</span>' + (lv ? '<em class="xn-lv-pill">' + esc(lv) + '</em>' : '') + '</div>' +
                '<div class="xn-edit-row">' +
                  '<textarea class="xn-crit-ta" data-kind="crit" data-i="' + i + '" data-k="' + cr.key + '">' + esc(txt) + '</textarea>' +
                  '<button type="button" class="xn-swap" title="Đổi nhận xét tiêu chí" data-swap="crit" data-i="' + i + '" data-k="' + cr.key + '"' + (canSwap ? '' : ' disabled') + '>↻</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>';
        }
        h += '</div>';
      });

      $('#xn-prev').innerHTML = h + '</div>';
    }

    async function pickTemplate(lop12) {
      st.note = '';
      if (!lop12) return st.templateBuf;
      try {
        const r = await fetch(templateUrl12);
        if (r.ok) {
          const b = await r.arrayBuffer(), u = new Uint8Array(b);
          if (u[0] === 0x50 && u[1] === 0x4B) return b;
        }
      } catch (e) {}
      st.note = '<br>Sổ điểm không có cột Công nghệ, Tin học (lớp 1–2): các câu nhận xét nhắc tới hai môn đó đã được loại ra.';
      return st.templateBuf;
    }

    function regenerate() {
      const res = buildComments(st.data.students, st.bank, { seed: (st.data.lop || '') + '#' + st.seed, mode: st.mode });
      st.warnings = res.warnings;
      st.pools = res.pools;
      const wa = st.warnings.length ? '<br>Lưu ý (ô nhận xét chung để trống, cần tự nhập):<br>' + st.warnings.map(esc).join('<br>') : '';
      say(st.warnings.length ? 'wa' : 'ok', 'Đã đọc ' + st.data.students.length + ' học sinh' + (st.data.lop ? ' lớp ' + esc(st.data.lop) : '') + '.' + st.note + wa);
      renderPreview();
    }

    $('#xn-file').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        say('ok', 'Đang xử lý...');
        await ensureLibs();
        if (!st.bank) st.bank = await (await fetch(bankUrl)).json();
        if (!st.templateBuf) {
          const r = await fetch(templateUrl); if (!r.ok) throw new Error('Không tải được file mẫu 3: ' + templateUrl);
          st.templateBuf = await r.arrayBuffer();
        }
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
        st.data = parseSoDiem(rows);
        st.tpl = await pickTemplate(st.data.absent.length > 0);
        st.hocKy = st.data.hocKy || st.hocKy; $('#xn-hk').value = st.hocKy;
        regenerate();
        $('#xn-dl').disabled = false;
        $('#xn-shuffle').disabled = false;
        $('#xn-toggle-crit').disabled = false;
      } catch (err) { st.data = null; $('#xn-prev').innerHTML = ''; say('er', esc(err.message)); }
    });

    $('#xn-hk').addEventListener('input', (e) => { st.hocKy = e.target.value; });
    $('#xn-mode').addEventListener('change', (e) => { st.mode = e.target.value; if (st.data) regenerate(); });
    $('#xn-shuffle').addEventListener('click', () => { st.seed++; if (st.data) regenerate(); });
    $('#xn-toggle-crit').addEventListener('click', () => { st.showAll = !st.showAll; if (st.data) renderPreview(); });

    host.addEventListener('input', (e) => {
      const t = e.target;
      if (t.tagName !== 'TEXTAREA' || !st.data) return;
      const idx = +t.dataset.i;
      if (t.dataset.kind === 'group' && t.dataset.g) st.data.students[idx].nx[t.dataset.g] = t.value;
      else if (t.dataset.kind === 'crit' && t.dataset.k) st.data.students[idx].detailNx[t.dataset.k] = t.value;
    });

    host.addEventListener('click', (e) => {
      const btn = e.target.closest('.xn-swap');
      if (!btn || !st.data) return;
      const idx = +btn.dataset.i;
      const student = st.data.students[idx];
      if (!student) return;

      if (btn.dataset.swap === 'group' && btn.dataset.g) {
        const g = btn.dataset.g;
        const nextVal = pickNextFromList(getGroupPool(student, g), student.nx[g]);
        student.nx[g] = nextVal;
        const ta = host.querySelector('textarea[data-kind="group"][data-i="' + idx + '"][data-g="' + g + '"]');
        if (ta) ta.value = nextVal;
      } else if (btn.dataset.swap === 'crit' && btn.dataset.k) {
        const k = btn.dataset.k;
        const cur = student.detailNx[k] || '';
        const nextVal = pickNextFromList(getCritPool(student, k), cur);
        student.detailNx[k] = nextVal;
        const ta = host.querySelector('textarea[data-kind="crit"][data-i="' + idx + '"][data-k="' + k + '"]');
        if (ta) ta.value = nextVal;
      }
    });

    $('#xn-dl').addEventListener('click', async () => {
      try {
        if (!st.hocKy.trim()) { say('er', 'Hãy nhập Học kì (ví dụ: Giữa kỳ 1) trước khi tải.'); return; }
        const out = await fillTemplate(JSZip, st.tpl || st.templateBuf, st.data.students, st.hocKy.trim());
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = 'mau_nhan_xet_nang_luc_pham_chat_' + (st.data.lop || 'lop') + '.xlsx';
        document.body.appendChild(a); a.click(); a.remove();
      } catch (err) { say('er', esc(err.message)); }
    });
  }

  function mount(selector, opts) {
    injectSharedStyles();
    const host = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!host) return;
    renderNlpcBody(host, opts);
  }

  function mountUnified(opts) {
    opts = opts || {};
    injectSharedStyles();
    const subjectEl = typeof opts.subjectSelector === 'string'
      ? document.querySelector(opts.subjectSelector)
      : opts.subjectSelector;
    if (!subjectEl) return;

    const shell = document.createElement('div');
    shell.className = 'xn-shell';
    shell.id = 'xn-unified-shell';

    shell.innerHTML =
      '<div class="xn-topbar">' +
        '<div class="xn-brand"><span class="xn-brand-dot"></span><span class="xn-brand-title">' + esc(opts.title || 'Trợ lý nhận xét học sinh') + '</span></div>' +
        '<div class="xn-tabs" role="tablist">' +
          '<button type="button" class="xn-tab active" data-tab="subject">Nhận xét môn học</button>' +
          '<button type="button" class="xn-tab" data-tab="nlpc">Năng lực – Phẩm chất</button>' +
        '</div>' +
      '</div>' +
      '<div class="xn-panel" data-panel="subject"></div>' +
      '<div class="xn-panel" data-panel="nlpc" hidden></div>';

    subjectEl.parentNode.insertBefore(shell, subjectEl);
    const panelSubject = shell.querySelector('[data-panel="subject"]');
    const panelNlpc = shell.querySelector('[data-panel="nlpc"]');
    panelSubject.appendChild(subjectEl);

    renderNlpcBody(panelNlpc, opts);

    shell.querySelectorAll('.xn-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        shell.querySelectorAll('.xn-tab').forEach((t) => t.classList.toggle('active', t === tab));
        panelSubject.hidden = target !== 'subject';
        panelNlpc.hidden = target !== 'nlpc';
      });
    });
  }

  return { CRITERIA, GROUPS, parseSoDiem, buildComments, bankFromWorkbook, fillTemplate, groupLevel, mount, mountUnified };
});
