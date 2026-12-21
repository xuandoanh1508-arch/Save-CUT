// USES_LIB
function main() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file in."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var src = app.activeDocument, CFG = $.global.SUMA_CFG, abs = src.artboards, lines = [], locks = [], i, a;
  try {
    for (i = 0; i < src.layers.length; i++) collectLayer(src.layers[i], null, lines, locks);
    if (CFG.action === "scan") { $.global.SUMA_MSG = "SCAN|" + abs.length + "|" + scanRows(lines); return; }
    var roles = (CFG.extra && CFG.extra.roles) || {}, saved = [], stopped = 0;
    var dir; try { dir = src.path.fsName; } catch (e2) { dir = Folder.desktop.fsName; }
    var base = src.name.replace(/\.[^.]*$/, "");
    for (a = 0; a < abs.length; a++) {
      var ab = abs[a].artboardRect, items = [];
      for (i = 0; i < lines.length; i++) if (roles[lines[i].hex] > 0 && inside(lines[i].item, ab)) items.push(lines[i].item);
      if (!items.length) continue;
      app.activeDocument = src;
      var built = buildCutDoc(src, ab, items);
      app.redraw();
      var nm = base + (abs.length > 1 ? "_" + (a + 1) : "") + ".ai";
      var af = saveAi(built.doc, new File(dir + "/" + nm), "L\u01b0u file CUT K8-AVT - artboard " + (a + 1) + "/" + abs.length);
      app.activeDocument = src; built.tmp.remove();
      if (!af) { stopped = a + 1; break; }
      dir = af.parent.fsName; saved.push(decodeURI(af.name));
    }
    if (stopped) say("\u0110\u00e3 d\u1eebng \u1edf artboard " + stopped + ". \u0110\u00e3 l\u01b0u " + saved.length + " file.");
    else if (!saved.length) say("Kh\u00f4ng c\u00f3 line n\u00e0o \u0111\u01b0\u1ee3c ch\u1ecdn \u0110\u01b0\u1eddng C\u1eaft ho\u1eb7c \u0110\u01b0\u1eddng B\u1ebf tr\u00ean c\u00e1c artboard.");
    else $.global.SUMA_MSG = "\u0110\u00e3 l\u01b0u " + saved.length + " file: " + saved.join(", ");
  } finally { relock(locks); }
}
main();
