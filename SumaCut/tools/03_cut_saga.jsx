// BUTTON: L\u01b0u file CUT SAGA
// USES_LIB
function main() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file in."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var src = app.activeDocument, cutL = findLayer(src.layers, "Cut Layer"), built = null, wasLocked = false;
  if (!cutL) { say('Kh\u00f4ng th\u1ea5y layer "Cut Layer" trong file in.'); return; }
  var ab = src.artboards[src.artboards.getActiveArtboardIndex()].artboardRect;
  var plt = null, printL = findLayer(src.layers, "Layer 1"), printVis = false, pltFile = null;
  try {
    if (cutL.locked) { cutL.locked = false; wasLocked = true; }
    var items = [];
    gather(cutL, items);
    if (!items.length) { say("Layer Cut Layer \u0111ang tr\u1ed1ng."); return; }
    if (printL) { printVis = printL.visible; printL.visible = false; }
    try { plt = buildPlt(items, ab); }
    catch (e0) { say("L\u1ed7i t\u1ea1o file .plt: " + e0.message + " (d\u00f2ng " + e0.line + ")"); return; }
    if (!plt.count) { say("Cut Layer kh\u00f4ng c\u00f3 \u0111\u01b0\u1eddng n\u00e0o \u0111\u1ec3 ghi file .plt."); return; }
    var dir; try { dir = src.path.fsName; } catch (e2) { dir = Folder.desktop.fsName; }
    var base = src.name.replace(/\.[^.]*$/, "");
    app.redraw();
    front();
    pltFile = new File(dir + "/" + base + ".plt").saveDlg("L\u01b0u file CUT SAGA (.plt)", "HPGL Files:*.plt");
    if (!pltFile) { say("\u0110\u00e3 h\u1ee7y, ch\u01b0a l\u01b0u file .plt."); return; }
    if (!/\.plt$/i.test(pltFile.name)) pltFile = new File(pltFile.fsName + ".plt");
    pltFile.encoding = "BINARY";
    pltFile.open("w"); pltFile.write(plt.text); pltFile.close();

    built = buildCutDoc(src, ab, items);
    app.redraw();
    var af = saveAi(built.doc, new File(pltFile.fsName.replace(/\.plt$/i, "") + ".ai"), "L\u01b0u file CUT SAGA (.ai)");
    if (!af) { say("\u0110\u00e3 l\u01b0u " + decodeURI(pltFile.name) + ". Ch\u01b0a l\u01b0u file .ai, file \u0111ang m\u1edf \u0111\u1ec3 b\u1ea1n l\u01b0u l\u1ea1i."); return; }
    $.global.SUMA_MSG = "\u0110\u00e3 l\u01b0u " + decodeURI(pltFile.name) + " v\u00e0 " + decodeURI(af.name) + " (" + plt.count + " \u0111\u01b0\u1eddng c\u1eaft).";
  } finally {
    if (built) { app.activeDocument = src; built.tmp.remove(); }
    if (wasLocked) cutL.locked = true;
    if (printL) { app.activeDocument = src; printL.visible = printVis; }
    if (built) app.activeDocument = built.doc;
  }
}
main();
