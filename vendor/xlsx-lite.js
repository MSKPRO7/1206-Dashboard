/* 1206 page: small Excel (.xlsx) writer and list printer, v7.13.0 (v7.19.0: title and as-of rows,
   wrapped text, borders, status colours, Open links, landscape fit-to-width print).
   No library and nothing from the internet: builds a store-only zip with the
   few XML parts Excel needs (bold frozen header row, filter, column widths,
   real dates). Kept out of index.html so the Tailwind build doesn't scan it.
   window.P1206X.xlsx(fileName, sheets) and window.P1206X.print(title, sheets),
   where sheets = [{ name, cols: [{ label, get(row), w }], rows: [...] }]. */
(function () {
  'use strict';
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }

  function zip(files, type) {
    var enc = new TextEncoder(), parts = [], cent = [], off = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data), sz = data.length;
      var loc = new Uint8Array([].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz), u16(nm.length), u16(0)));
      parts.push(loc, nm, data);
      cent.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz),
        u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nm);
      off += loc.length + nm.length + sz;
    });
    var cd = 0; cent.forEach(function (c) { cd += c.length; });
    var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cd), u32(off), u16(0)));
    return new Blob(parts.concat(cent, [end]), { type: type });
  }

  function xml(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function col(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function sheetName(s, used) {
    var b = String(s || 'Sheet').replace(/[\[\]:*?\/\\']/g, ' ').trim().slice(0, 31) || 'Sheet', n = b, i = 2;
    while (used[n.toLowerCase()]) { n = b.slice(0, 28) + ' ' + i++; }
    used[n.toLowerCase()] = 1; return n;
  }
  function cellOf(v) {
    if (v == null) v = '';
    if (typeof v === 'number' && isFinite(v)) return { n: v };
    var s = String(v);
    var d = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (d) { var t = Date.UTC(+d[1], +d[2] - 1, +d[3]); if (!isNaN(t)) return { n: (t - Date.UTC(1899, 11, 30)) / 86400000, date: true }; }
    if (/^-?(0|[1-9]\d{0,11})(\.\d+)?$/.test(s)) return { n: parseFloat(s) };
    return { s: s.slice(0, 32000) };
  }
  /* v7.19: status words get a colour (green done, amber waiting, red late or rejected). */
  var GOOD = /approv|closed|done|complete|code\s*a\b|^a$|recei?ved|recieved|^paid|settled|issued|delivered|awarded|finali[sz]ed|verified|on time|^ok$|replied/i;
  var BAD = /reject|overdue|late|code\s*c\b|^c$|not paid|unpaid|blocking|expired|fail|high|critical|no reply|conflict/i;
  var WARN = /revise|resubmit|pending|with us|with consultant|open|review|comment|code\s*b\b|^b$|to raise|expedite|check|waiting|due|medium|near|at risk|submitted|carried/i;
  var STATUS_COL = /status|court|clock|stage|action|severity|state|check|priority|final/i;
  function tone(v) { var t = String(v || ''); if (!t) return 0; if (BAD.test(t) && !/not overdue|no conflict/i.test(t)) return 9; if (GOOD.test(t)) return 8; if (WARN.test(t)) return 10; return 0; }
  var TOP = 3; // title row, "as of" row, then the header row
  function sheetXml(sh, meta) {
    var cols = sh.cols, rows = sh.rows || [], out = [], widths = cols.map(function (c) { return Math.max(8, Math.min(30, String(c.label).length + 3)); });
    var title = (meta && meta.title ? meta.title + ' · ' : '') + (sh.heading || sh.name || '');
    var sub = (meta && meta.subtitle ? meta.subtitle : '') + (meta && meta.subtitle ? ' · ' : '') + rows.length + ' rows';
    out.push('<row r="1" ht="22" customHeight="1"><c r="A1" t="inlineStr" s="4"><is><t xml:space="preserve">' + xml(title) + '</t></is></c></row>');
    out.push('<row r="2"><c r="A2" t="inlineStr" s="5"><is><t xml:space="preserve">' + xml(sub) + '</t></is></c></row>');
    out.push('<row r="' + TOP + '" ht="30" customHeight="1">' + cols.map(function (c, j) { return '<c r="' + col(j) + TOP + '" t="inlineStr" s="1"><is><t xml:space="preserve">' + xml(c.label) + '</t></is></c>'; }).join('') + '</row>');
    rows.forEach(function (r, i) {
      var rn = i + TOP + 1;
      out.push('<row r="' + rn + '">' + cols.map(function (c, j) {
        var v = c.get ? c.get(r) : r[c.key], x = cellOf(v), ref = col(j) + rn;
        if (x.n != null) { widths[j] = Math.max(widths[j], x.date ? 12 : Math.min(16, String(v).length + 2)); return '<c r="' + ref + '" s="' + (x.date ? 2 : 6) + '"><v>' + x.n + '</v></c>'; }
        if (!x.s) return '<c r="' + ref + '" s="3"/>';
        if (/^https:\/\/\S+$/.test(x.s) && x.s.length < 240) {
          widths[j] = Math.max(widths[j], 10);
          return '<c r="' + ref + '" t="str" s="7"><f>HYPERLINK("' + xml(x.s.replace(/"/g, '%22')) + '","Open")</f><v>Open</v></c>';
        }
        widths[j] = Math.max(widths[j], Math.min(60, x.s.length + 2));
        var st = (c.status || STATUS_COL.test(c.label)) ? tone(x.s) : 0;
        return '<c r="' + ref + '" t="inlineStr" s="' + (st || 3) + '"><is><t xml:space="preserve">' + xml(x.s) + '</t></is></c>';
      }).join('') + '</row>');
    });
    var lastCol = col(Math.max(0, cols.length - 1)), last = lastCol + (rows.length + TOP);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
      + '<sheetViews><sheetView workbookViewId="0" zoomScale="100"><pane ySplit="' + TOP + '" topLeftCell="A' + (TOP + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
      + '<sheetFormatPr defaultRowHeight="15"/>'
      + '<cols>' + cols.map(function (c, j) { var w = Math.min(60, c.w || widths[j]); return '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>'
      + '<sheetData>' + out.join('') + '</sheetData>'
      + '<autoFilter ref="A' + TOP + ':' + last + '"/>'
      + '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'
      + '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'
      + '<headerFooter><oddFooter>&amp;L' + xml(title) + '&amp;RPage &amp;P of &amp;N</oddFooter></headerFooter>'
      + '</worksheet>';
  }
  var B = '<border><left style="thin"><color rgb="FFD0D5DD"/></left><right style="thin"><color rgb="FFD0D5DD"/></right><top style="thin"><color rgb="FFD0D5DD"/></top><bottom style="thin"><color rgb="FFD0D5DD"/></bottom><diagonal/></border>';
  var fill = function (rgb) { return '<fill><patternFill patternType="solid"><fgColor rgb="' + rgb + '"/><bgColor indexed="64"/></patternFill></fill>'; };
  var AL = '<alignment vertical="top" wrapText="1"/>';
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<numFmts count="1"><numFmt numFmtId="164" formatCode="dd-mmm-yyyy"/></numFmts>'
    + '<fonts count="6"><font><sz val="10"/><name val="Arial"/></font>'
    + '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>'
    + '<font><b/><sz val="14"/><color rgb="FF1F3864"/><name val="Arial"/></font>'
    + '<font><i/><sz val="9"/><color rgb="FF666666"/><name val="Arial"/></font>'
    + '<font><u/><sz val="10"/><color rgb="FF1155CC"/><name val="Arial"/></font>'
    + '<font><b/><sz val="10"/><name val="Arial"/></font></fonts>'
    + '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    + fill('FF1F3864') + fill('FFD9F2E3') + fill('FFFBDADA') + fill('FFFFF1CC') + fill('FFF5F7FA') + '</fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + B + '</borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="11">'
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'                                                                         // 0 plain
    + '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' // 1 header
    + '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top"/></xf>' // 2 date
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">' + AL + '</xf>'                     // 3 text, wrapped
    + '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                                                         // 4 title
    + '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                                                         // 5 as-of line
    + '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="top"/></xf>' // 6 number
    + '<xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>' // 7 link
    + '<xf numFmtId="0" fontId="5" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + AL + '</xf>' // 8 green
    + '<xf numFmtId="0" fontId="5" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + AL + '</xf>' // 9 red
    + '<xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + AL + '</xf>' // 10 amber
    + '</cellXfs>'
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';

  function build(sheets, meta) {
    var used = {}, names = sheets.map(function (s) { return sheetName(s.name, used); });
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        + names.map(function (n, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('')
        + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        + '<sheets>' + names.map(function (n, i) { return '<sheet name="' + xml(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>'
        + '<definedNames>' + sheets.map(function (s, i) { return '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + xml(names[i]) + '\'!$A$' + TOP + ':$' + col(Math.max(0, s.cols.length - 1)) + '$' + ((s.rows || []).length + TOP) + '</definedName>'; }).join('') + '</definedNames>'
        + '</workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        + names.map(function (n, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('')
        + '<Relationship Id="rId' + (names.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: STYLES }
    ];
    sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s, meta) }); });
    return zip(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  function save(blob, name) {
    var file = null;
    try { file = new File([blob], name, { type: blob.type }); } catch (e) { file = null; }
    var standalone = window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    if (file && standalone && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: name }).catch(function (e) { if (!e || e.name !== 'AbortError') plain(); });
    }
    plain();
    return Promise.resolve();
    function plain() {
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    }
  }

  function xlsx(fileName, sheets, meta) {
    sheets = (sheets || []).filter(function (s) { return s && s.cols && s.cols.length; });
    if (!sheets.length) return Promise.resolve(false);
    return save(build(sheets, meta), /\.xlsx$/i.test(fileName) ? fileName : fileName + '.xlsx').then(function () { return true; });
  }

  var css = '#p1206Print{display:none}'
    + '@media print{body.p1206-printing>*:not(#p1206Print){display:none!important}'
    + 'body.p1206-printing{background:#fff!important;padding:0!important}'
    + 'body.p1206-printing #p1206Print{display:block!important;color:#000;background:#fff;font:9.5px/1.3 Arial,Helvetica,sans-serif}'
    + '#p1206Print h1{font-size:14px;margin:0 0 2px}#p1206Print .sub{font-size:9px;color:#444;margin:0 0 8px}'
    + '#p1206Print h2{font-size:11.5px;margin:12px 0 4px}'
    + '#p1206Print table{width:100%;border-spacing:0;border-left:1px solid #999;border-top:1px solid #999}'
    + '#p1206Print th,#p1206Print td{border-right:1px solid #999;border-bottom:1px solid #999;padding:2px 4px;text-align:left;vertical-align:top}'
    + '#p1206Print th{background:#e5e7eb}#p1206Print tr{page-break-inside:avoid}'
    + '@page{size:A4 landscape;margin:10mm}}';
  function ensureCss() {
    if (document.getElementById('p1206PrintCss')) return;
    var st = document.createElement('style'); st.id = 'p1206PrintCss'; st.textContent = css; document.head.appendChild(st);
  }
  function print(title, sheets, subtitle) {
    ensureCss();
    var old = document.getElementById('p1206Print'); if (old) old.remove();
    var box = document.createElement('div'); box.id = 'p1206Print';
    var h = '<h1>' + xml(title) + '</h1><div class="sub">' + xml(subtitle || '') + '</div>';
    (sheets || []).forEach(function (s) {
      if ((sheets || []).length > 1 || s.heading) h += '<h2>' + xml(s.heading || s.name) + ' (' + (s.rows || []).length + ')</h2>';
      h += '<table><thead><tr>' + s.cols.map(function (c) { return '<th>' + xml(c.label) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + (s.rows || []).map(function (r) { return '<tr>' + s.cols.map(function (c) { var v = c.get ? c.get(r) : r[c.key]; return '<td>' + xml(v == null ? '' : v) + '</td>'; }).join('') + '</tr>'; }).join('')
        + '</tbody></table>';
    });
    box.innerHTML = h;
    document.body.appendChild(box);
    document.body.classList.add('p1206-printing');
    var done = function () { document.body.classList.remove('p1206-printing'); box.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(done, 60000); }, 50);
  }

  window.P1206X = { xlsx: xlsx, print: print, build: build };
})();
