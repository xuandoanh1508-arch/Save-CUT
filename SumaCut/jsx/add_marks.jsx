// USES_LIB
function hasName(layer, name) {
  for (var i = 0; i < layer.pageItems.length; i++) if (layer.pageItems[i].name === name) return true;
  return false;
}
function collectTop(layer, ab, out, locks) {
  if (!layer.visible) return;
  if (layer.locked) { layer.locked = false; locks.push(layer); }
  var a = zSorted(layer.pageItems), i;
  for (i = 0; i < a.length; i++) {
    if (a[i].locked) { a[i].locked = false; locks.push(a[i]); }
    if (inside(a[i], ab)) out.push(a[i]);
  }
  for (i = 0; i < layer.layers.length; i++) collectTop(layer.layers[i], ab, out, locks);
}
function main() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var doc = app.activeDocument, ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;
  var locks = [], items = [], i, n = 0;
  var l1 = findLayer(doc.layers, "Layer 1"), l2 = findLayer(doc.layers, "Layer 2");
  if (l1 && hasName(l1, "MarkLine1")) { say("Artboard n\u00e0y \u0111\u00e3 c\u00f3 \u1ed1c (MarkLine1)."); return; }
  try {
    for (i = 0; i < doc.layers.length; i++) collectTop(doc.layers[i], ab, items, locks);
    if (!l2) { l2 = doc.layers.add(); l2.name = "Layer 2"; }
    if (!l1) { l1 = doc.layers.add(); l1.name = "Layer 1"; }
    l1.locked = false; l2.locked = false; l1.visible = true; l2.visible = true;
    // Layer 1 (xanh, \u1ed1c) n\u1eb1m tr\u00ean Layer 2 (\u0111\u1ecf, n\u1ed9i dung)
    try { if (doc.layers[0].name !== l1.name) l1.move(doc.layers[0], ElementPlacement.PLACEBEFORE); } catch (e1) {}
    l1.color = rgb(79, 128, 255); l2.color = rgb(255, 79, 79);
    for (i = 0; i < items.length; i++) {
      if (items[i].layer.name === l2.name) continue;
      items[i].move(l2, ElementPlacement.PLACEATBEGINNING);
      n++;
    }
    addMarks(ab, l1, l2);
    l1.locked = true;
    $.global.SUMA_MSG = "\u0110\u00e3 th\u00eam 4 \u1ed1c v\u00e0 tam gi\u00e1c. Chuy\u1ec3n " + n + " \u0111\u1ed1i t\u01b0\u1ee3ng v\u00e0o Layer 2. (Ctrl+Z \u0111\u1ec3 ho\u00e0n t\u00e1c)";
  } finally { relock(locks); }
}
main();
