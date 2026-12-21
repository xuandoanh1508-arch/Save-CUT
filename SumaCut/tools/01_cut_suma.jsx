// BUTTON: L\u01b0u file CUT SUMA
function say(m) { $.global.SUMA_MSG = m; alert(m); }
var TEMPLATE_DIR = "C:/Program Files/Adobe/Adobe Illustrator 2026/Cool Extras/en_US/Templates";
var MARK_MAX = 15 * 2.834645669; // \u1ed1c t\u1ed1i \u0111a 15 mm
var RULES = [
  { layer: "Regmark",  hex: "231F20", cmyk: [0, 0, 0, 100] },
  { layer: "Thru-cut", hex: "ED1C24", cmyk: [0, 100, 100, 0] },
  { layer: "Crease",   hex: "00A651", cmyk: [100, 0, 100, 0] },
  { layer: "Score",    hex: "BE1E2D", cmyk: [15, 100, 90, 10] }
];

function near(a, b, tol) {
  for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > tol) return false;
  return true;
}
function hexRgb(h) {
  return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
}
// Tr\u1ea3 v\u1ec1 ch\u1ec9 s\u1ed1 trong RULES, ho\u1eb7c -1 n\u1ebfu sai m\u00e0u
var CFG = $.global.SUMA_CFG || { action: "", hex: ["231f20", "ed1c24", "00a651", "be1e2d"], map: {} };
var STD = [["231f20", [0, 0, 0, 100]], ["ed1c24", [0, 100, 100, 0]], ["00a651", [100, 0, 100, 0]], ["be1e2d", [15, 100, 90, 10]]];
var COLOR_CACHE = {};
function toHex(a) {
  var h = "";
  for (var i = 0; i < 3; i++) h += (256 + Math.round(a[i])).toString(16).substr(1);
  return h;
}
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
// -2: b\u1ecf qua, -1: ch\u01b0a g\u00e1n, 0..3: layer
function matchHex(h) {
  if (!h) return -1;
  if (CFG.map[h] !== undefined) return CFG.map[h];
  for (var i = 0; i < 4; i++) if (near(hexRgb(h), hexRgb(CFG.hex[i]), 4)) return i;
  return -1;
}
function matchColor(c) { return matchHex(hexOf(c)); }
function addScan(ctx, color, k) {
  var h = hexOf(color);
  if (!h) return;
  if (!ctx.scan[h]) ctx.scan[h] = [0, 0];
  ctx.scan[h][k]++;
}
function isMark(p) {
  var w = p.width, h = p.height, pts = p.pathPoints;
  if (Math.max(w, h) > MARK_MAX) return false;
  if (pts.length === 3) return true;
  return pts.length === 4 && Math.abs(w - h) < 0.3 && !near(pts[0].anchor, pts[0].leftDirection, 0.01);
}
function inside(item, r) {
  var g = item.geometricBounds, x = (g[0] + g[2]) / 2, y = (g[1] + g[3]) / 2;
  return x >= r[0] && x <= r[2] && y <= r[1] && y >= r[3];
}
function findLayer(list, name) {
  for (var i = 0; i < list.length; i++)
    if (list[i].name.toLowerCase() === name.toLowerCase()) return list[i];
  return null;
}

function walkItems(items, ctx, inReg) {
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (it.hidden) continue;
    var wasLocked = it.locked;
    if (wasLocked) { it.locked = false; ctx.locked.push(it); }
    if (it.typename === "GroupItem") { walkItems(it.pageItems, ctx, inReg); continue; }
    var p = null;
    if (it.typename === "PathItem") p = it;
    else if (it.typename === "CompoundPathItem" && it.pathItems.length) p = it.pathItems[0];
    if (!p || p.guides || p.clipping || !inside(it, ctx.rect)) continue;

    if (ctx.scan) {
      if (p.stroked) addScan(ctx, p.strokeColor, 0);
      if (p.filled && isMark(p)) addScan(ctx, p.fillColor, 1);
      continue;
    }
    var fr = p.filled ? matchColor(p.fillColor) : -1;
    var sh = p.stroked ? hexOf(p.strokeColor) : "";
    var sr = p.stroked ? matchHex(sh) : -1;
    var se = p.stroked ? CFG.map[sh] : undefined;
    var fe = p.filled && isMark(p) ? CFG.map[hexOf(p.fillColor)] : undefined;
    if (se >= 0) { ctx.found[se].push(it); continue; }
    if (fe >= 0) { ctx.found[fe].push(it); continue; }
    if (sr === -2) ctx.skipped = (ctx.skipped || 0) + 1;
    if (inReg) {
      if (fr === 0 || (sr === 0 && !p.filled)) ctx.found[0].push(it);
      else if (fr !== -2 && sr !== -2) ctx.bad.push(it);
    } else if (sr > 0 || (sr === 0 && CFG.map[sh] === 0)) {
      ctx.found[sr].push(it);
    } else if (!ctx.hasReg && fr === 0 && isMark(p)) {
      ctx.found[0].push(it);
    } else if (p.stroked && !p.filled && sr !== -2) {
      ctx.bad.push(it);
    }
  }
}
function walkLayer(layer, ctx, inReg) {
  if (!layer.visible) return;
  if (layer.locked) { layer.locked = false; ctx.locked.push(layer); }
  inReg = inReg || layer.name.toLowerCase() === "regmark";
  walkItems(layer.pageItems, ctx, inReg);
  for (var i = 0; i < layer.layers.length; i++) walkLayer(layer.layers[i], ctx, inReg);
}

function findTemplate() {
  var files = new Folder(TEMPLATE_DIR).getFiles(function (f) {
    return f instanceof File && /^methods?\.(ait|ai)$/i.test(decodeURI(f.name));
  });
  if (files.length) return files[0];
  return new File(TEMPLATE_DIR + "/methods.ait").openDlg("Kh\u00f4ng th\u1ea5y file methods, h\u00e3y ch\u1ecdn file");
}

function esc_time(s) { return " Th\u1eddi gian: " + s + " gi\u00e2y."; }
function sumaExport() {
  var tmp = null;
  try {
    if (!app.documents.length) { say("Ch\u01b0a m\u1edf file in."); return; }
    app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
    var src = app.activeDocument;
    var rect = src.artboards[src.artboards.getActiveArtboardIndex()].artboardRect;
    var ctx = { rect: rect, found: [[], [], [], []], bad: [], locked: [], hasReg: false };
    var reg = findLayer(src.layers, "Regmark"), i, j;
    ctx.hasReg = !!(reg && reg.visible && reg.pageItems.length);

    try {
      for (i = 0; i < src.layers.length; i++) walkLayer(src.layers[i], ctx, false);

      // \u0111\u01b0\u1eddng kh\u00f4ng g\u00e1n layer: b\u1ecf qua; ri\u00eang \u1ed1c sai m\u00e0u th\u00ec nh\u1eafc nh\u01b0ng v\u1eabn xu\u1ea5t
      var lostMarks = 0;
      for (i = 0; i < ctx.bad.length; i++) {
        var b = ctx.bad[i].typename === "CompoundPathItem" ? ctx.bad[i].pathItems[0] : ctx.bad[i];
        if (ctx.hasReg && b.layer.name.toLowerCase() === "regmark" && isMark(b)) lostMarks++;
      }
      ctx.skipped = (ctx.skipped || 0) + ctx.bad.length;
      if (lostMarks) alert("L\u01b0u \u00fd: " + lostMarks + " \u1ed1c trong layer Regmark sai m\u00e0u n\u00ean ch\u01b0a \u0111\u01b0\u1ee3c ch\u00e9p.");
      if (!ctx.found[0].length) { say("Kh\u00f4ng t\u00ecm th\u1ea5y \u1ed1c (#231F20)."); return; }
      if (!(ctx.found[1].length + ctx.found[2].length + ctx.found[3].length)) {
        say("Kh\u00f4ng t\u00ecm th\u1ea5y \u0111\u01b0\u1eddng c\u1eaft n\u00e0o \u0111\u00fang m\u00e3 m\u00e0u."); return;
      }

      var tplFile = findTemplate();
      if (!tplFile) return;
      var t0 = new Date().getTime();
      src.selection = null;
      tmp = src.layers.add();
      var groups = [];
      for (i = 0; i < RULES.length; i++) {
        if (!ctx.found[i].length) continue;
        var g = tmp.groupItems.add();
        for (j = 0; j < ctx.found[i].length; j++) {
          var dup = ctx.found[i][j].duplicate(g, ElementPlacement.PLACEATEND);
          if (i > 0) {
            var paths = dup.typename === "CompoundPathItem" ? dup.pathItems : [dup];
            for (var k = 0; k < paths.length; k++) {
              var q = paths[k];
              if (q.filled && (!q.stroked || CFG.map[hexOf(q.strokeColor)] === -2)) {
                var fc = q.fillColor;
                q.stroked = true; q.strokeColor = fc; q.strokeWidth = 0.25;
              }
              q.filled = false;
            }
          }
        }
        groups[i] = g;
      }
      if (/\.ai$/i.test(tplFile.name)) {
        var copy = new File(Folder.temp + "/methods_" + new Date().getTime() + ".ai");
        if (!tplFile.copy(copy)) { say("Kh\u00f4ng t\u1ea1o \u0111\u01b0\u1ee3c b\u1ea3n sao file methods."); return; }
        tplFile = copy;
      }
      var doc = app.open(tplFile);
      var targets = [], states = [], missing = [];
      for (i = 0; i < RULES.length; i++) {
        if (!ctx.found[i].length) continue;
        targets[i] = findLayer(doc.layers, RULES[i].layer);
        if (!targets[i]) missing.push(RULES[i].layer);
      }
      if (missing.length) {
        doc.close(SaveOptions.DONOTSAVECHANGES);
        say("File methods thi\u1ebfu layer: " + missing.join(", ") + ". Ch\u01b0a xu\u1ea5t file.");
        return;
      }
      var r = doc.artboards[0].artboardRect;
      doc.artboards[0].artboardRect = [r[0], r[1], r[0] + rect[2] - rect[0], r[1] - (rect[1] - rect[3])];
      var dx = r[0] - rect[0], dy = r[1] - rect[1];

      for (i = 0; i < RULES.length; i++) {
        if (!groups[i]) continue;
        var layer = targets[i];
        states.push([layer, layer.locked, layer.visible]);
        layer.locked = false; layer.visible = true;
        var pos = groups[i].position;
        var moved = groups[i].duplicate(layer, ElementPlacement.PLACEATBEGINNING);
        moved.position = [pos[0] + dx, pos[1] + dy];
        for (j = moved.pageItems.length - 1; j >= 0; j--)
          moved.pageItems[j].move(layer, ElementPlacement.PLACEATBEGINNING);
        if (moved.parent && !moved.pageItems.length) moved.remove();
      }
      for (i = 0; i < states.length; i++) {
        states[i][0].visible = states[i][2];
        states[i][0].locked = states[i][1];
      }
      app.activeDocument = src;
      tmp.remove(); tmp = null;
      app.activeDocument = doc;
      app.redraw();
      var secs = Math.round((new Date().getTime() - t0) / 100) / 10;
      $.global.SUMA_MSG = "\u0110\u00e3 ch\u00e9p " + ctx.found[0].length + " \u1ed1c, " +
        (ctx.found[1].length + ctx.found[2].length + ctx.found[3].length) + " \u0111\u01b0\u1eddng c\u1eaft sang file methods.";
      $.global.SUMA_MSG += esc_time(secs);
      if (ctx.skipped) $.global.SUMA_MSG += " B\u1ecf qua: " + ctx.skipped + " \u0111\u01b0\u1eddng.";
      app.executeMenuCommand("saveas"); // b\u1ea1n t\u1ef1 ch\u1ecdn \u1ed5, t\u00ean, \u0111\u1ecbnh d\u1ea1ng
    } finally {
      if (tmp) { app.activeDocument = src; tmp.remove(); }
      // kh\u00f3a l\u1ea1i nh\u1eefng g\u00ec \u0111\u00e3 m\u1edf kh\u00f3a \u1edf file in
      for (i = ctx.locked.length - 1; i >= 0; i--) ctx.locked[i].locked = true;
    }
  } catch (e) {
    say("L\u1ed7i: " + e.message + " (d\u00f2ng " + e.line + ")");
  }
}

function scanColors() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file in."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var src = app.activeDocument, i, out = [];
  var ctx = { rect: src.artboards[src.artboards.getActiveArtboardIndex()].artboardRect, scan: {}, locked: [] };
  try {
    for (i = 0; i < src.layers.length; i++) walkLayer(src.layers[i], ctx, false);
  } finally {
    for (i = ctx.locked.length - 1; i >= 0; i--) ctx.locked[i].locked = true;
  }
  for (var h in ctx.scan) out.push([h, ctx.scan[h][0], ctx.scan[h][1], matchHex(h)].join(","));
  $.global.SUMA_MSG = "SCAN|" + out.join(";");
}
if (CFG.action === "scan") scanColors(); else sumaExport();
