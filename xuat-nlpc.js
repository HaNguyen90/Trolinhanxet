/*! xuat-nlpc.js
 * Đọc "Sổ điểm tổng kết" (mẫu 2, đã có T/Đ) → tự chọn lời nhận xét từ NGÂN HÀNG
 * → điền vào file "Mẫu nhận xét năng lực phẩm chất" (mẫu 3).
 *
 * Nguyên tắc giữ nguyên mẫu: KHÔNG tạo file mới. Chương trình mở chính file mẫu 3
 * (templates/mau3_nhan_xet_nlpc.xlsx), chỉ ghi giá trị vào các ô dữ liệu từ hàng 3 trở đi.
 * Tiêu đề, ô gộp, độ rộng cột, font, tên sheet... giữ nguyên từng byte.
 *
 * Cần: SheetJS (đọc .xls/.xlsx) + JSZip (điền mẫu). Tự tải từ cdnjs nếu trang chưa có.
 * File này chạy được cả trong trình duyệt lẫn Node (để kiểm thử).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XuatNLPC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ===================== 1. KHAI BÁO TIÊU CHÍ ===================== */
  // names: các cách viết tên cột (đã chuẩn hóa chữ thường) để khớp theo TÊN, không theo vị trí
  const CRITERIA = [
    { key: 'tuchu',     group: 'nl', names: ['tự chủ và tự học'] },
    { key: 'giaotiep',  group: 'nl', names: ['giao tiếp và hợp tác'] },
    { key: 'gqvd',      group: 'nl', names: ['gqvđ và sáng tạo', 'giải quyết vấn đề và sáng tạo'] },
    { key: 'ngonngu',   group: 'dt', names: ['ngôn ngữ'] },
    { key: 'tinhtoan',  group: 'dt', names: ['tính toán'] },
    { key: 'khoahoc',   group: 'dt', names: ['khoa học'] },
    { key: 'congnghe',  group: 'dt', optional: true, names: ['công nghệ'] },
    { key: 'tinhoc',    group: 'dt', optional: true, names: ['tin học'] },
    { key: 'thammi',    group: 'dt', names: ['thẩm mĩ', 'thẩm mỹ'] },
    { key: 'thechat',   group: 'dt', names: ['thể chất'] },
    { key: 'yeunuoc',   group: 'pc', names: ['yêu nước'] },
    { key: 'nhanai',    group: 'pc', names: ['nhân ái'] },
    { key: 'chamchi',   group: 'pc', names: ['chăm chỉ'] },
    { key: 'trungthuc', group: 'pc', names: ['trung thực'] },
    { key: 'trachnhiem', group: 'pc', names: ['trách nhiệm'] }
  ];

  // Mỗi nhóm: sheet trong ngân hàng + tiêu đề cột "Nhận xét ..." trong mẫu 3
  const GROUPS = {
    nl: { label: 'Năng lực chung',   bank: 'Nhận xét chung về năng lực',     header: 'nhận xét về năng lực' },
    dt: { label: 'Năng lực đặc thù', bank: 'Nhận xét chung về NL đặc thù',   header: 'nhận xét về năng lực đặc thù' },
    pc: { label: 'Phẩm chất',        bank: 'Nhận xét chung về phẩm chất',    header: 'nhận xét về phẩm chất' }
  };

  /* ===================== 2. TIỆN ÍCH ===================== */
  const nfc = (s) => String(s == null ? '' : s).normalize('NFC');
  const norm = (s) => nfc(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const unescXml = (s) => String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const colToNum = (L) => L.split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0); // A=1
  const numToCol = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

  function normLevel(v) {
    const s = nfc(v).trim().toUpperCase();
    if (s === 'T' || s === 'TỐT') return 'T';
    if (s === 'Đ' || s === 'D' || s === 'ĐẠT') return 'Đ';
    if (s === 'C' || s === 'CCG' || s === 'CẦN CỐ GẮNG') return 'C';
    return '';
  }

  /* ===================== 3. ĐỌC SỔ ĐIỂM (MẪU 2) ===================== */
  // rows: mảng 2 chiều (SheetJS: sheet_to_json(ws,{header:1,raw:false,defval:''}))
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
    if (hdr < 0) throw new Error('Không tìm thấy dòng tiêu đề các cột Năng lực/Phẩm chất. Đây có đúng là sổ điểm tổng kết (mẫu 2) không?');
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
      students.push({ ma, ten, lv, nx: { nl: '', dt: '', pc: '' } });
    }
    if (!students.length) throw new Error('Không đọc được học sinh nào dưới dòng tiêu đề.');

    const mClass = /L[ỚỞỠỢỜ]P\s*:?\s*([0-9A-Za-zÀ-ỹ]+)/i.exec(title);
    const mTerm = /(GIỮA|CUỐI)\s+(?:HỌC\s+)?K[ÌỲÍỴ]\s*(II|I|1|2)\b/i.exec(title);
    let hocKy = '';
    if (mTerm) hocKy = (/giữa/i.test(mTerm[1]) ? 'Giữa kỳ ' : 'Cuối kỳ ') + (/^(II|2)$/i.test(mTerm[2]) ? '2' : '1');
    return { title, lop: mClass ? mClass[1] : '', hocKy, students, absent: CRITERIA.filter((c) => colOf[c.key] == null).map((c) => c.key) };
  }

  /* ===================== 4. CHỌN LỜI NHẬN XÉT TỪ NGÂN HÀNG ===================== */
  function hashSeed(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, rnd) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Lần lượt lấy hết ngân hàng rồi mới xáo lại → mỗi câu dùng ít lặp nhất có thể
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

  // Mức chung của một nhóm. mode: 'majority' (đa số T → T, còn lại Đ) | 'strict' (tất cả T mới là T)
  function groupLevel(lvls, mode) {
    if (lvls.some((l) => !l)) return { lv: '', why: 'thiếu mức đánh giá' };
    if (lvls.some((l) => l === 'C')) return { lv: '', why: 'có mức C (ngân hàng chưa có lời nhận xét mức C, thầy/cô tự nhập)' };
    const t = lvls.filter((l) => l === 'T').length, n = lvls.length;
    return { lv: mode === 'strict' ? (t === n ? 'T' : 'Đ') : (t * 2 > n ? 'T' : 'Đ') };
  }

  // Lớp không có cột Tin học / Công nghệ (lớp 1–2): loại các câu nhận xét có nhắc tới hai môn này
  function excludeRe(students) {
    const parts = [];
    if (students.every((s) => !('tinhoc' in s.lv))) parts.push('tin học|máy tính|phần mềm|lập trình');
    if (students.every((s) => !('congnghe' in s.lv))) parts.push('công nghệ|kĩ thuật|kỹ thuật');
    return parts.length ? new RegExp(parts.join('|'), 'i') : null;
  }

  // bank: { "Tên sheet": { T:[...], D:[...] } }
  function buildComments(students, bank, opts) {
    opts = opts || {};
    const mode = opts.mode || 'majority';
    const rnd = rng(hashSeed(String(opts.seed == null ? 'nlpc' : opts.seed)));
    const pick = {}, warnings = [];
    Object.keys(GROUPS).forEach((g) => {
      const b = bank[GROUPS[g].bank];
      if (!b) throw new Error('Ngân hàng thiếu sheet "' + GROUPS[g].bank + '"');
      let T = b.T, D = b.D;
      const ex = g === 'dt' ? excludeRe(students) : null;
      if (ex) { T = T.filter((t) => !ex.test(t)); D = D.filter((t) => !ex.test(t)); }
      if (!T.length || !D.length) throw new Error('Sheet "' + GROUPS[g].bank + '" thiếu lời nhận xét mức T hoặc Đ');
      pick[g] = { 'T': makePicker(T, rnd), 'Đ': makePicker(D, rnd) };
    });
    students.forEach((s) => {
      Object.keys(GROUPS).forEach((g) => {
        const lvls = CRITERIA.filter((c) => c.group === g && c.key in s.lv).map((c) => s.lv[c.key]);
        const r = groupLevel(lvls, mode);
        if (!r.lv) { s.nx[g] = ''; warnings.push(s.ten + ' – ' + GROUPS[g].label + ': ' + r.why); }
        else s.nx[g] = pick[g][r.lv]();
      });
    });
    return warnings;
  }

  // Đọc ngân hàng từ file .xlsx (cùng cấu trúc file ngân hàng thầy/cô đã làm): cột B = lời nhận xét, cột C = mức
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

  /* ===================== 5. ĐIỀN VÀO FILE MẪU 3 (GIỮ NGUYÊN MẪU) ===================== */
  async function fillTemplate(JSZip, templateBuf, students, hocKy) {
    const zip = await JSZip.loadAsync(templateBuf);
    const sheetPath = 'xl/worksheets/sheet1.xml', sstPath = 'xl/sharedStrings.xml';
    if (!zip.file(sheetPath) || !zip.file(sstPath)) throw new Error('File mẫu 3 không đúng cấu trúc (thiếu sheet1 hoặc sharedStrings).');
    let sheet = await zip.file(sheetPath).async('string');
    const sst = await zip.file(sstPath).async('string');

    // --- shared strings cũ
    const oldSi = sst.match(/<si>[\s\S]*?<\/si>|<si\/>/g) || [];
    const oldText = oldSi.map((x) => unescXml((x.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('')));

    // --- tách sheetData
    const sdMatch = /<sheetData>([\s\S]*)<\/sheetData>/.exec(sheet);
    if (!sdMatch) throw new Error('Không tìm thấy sheetData trong file mẫu.');
    const rowsXml = sdMatch[1].match(/<row r="\d+"[^>]*>[\s\S]*?<\/row>|<row r="\d+"[^>]*\/>/g) || [];
    const rowNo = (x) => +/<row r="(\d+)"/.exec(x)[1];
    const headRows = rowsXml.filter((x) => rowNo(x) <= 2);
    const row3 = rowsXml.find((x) => rowNo(x) === 3);
    if (headRows.length < 2 || !row3) throw new Error('File mẫu 3 phải có 2 dòng tiêu đề và ít nhất 1 dòng học sinh mẫu.');

    // --- đọc tiêu đề hàng 2 để biết cột nào là tiêu chí nào / cột nhận xét nào (khớp theo TÊN)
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

    // --- style: lấy đúng style của ô mẫu (A–D từ hàng 3; E→ từ style mặc định của cột)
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

    // --- dựng sharedStrings mới (chỉ giữ chuỗi tiêu đề của mẫu; không để sót tên học sinh cũ)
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
        if (colKey[L]) val = s.lv[colKey[L]] || '';
        else if (colGroup[L]) val = s.nx[colGroup[L]] || '';
        if (val) cells += cellE(L, r, val);
      }
      body += '<row r="' + r + '"' + rowAttrs + '>' + cells + '</row>';
    });

    // --- ghi lại
    sheet = sheet.replace(/<sheetData>[\s\S]*<\/sheetData>/, () => '<sheetData>' + headXml + body + '</sheetData>')
                 .replace(/<dimension ref="A1:[A-Z]+\d+"\/>/, '<dimension ref="A1:' + lastCol + (2 + students.length) + '"/>');
    const sstHead = /<sst [^>]*>/.exec(sst)[0].replace(/count="\d+"/, 'count="' + refCount + '"').replace(/uniqueCount="\d+"/, 'uniqueCount="' + newSi.length + '"');
    const newSst = sst.slice(0, sst.indexOf('<sst ')) + sstHead + newSi.join('') + '</sst>';
    zip.file(sheetPath, sheet, { createFolders: false });
    zip.file(sstPath, newSst, { createFolders: false });
    return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  }

  /* ===================== 6. GIAO DIỆN TRÌNH DUYỆT ===================== */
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
    const bankUrl = opts.bankUrl || base + 'data/ngan_hang_nhan_xet.json';
    const templateUrl = opts.templateUrl || base + 'templates/mau3_nhan_xet_nlpc.xlsx';
    // Mẫu 3 riêng cho lớp 1–2 (không có cột Công nghệ, Tin học). Chưa có file này thì dùng mẫu chung.
    const templateUrl12 = opts.templateUrl12 || base + 'templates/mau3_nhan_xet_nlpc_lop1-2.xlsx';
    const st = { bank: null, templateBuf: null, tpl: null, note: '', data: null, seed: 1, mode: 'majority', hocKy: '', warnings: [] };

    if (!document.getElementById('xuatnlpc-css')) {
      const css = document.createElement('style'); css.id = 'xuatnlpc-css';
      css.textContent =
        '.xn{margin:16px 0;font-family:inherit}.xn h3{margin:0 0 6px}.xn p.s{margin:0 0 12px;color:#64748b;font-size:13px}' +
        '.xn .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}' +
        '.xn button{padding:8px 14px;border:0;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer;font-size:14px}' +
        '.xn button.alt{background:#e5e7eb;color:#111}.xn button:disabled{opacity:.45;cursor:not-allowed}' +
        '.xn input[type=text],.xn select{padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:14px}' +
        '.xn .msg{padding:8px 12px;border-radius:8px;font-size:13px;margin:8px 0}.xn .ok{background:#dcfce7}.xn .er{background:#fee2e2}.xn .wa{background:#fef9c3}' +
        '.xn .wrap{overflow:auto;max-height:480px;border:1px solid #e2e8f0;border-radius:8px}' +
        '.xn table{border-collapse:collapse;font-size:13px;min-width:900px}.xn th,.xn td{border-bottom:1px solid #e2e8f0;padding:5px;vertical-align:top}' +
        '.xn th{background:#f1f5f9;position:sticky;top:0}.xn td textarea{width:260px;height:76px;font-size:12px}';
      document.head.appendChild(css);
    }

    host.innerHTML =
      '<div class="xn"><h3>Xuất nhận xét Năng lực – Phẩm chất (mẫu 3)</h3>' +
      '<p class="s">Chọn file Sổ điểm tổng kết (mẫu 2) đã có mức T/Đ. App tự chọn lời nhận xét từ ngân hàng và điền vào đúng file mẫu 3.</p>' +
      '<div class="row"><label>Sổ điểm (mẫu 2): <input type="file" id="xn-file" accept=".xls,.xlsx"></label></div>' +
      '<div class="row"><label>Học kì ghi vào cột D: <input type="text" id="xn-hk" size="14"></label>' +
      '<label>Chọn mức nhận xét chung: <select id="xn-mode"><option value="majority">Đa số tiêu chí đạt T → mức T</option><option value="strict">Phải đạt T tất cả mới mức T</option></select></label>' +
      '<button class="alt" id="xn-shuffle" disabled>Đổi lời nhận xét khác</button>' +
      '<button id="xn-dl" disabled>Tải file mẫu 3 (.xlsx)</button></div>' +
      '<div id="xn-msg"></div><div id="xn-prev"></div></div>';
    const $ = (id) => host.querySelector(id);
    const say = (cls, html) => { $('#xn-msg').innerHTML = html ? '<div class="msg ' + cls + '">' + html + '</div>' : ''; };

    function renderPreview() {
      const d = st.data; if (!d) return;
      let h = '<div class="wrap"><table><thead><tr><th>STT</th><th>Họ và tên</th><th>Nhận xét về năng lực</th><th>Nhận xét về năng lực đặc thù</th><th>Nhận xét về phẩm chất</th></tr></thead><tbody>';
      d.students.forEach((s, i) => {
        h += '<tr><td>' + (i + 1) + '</td><td>' + esc(s.ten) + '</td>' +
          ['nl', 'dt', 'pc'].map((g) => '<td><textarea data-i="' + i + '" data-g="' + g + '">' + esc(s.nx[g]) + '</textarea></td>').join('') + '</tr>';
      });
      $('#xn-prev').innerHTML = h + '</tbody></table></div>';
    }
    // Lớp 1–2: thử tải mẫu riêng; nếu chưa có (404 hoặc trang trả về không phải file zip) thì dùng mẫu chung
    async function pickTemplate(lop12) {
      st.note = '';
      if (!lop12) return st.templateBuf;
      try {
        const r = await fetch(templateUrl12);
        if (r.ok) {
          const b = await r.arrayBuffer(), u = new Uint8Array(b);
          if (u[0] === 0x50 && u[1] === 0x4B) return b;
        }
      } catch (e) { /* bỏ qua, dùng mẫu chung */ }
      st.note = '<br>Sổ điểm không có cột Công nghệ, Tin học (lớp 1–2): hai cột này để trống và các câu nhận xét nhắc tới hai môn đó đã được loại ra. ' +
        'Nếu mẫu 3 lớp 1–2 của phần mềm không có hai cột này, hãy thêm file templates/mau3_nhan_xet_nlpc_lop1-2.xlsx, app sẽ tự dùng.';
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
        say('', 'Đang xử lý...');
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
        $('#xn-dl').disabled = false; $('#xn-shuffle').disabled = false;
      } catch (err) { st.data = null; $('#xn-prev').innerHTML = ''; say('er', esc(err.message)); }
    });
    $('#xn-hk').addEventListener('input', (e) => { st.hocKy = e.target.value; });
    $('#xn-mode').addEventListener('change', (e) => { st.mode = e.target.value; if (st.data) regenerate(); });
    $('#xn-shuffle').addEventListener('click', () => { st.seed++; if (st.data) regenerate(); });
    host.addEventListener('input', (e) => {
      const t = e.target; if (t.tagName === 'TEXTAREA' && t.dataset.g) st.data.students[+t.dataset.i].nx[t.dataset.g] = t.value;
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
