/*! xuat-nlpc.js
 * - Đọc "Sổ điểm tổng kết" (mẫu 2, đã có T/Đ) → tự chọn lời nhận xét từ NGÂN HÀNG
 * - Hiển thị đầy đủ nhận xét chung + từng tiêu chí trên web để dễ chỉnh sửa
 * - Điền vào file "Mẫu nhận xét năng lực phẩm chất" (mẫu 3), giữ nguyên định dạng.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XuatNLPC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ===================== 1. KHAI BÁO TIÊU CHÍ ===================== */
  const CRITERIA = [
    { key: 'tuchu',     group: 'nl', label: 'Tự chủ & tự học',      names: ['tự chủ và tự học'] },
    { key: 'giaotiep',  group: 'nl', label: 'Giao tiếp & hợp tác',  names: ['giao tiếp và hợp tác'] },
    { key: 'gqvd',      group: 'nl', label: 'GQVĐ & sáng tạo',      names: ['gqvđ và sáng tạo', 'giải quyết vấn đề và sáng tạo'] },
    { key: 'ngonngu',   group: 'dt', label: 'Ngôn ngữ',             names: ['ngôn ngữ'] },
    { key: 'tinhtoan',  group: 'dt', label: 'Tính toán',            names: ['tính toán'] },
    { key: 'khoahoc',   group: 'dt', label: 'Khoa học',             names: ['khoa học'] },
    { key: 'congnghe',  group: 'dt', label: 'Công nghệ',            optional: true, names: ['công nghệ'] },
    { key: 'tinhoc',    group: 'dt', label: 'Tin học',              optional: true, names: ['tin học'] },
    { key: 'thammi',    group: 'dt', label: 'Thẩm mĩ',              names: ['thẩm mĩ', 'thẩm mỹ'] },
    { key: 'thechat',   group: 'dt', label: 'Thể chất',             names: ['thể chất'] },
    { key: 'yeunuoc',   group: 'pc', label: 'Yêu nước',             names: ['yêu nước'] },
    { key: 'nhanai',    group: 'pc', label: 'Nhân ái',              names: ['nhân ái'] },
    { key: 'chamchi',   group: 'pc', label: 'Chăm chỉ',             names: ['chăm chỉ'] },
    { key: 'trungthuc', group: 'pc', label: 'Trung thực',           names: ['trung thực'] },
    { key: 'trachnhiem', group: 'pc', label: 'Trách nhiệm',         names: ['trách nhiệm'] }
  ];

  const GROUPS = {
    nl: { label: 'Năng lực chung',   bank: 'Nhận xét chung về năng lực',     header: 'nhận xét về năng lực' },
    dt: { label: 'Năng lực đặc thù', bank: 'Nhận xét chung về NL đặc thù',   header: 'nhận xét về năng lực đặc thù' },
    pc: { label: 'Phẩm chất',        bank: 'Nhận xét chung về phẩm chất',    header: 'nhận xét về phẩm chất' }
  };

  const CRITERION_BANK = {
    tuchu: {
      T: ['Chủ động tự học, tự giác hoàn thành nhiệm vụ.', 'Biết tự quản lý việc học, làm bài nghiêm túc.'],
      Đ: ['Cần chủ động hơn khi tự học và chuẩn bị bài.', 'Đôi lúc còn chờ nhắc nhở khi thực hiện nhiệm vụ.']
    },
    giaotiep: {
      T: ['Giao tiếp tự tin, hợp tác tốt với bạn trong nhóm.', 'Biết lắng nghe và trao đổi ý kiến rõ ràng.'],
      Đ: ['Hợp tác được với bạn nhưng cần mạnh dạn phát biểu hơn.', 'Giao tiếp còn hơi rụt rè trong hoạt động nhóm.']
    },
    gqvd: {
      T: ['Biết tìm cách giải quyết vấn đề linh hoạt, sáng tạo.', 'Có ý tưởng hay và vận dụng kiến thức tốt.'],
      Đ: ['Giải quyết được vấn đề cơ bản, cần sáng tạo thêm.', 'Cần linh hoạt hơn khi gặp tình huống mới.']
    },
    ngonngu: {
      T: ['Đọc lưu loát, diễn đạt mạch lạc, viết đúng chính tả.', 'Sử dụng ngôn ngữ tự tin, trình bày ý rõ ràng.'],
      Đ: ['Đọc, viết đạt yêu cầu; cần rèn thêm cách diễn đạt.', 'Cần chú ý viết sạch đẹp và chính xác hơn.']
    },
    tinhtoan: {
      T: ['Tính toán nhanh, chính xác; giải toán mạch lạc.', 'Vận dụng tốt kiến thức toán học vào bài tập.'],
      Đ: ['Thực hiện được các phép tính cơ bản, cần cẩn thận hơn.', 'Cần rèn thêm kĩ năng giải toán có lời văn.']
    },
    khoahoc: {
      T: ['Ham tìm hiểu tự nhiên - xã hội, quan sát tinh tế.', 'Nêu được nhận xét chính xác từ thực tế.'],
      Đ: ['Nắm được kiến thức cơ bản về tự nhiên và xã hội.', 'Cần tích cực quan sát và liên hệ thực tế nhiều hơn.']
    },
    congnghe: {
      T: ['Thực hành thủ công, kĩ thuật khéo léo, đúng quy trình.', 'Biết giữ gìn dụng cụ và sản phẩm làm ra.'],
      Đ: ['Hoàn thành được sản phẩm đơn giản theo hướng dẫn.', 'Cần thao tác cẩn thận và khéo léo hơn.']
    },
    tinhoc: {
      T: ['Thao tác máy tính nhanh nhẹn, sử dụng phần mềm tốt.', 'Tuân thủ tốt quy tắc an toàn khi dùng thiết bị.'],
      Đ: ['Thực hiện được các thao tác cơ bản theo hướng dẫn.', 'Cần rèn thêm kĩ năng sử dụng chuột, bàn phím.']
    },
    thammi: {
      T: ['Có năng khiếu thẩm mĩ, cảm thụ nghệ thuật tốt.', 'Trình bày sản phẩm hài hòa, sáng tạo.'],
      Đ: ['Hoàn thành sản phẩm mĩ thuật, âm nhạc đúng yêu cầu.', 'Cần mạnh dạn thể hiện cảm xúc và sáng tạo hơn.']
    },
    thechat: {
      T: ['Tham gia tập luyện tích cực, thể lực tốt, nhanh nhẹn.', 'Thực hiện đúng động tác và có tinh thần thể thao.'],
      Đ: ['Tham gia đầy đủ các hoạt động rèn luyện sức khỏe.', 'Cần cố gắng thêm để động tác dứt khoát hơn.']
    },
    yeunuoc: {
      T: ['Yêu quý quê hương, tự hào về truyền thống tốt đẹp.', 'Tích cực tham gia các hoạt động tập thể, của trường.'],
      Đ: ['Có ý thức giữ gìn cảnh quan trường lớp sạch đẹp.', 'Cần thể hiện rõ hơn sự hào hứng khi tham gia phong trào.']
    },
    nhanai: {
      T: ['Biết yêu thương, quan tâm, chia sẻ và giúp đỡ bạn bè.', 'Lễ phép với thầy cô, thân thiện với mọi người.'],
      Đ: ['Hòa đồng với bạn bè, biết tôn trọng người khác.', 'Cần quan tâm và chia sẻ với các bạn nhiều hơn.']
    },
    chamchi: {
      T: ['Chăm chỉ học tập, siêng năng làm việc nhà, việc lớp.', 'Luôn cố gắng vươn lên trong học tập và rèn luyện.'],
      Đ: ['Có cố gắng trong học tập, làm bài tương đối đầy đủ.', 'Cần chuyên cần và kiên trì hơn nữa.']
    },
    trungthuc: {
      T: ['Trung thực, thật thà, dám nhận lỗi và sửa lỗi.', 'Giữ lời hứa và tôn trọng sự thật.'],
      Đ: ['Nhìn chung thật thà trong học tập và sinh hoạt.', 'Cần thẳng thắn và tự giác hơn khi mắc lỗi.']
    },
    trachnhiem: {
      T: ['Có tinh thần trách nhiệm cao, giữ gìn đồ dùng cẩn thận.', 'Hoàn thành tốt phần việc được giao.'],
      Đ: ['Có ý thức thực hiện nhiệm vụ được phân công.', 'Cần nâng cao tính trách nhiệm khi làm việc chung.']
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

  function buildComments(students, bank, opts) {
    opts = opts || {};
    const mode = opts.mode || 'majority';
    const rnd = rng(hashSeed(String(opts.seed == null ? 'nlpc' : opts.seed)));
    const pick = {}, detailPick = {}, warnings = [];

    Object.keys(GROUPS).forEach((g) => {
      const b = bank[GROUPS[g].bank];
      if (!b) throw new Error('Ngân hàng thiếu sheet "' + GROUPS[g].bank + '"');
      let T = b.T, D = b.D;
      const ex = g === 'dt' ? excludeRe(students) : null;
      if (ex) { T = T.filter((t) => !ex.test(t)); D = D.filter((t) => !ex.test(t)); }
      if (!T.length || !D.length) throw new Error('Sheet "' + GROUPS[g].bank + '" thiếu lời nhận xét mức T hoặc Đ');
      pick[g] = { 'T': makePicker(T, rnd), 'Đ': makePicker(D, rnd) };
    });

    CRITERIA.forEach((cr) => {
      const cb = CRITERION_BANK[cr.key];
      if (cb) {
        detailPick[cr.key] = {
          'T': makePicker(cb.T || [], rnd),
          'Đ': makePicker(cb['Đ'] || cb.D || [], rnd)
        };
      }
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
        const lv = s.lv[cr.key];
        if ((lv === 'T' || lv === 'Đ') && detailPick[cr.key]) {
          s.detailNx[cr.key] = detailPick[cr.key][lv]();
        } else {
          s.detailNx[cr.key] = lv || '';
        }
      });
    });
    return warnings;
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
        if (colKey[L]) val = (s.detailNx && s.detailNx[colKey[L]]) || s.lv[colKey[L]] || '';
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

  /* ===================== 6. GIAO DIỆN ĐỒNG BỘ ===================== */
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

  function mount(selector, opts) {
    opts = opts || {};
    const host = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!host) { console.warn('XuatNLPC: không thấy vùng hiển thị', selector); return; }
    const base = opts.base || './';
    const bankUrl = opts.bankUrl || base + 'ngan_hang_nhan_xet.json';
    const templateUrl = opts.templateUrl || base + 'mau3_nhan_xet_nlpc.xlsx';
    const templateUrl12 = opts.templateUrl12 || base + 'templates/mau3_nhan_xet_nlpc_lop1-2.xlsx';
    const st = { bank: null, templateBuf: null, tpl: null, note: '', data: null, seed: 1, mode: 'majority', hocKy: '', warnings: [], showAll: true };

    if (!document.getElementById('xuatnlpc-css')) {
      const css = document.createElement('style'); css.id = 'xuatnlpc-css';
      css.textContent =
        '.xn-card{margin:20px 0;padding:20px 22px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;font-family:inherit;color:#0f172a}' +
        '.xn-head{display:flex;align-items:center;gap:10px;margin-bottom:6px}' +
        '.xn-badge{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;background:#dbeafe;color:#1d4ed8;font-weight:700;font-size:13px;flex:0 0 auto}' +
        '.xn-card h3{margin:0;font-size:16px;font-weight:700;color:#0f172a}' +
        '.xn-card p.s{margin:0 0 14px;color:#64748b;font-size:13px;line-height:1.45}' +
        '.xn-box{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin:10px 0}' +
        '.xn-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:8px 0}' +
        '.xn-row label{font-size:13px;font-weight:600;color:#334155;display:inline-flex;align-items:center;gap:6px}' +
        '.xn-card button{padding:8px 14px;border:0;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer;font-size:13px;font-weight:600;transition:background .15s}' +
        '.xn-card button:hover:not(:disabled){background:#1d4ed8}' +
        '.xn-card button.alt{background:#e2e8f0;color:#1e293b}' +
        '.xn-card button.alt:hover:not(:disabled){background:#cbd5e1}' +
        '.xn-card button:disabled{opacity:.45;cursor:not-allowed}' +
        '.xn-card input[type=text],.xn-card select{padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;color:#0f172a}' +
        '.xn-card input[type=file]{font-size:13px;color:#334155}' +
        '.xn-msg{padding:10px 14px;border-radius:10px;font-size:13px;margin:10px 0;line-height:1.45}' +
        '.xn-ok{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}' +
        '.xn-er{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}' +
        '.xn-wa{background:#fef9c3;color:#854d0e;border:1px solid #fef08a}' +
        '.xn-stu-list{display:flex;flex-direction:column;gap:12px;margin-top:12px;max-height:680px;overflow:auto;padding-right:4px}' +
        '.xn-stu{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px}' +
        '.xn-stu-top{display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;margin-bottom:10px;border-bottom:1px solid #f1f5f9;font-size:13px;font-weight:700;color:#1e293b}' +
        '.xn-stu-id{font-size:12px;font-weight:500;color:#64748b}' +
        '.xn-grid-3{display:grid;grid-template-columns:repeat(3,minmax(220px,1fr));gap:10px}' +
        '.xn-grid-crit{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed #e2e8f0}' +
        '.xn-field{display:flex;flex-direction:column;gap:4px}' +
        '.xn-field span{font-size:11.5px;font-weight:600;color:#475569;display:flex;justify-content:space-between}' +
        '.xn-lv-pill{padding:1px 6px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px}' +
        '.xn-field textarea{width:100%;box-sizing:border-box;min-height:62px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-family:inherit;font-size:12px;line-height:1.35;color:#0f172a;resize:vertical}' +
        '.xn-field textarea:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.12)}' +
        '.xn-crit-ta{min-height:48px !important;font-size:11.5px !important}' +
        '@media(max-width:768px){.xn-grid-3{grid-template-columns:1fr}}';
      document.head.appendChild(css);
    }

    host.innerHTML =
      '<div class="xn-card">' +
        '<div class="xn-head"><span class="xn-badge">3</span><h3>Xuất nhận xét Năng lực – Phẩm chất (mẫu 3)</h3></div>' +
        '<p class="s">Chọn file Sổ điểm tổng kết (mẫu 2) đã có mức T/Đ. Xem và chỉnh sửa trực tiếp toàn bộ nhận xét chung lẫn từng tiêu chí rồi xuất đúng file mẫu 3.</p>' +
        '<div class="xn-box">' +
          '<div class="xn-row"><label>Sổ điểm (mẫu 2): <input type="file" id="xn-file" accept=".xls,.xlsx"></label></div>' +
          '<div class="xn-row">' +
            '<label>Học kì (cột D): <input type="text" id="xn-hk" size="13" placeholder="VD: Giữa kỳ 1"></label>' +
            '<label>Mức chung: <select id="xn-mode"><option value="majority">Đa số đạt T → mức T</option><option value="strict">Tất cả đạt T mới mức T</option></select></label>' +
            '<button class="alt" id="xn-toggle-crit" disabled>Ẩn/hiện chi tiết tiêu chí</button>' +
            '<button class="alt" id="xn-shuffle" disabled>Đổi lời nhận xét khác</button>' +
            '<button id="xn-dl" disabled>Tải file mẫu 3 (.xlsx)</button>' +
          '</div>' +
        '</div>' +
        '<div id="xn-msg"></div>' +
        '<div id="xn-prev"></div>' +
      '</div>';

    const $ = (id) => host.querySelector(id);
    const say = (cls, html) => { $('#xn-msg').innerHTML = html ? '<div class="xn-msg xn-' + cls + '">' + html + '</div>' : ''; };

    function renderPreview() {
      const d = st.data; if (!d) return;
      const activeCriteria = CRITERIA.filter((c) => d.students.some((s) => c.key in s.lv));
      let h = '<div class="xn-stu-list">';

      d.students.forEach((s, i) => {
        h += '<div class="xn-stu">' +
          '<div class="xn-stu-top"><span>' + (i + 1) + '. ' + esc(s.ten) + '</span><span class="xn-stu-id">Mã HS: ' + esc(s.ma) + '</span></div>' +
          '<div class="xn-grid-3">' +
            ['nl', 'dt', 'pc'].map((g) =>
              '<label class="xn-field"><span>' + esc(GROUPS[g].label) + '</span>' +
              '<textarea data-kind="group" data-i="' + i + '" data-g="' + g + '">' + esc(s.nx[g]) + '</textarea></label>'
            ).join('') +
          '</div>';

        if (st.showAll) {
          h += '<div class="xn-grid-crit">' +
            activeCriteria.map((cr) => {
              const lv = s.lv[cr.key] || '';
              const txt = (s.detailNx && s.detailNx[cr.key]) || '';
              return '<label class="xn-field"><span>' + esc(cr.label) + (lv ? '<em class="xn-lv-pill">' + esc(lv) + '</em>' : '') + '</span>' +
                '<textarea class="xn-crit-ta" data-kind="crit" data-i="' + i + '" data-k="' + cr.key + '">' + esc(txt) + '</textarea></label>';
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
      st.warnings = buildComments(st.data.students, st.bank, { seed: (st.data.lop || '') + '#' + st.seed, mode: st.mode });
      const wa = st.warnings.length ? '<br>Lưu ý (ô nhận xét để trống, cần tự nhập):<br>' + st.warnings.map(esc).join('<br>') : '';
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
      if (t.dataset.kind === 'group' && t.dataset.g) {
        st.data.students[idx].nx[t.dataset.g] = t.value;
      } else if (t.dataset.kind === 'crit' && t.dataset.k) {
        st.data.students[idx].detailNx[t.dataset.k] = t.value;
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

  return { CRITERIA, GROUPS, parseSoDiem, buildComments, bankFromWorkbook, fillTemplate, groupLevel, mount };
});
