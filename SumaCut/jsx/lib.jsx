var MM = 2.834645669;
function say(m) { $.global.SUMA_MSG = m; alert(m); }
function findLayer(list, name) {
  for (var i = 0; i < list.length; i++) if (list[i].name.toLowerCase() === name.toLowerCase()) return list[i];
  return null;
}
// thu c\u00e1c \u0111\u1ed1i t\u01b0\u1ee3ng theo th\u1ee9 t\u1ef1 x\u1ebfp ch\u1ed3ng t\u1eeb d\u01b0\u1edbi l\u00ean tr\u00ean (th\u1ee9 t\u1ef1 t\u1ea1o ra)
function zSorted(coll) {
  var a = [], i;
  for (i = 0; i < coll.length; i++) if (!coll[i].hidden) a.push(coll[i]);
  try { a.sort(function (p, q) { return p.zOrderPosition - q.zOrderPosition; }); } catch (e) {}
  return a;
}
function gather(layer, out) {
  var i, j;
  for (i = 0; i < layer.pageItems.length; i++) if (!layer.pageItems[i].hidden) out.push(layer.pageItems[i]);
  for (j = 0; j < layer.layers.length; j++) gather(layer.layers[j], out);
}
function rgb(r, g, b) { var c = new RGBColor(); c.red = r; c.green = g; c.blue = b; return c; }
var PLT_UNIT = 40; // 1 mm = 40 \u0111\u01a1n v\u1ecb HPGL
var MARK_C = 9;    // t\u00e2m \u1ed1c c\u00e1ch m\u00e9p artboard 9 mm (6.5 + 2.5)
function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
function same(a, b) { return Math.abs(a[0] - b[0]) < 0.001 && Math.abs(a[1] - b[1]) < 0.001; }
function addPaths(it, list) {
  if (it.typename === "PathItem") { if (!it.guides && !it.clipping) list.push(it); }
  else if (it.typename === "CompoundPathItem") { for (var i = 0; i < it.pathItems.length; i++) list.push(it.pathItems[i]); }
  else if (it.typename === "GroupItem") { for (var j = 0; j < it.pageItems.length; j++) addPaths(it.pageItems[j], list); }
}
// \u0111\u1ed5i \u0111\u01b0\u1eddng cong th\u00e0nh c\u00e1c \u0111o\u1ea1n th\u1eb3ng (m\u1ed7i \u0111o\u1ea1n t\u1ed1i \u0111a kho\u1ea3ng 0,5 mm)
function flatten(p) {
  var pts = p.pathPoints, n = pts.length, out = [], i, j;
  if (!n) return out;
  out.push(pts[0].anchor);
  for (i = 0; i < (p.closed ? n : n - 1); i++) {
    var a = pts[i], b = pts[(i + 1) % n], c1 = a.rightDirection, c2 = b.leftDirection;
    if (!(same(c1, a.anchor) && same(c2, b.anchor))) {
      var len = dist(a.anchor, c1) + dist(c1, c2) + dist(c2, b.anchor);
      var steps = 40; // like Saga plugin: 40 steps per segment, skip the point next to the end anchor
      for (j = 1; j < steps - 1; j++) {
        var t = j / steps, u = 1 - t;
        out.push([u * u * u * a.anchor[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b.anchor[0],
                  u * u * u * a.anchor[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b.anchor[1]]);
      }
    }
    out.push(b.anchor);
  }
  if (!p.closed) out.push(pts[n - 1].anchor); // plugin Saga l\u1eb7p l\u1ea1i \u0111i\u1ec3m cu\u1ed1i c\u1ee7a \u0111\u01b0\u1eddng h\u1edf
  return out;
}
// g\u1ed1c \u1edf t\u00e2m \u1ed1c g\u00f3c tr\u00e1i tr\u00ean; x ch\u1ea1y xu\u1ed1ng d\u01b0\u1edbi, y ch\u1ea1y sang ph\u1ea3i
function buildPlt(items, ab) {
  var W = (ab[2] - ab[0]) / MM, H = (ab[1] - ab[3]) / MM, list = [], ents = [], i, k;
  for (i = 0; i < items.length; i++) addPaths(items[i], list);
  var txt = "MD0,0," + Math.round((H - 2 * MARK_C) * PLT_UNIT) + "," + Math.round((W - 2 * MARK_C) * PLT_UNIT) + ",4;IN;PA;SP1;SP2;";
  for (i = 0; i < list.length; i++) {
    var pts = flatten(list[i]), s = [], kx = 1e9, ky = 1e9;
    if (pts.length < 2) continue;
    for (k = 0; k < pts.length; k++) {
      var x = Math.round(((ab[1] - pts[k][1]) / MM - MARK_C) * PLT_UNIT);
      var y = Math.round(((pts[k][0] - ab[0]) / MM - MARK_C) * PLT_UNIT);
      if (x < kx) kx = x;
      if (y < ky) ky = y;
      s.push(k === 0 ? [x, y] : x + "," + y);
    }
    ents.push({ kx: kx, ky: ky, text: "PU" + s[0][0] + "," + s[0][1] + ";PD" + s.slice(1).join(",") + ";" });
  }
  // c\u1eaft t\u1eeb tr\u00ean xu\u1ed1ng d\u01b0\u1edbi (nh\u00ecn v\u00e0o trang in), c\u00f9ng h\u00e0ng th\u00ec tr\u00e1i sang ph\u1ea3i
  ents.sort(function (p, q) { return (p.kx - q.kx) || (p.ky - q.ky); });
  for (i = 0; i < ents.length; i++) txt += ents[i].text;
  return { text: txt + "PU;!PG;", count: ents.length };
}
function near(a, b, tol) { for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > tol) return false; return true; }
function hexRgb(h) { return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function toHex(a) { var h = ""; for (var i = 0; i < 3; i++) h += (256 + Math.round(a[i])).toString(16).substr(1); return h; }
var STD = [["231f20", [0, 0, 0, 100]], ["ed1c24", [0, 100, 100, 0]], ["00a651", [100, 0, 100, 0]], ["be1e2d", [15, 100, 90, 10]]];
var COLOR_CACHE = {};
function hexOf(c) {
  if (c.typename === "SpotColor") c = c.spot.color;
  var t = c.typename;
  if (t === "RGBColor") return toHex([c.red, c.green, c.blue]);
  if (t === "GrayColor") { var g = 255 * (1 - c.gray / 100); return c.gray >= 99 ? "231f20" : toHex([g, g, g]); }
  if (t !== "CMYKColor") return "";
  var v = [c.cyan, c.magenta, c.yellow, c.black], key = v.join();
  if (COLOR_CACHE[key] === undefined) {
    for (var i = 0; i < STD.length; i++) if (near(v, STD[i][1], 3)) return (COLOR_CACHE[key] = STD[i][0]);
    COLOR_CACHE[key] = toHex(app.convertSampleColor(ImageColorSpace.CMYK, v, ImageColorSpace.RGB, ColorConvertPurpose.defaultpurpose));
  }
  return COLOR_CACHE[key];
}
function inside(item, r) {
  var g = item.geometricBounds, x = (g[0] + g[2]) / 2, y = (g[1] + g[3]) / 2;
  return x >= r[0] && x <= r[2] && y <= r[1] && y >= r[3];
}
// gom c\u00e1c line (c\u00f3 n\u00e9t, kh\u00f4ng t\u00f4 n\u1ec1n); m\u1edf kh\u00f3a t\u1ea1m th\u1eddi, ph\u1ea3i g\u1ecdi relock sau \u0111\u00f3
function collectLines(parent, rect, out, locks) {
  var items = parent.pageItems, i;
  for (i = 0; i < items.length; i++) {
    var it = items[i];
    if (it.hidden) continue;
    if (it.locked) { it.locked = false; locks.push(it); }
    if (it.typename === "GroupItem") { if (!it.clipped) collectLines(it, rect, out, locks); continue; }
    var p = it.typename === "PathItem" ? it : (it.typename === "CompoundPathItem" && it.pathItems.length ? it.pathItems[0] : null);
    if (!p || p.guides || p.clipping || !p.stroked || p.filled) continue;
    if (rect && !inside(it, rect)) continue;
    out.push({ item: it, hex: hexOf(p.strokeColor) });
  }
}
function collectLayer(layer, rect, out, locks) {
  if (!layer.visible) return;
  if (layer.locked) { layer.locked = false; locks.push(layer); }
  collectLines(layer, rect, out, locks);
  for (var i = 0; i < layer.layers.length; i++) collectLayer(layer.layers[i], rect, out, locks);
}
function relock(locks) { for (var i = locks.length - 1; i >= 0; i--) locks[i].locked = true; }
function scanRows(lines) {
  var counts = {}, order = [], i, out = [];
  for (i = 0; i < lines.length; i++) {
    var h = lines[i].hex;
    if (!h) continue;
    if (!counts[h]) { counts[h] = 0; order.push(h); }
    counts[h]++;
  }
  for (i = 0; i < order.length; i++) out.push(order[i] + "," + counts[order[i]]);
  return out.join(";");
}
// t\u1ea1o trang m\u1edbi c\u00f9ng kh\u1ed5 artboard: Layer 1 (xanh, kh\u00f3a) c\u00f3 4 \u1ed1c, Layer 2 (\u0111\u1ecf) c\u00f3 line + tam gi\u00e1c
// 4 \u1ed1c \u0111\u01b0\u1eddng k\u00ednh 5 mm (m\u00e9p \u1ed1c c\u00e1ch m\u00e9p artboard 6.5 mm) v\u00e0o l1, tam gi\u00e1c \u0111\u1ecbnh h\u01b0\u1edbng v\u00e0o l2
function addMarks(r, l1, l2, n) {
  var i;
  var d = 5 * MM, off = 6.5 * MM;
  var pts = [[r[0] + off, r[1] - off], [r[2] - off - d, r[1] - off], [r[0] + off, r[3] + off + d], [r[2] - off - d, r[3] + off + d]];
  var grp = l1.groupItems.add();
  grp.name = "MarkLine" + (n || 1);
  for (i = 0; i < 4; i++) {
    var e = grp.pathItems.ellipse(pts[i][1], pts[i][0], d, d);
    e.name = "MKLINE"; e.stroked = false; e.filled = true; e.fillColor = rgb(35, 31, 32);
  }
  var cx = pts[0][0] + d / 2, by = pts[0][1] + 2 * MM;
  var tri = l2.pathItems.add();
  tri.setEntirePath([[cx - 2.5 * MM, by], [cx + 2.5 * MM, by], [cx, by + 1.5 * MM]]);
  tri.closed = true; tri.name = "ORIENTATION_TRIANGLE";
  tri.stroked = false; tri.filled = true; tri.fillColor = rgb(237, 32, 36);
}
function buildCutDoc(src, ab, items) {
  var w = ab[2] - ab[0], h = ab[1] - ab[3], i, j;
  var tmp = src.layers.add(), g = tmp.groupItems.add();
  for (i = 0; i < items.length; i++) items[i].duplicate(g, ElementPlacement.PLACEATEND);
  var gpos = g.position;
  var doc = app.documents.add(src.documentColorSpace, w, h);
  var l2 = doc.layers[0], l1 = doc.layers.add();
  l2.name = "Layer 2"; l1.name = "Layer 1";
  l1.color = rgb(79, 128, 255); l2.color = rgb(255, 79, 79);
  var r = doc.artboards[0].artboardRect;
  var moved = g.duplicate(l2, ElementPlacement.PLACEATBEGINNING);
  moved.position = [gpos[0] + (r[0] - ab[0]), gpos[1] + (r[1] - ab[1])];
  for (j = moved.pageItems.length - 1; j >= 0; j--) moved.pageItems[j].move(l2, ElementPlacement.PLACEATBEGINNING);
  moved.remove();
  addMarks(r, l1, l2);
  l1.locked = true;
  return { doc: doc, tmp: tmp };
}
function front() { try { BridgeTalk.bringToFront("illustrator"); } catch (e) {} }
function saveAi(doc, defFile, title) {
  app.activeDocument = doc;
  front();
  var af = defFile.saveDlg(title, "Adobe Illustrator:*.ai");
  if (!af) return null;
  if (!/\.ai$/i.test(af.name)) af = new File(af.fsName + ".ai");
  var o = new IllustratorSaveOptions();
  o.pdfCompatible = true;
  doc.saveAs(af, o);
  return af;
}
