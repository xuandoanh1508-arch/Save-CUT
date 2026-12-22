// USES_LIB
function main() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file in."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var src = app.activeDocument, CFG = $.global.SUMA_CFG, i;
  var printL = findLayer(src.layers, "Layer 1"), cutL = findLayer(src.layers, "Cut Layer");
  if (!printL) { say('Kh\u00f4ng th\u1ea5y layer "Layer 1".'); return; }
  if (!cutL) { say('Kh\u00f4ng th\u1ea5y layer "Cut Layer".'); return; }
  var rect = src.artboards[src.artboards.getActiveArtboardIndex()].artboardRect;
  var lines = [], locks = [];
  try {
    collectLayer(printL, rect, lines, locks);
    if (CFG.action === "scan") { $.global.SUMA_MSG = "SCAN|" + src.artboards.length + "|" + scanRows(lines); return; }
    var roles = (CFG.extra && CFG.extra.roles) || {}, n = 0;
    if (cutL.locked) { cutL.locked = false; locks.push(cutL); }
    for (i = 0; i < lines.length; i++) {
      if (roles[lines[i].hex] > 0) { lines[i].item.move(cutL, ElementPlacement.PLACEATBEGINNING); n++; }
    }
    $.global.SUMA_MSG = "\u0110\u00e3 t\u00e1ch " + n + " line t\u1eeb Layer 1 sang Cut Layer.";
  } finally { relock(locks); }
}
main();
