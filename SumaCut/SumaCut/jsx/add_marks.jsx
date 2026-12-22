// USES_LIB
function hasMarks(l1, ab) {
  for (var i = 0; i < l1.pageItems.length; i++)
    if (/^MarkLine/.test(l1.pageItems[i].name) && inside(l1.pageItems[i], ab)) return true;
  return false;
}
// gom \u0111\u1ed1i t\u01b0\u1ee3ng c\u1ee7a m\u1ed9t layer (b\u1ecf qua nh\u00f3m \u1ed1c), t\u1eeb d\u01b0\u1edbi l\u00ean tr\u00ean
function collectTop(layer, out, locks) {
  if (!layer.visible) return;
  if (layer.locked) { layer.locked = false; locks.push(layer); }
  var a = zSorted(layer.pageItems), i;
  for (i = 0; i < a.length; i++) {
    if (/^MarkLine/.test(a[i].name)) continue;
    if (a[i].locked) { a[i].locked = false; locks.push(a[i]); }
    out.push(a[i]);
  }
  for (i = layer.layers.length - 1; i >= 0; i--) collectTop(layer.layers[i], out, locks);
}
function main() {
  if (!app.documents.length) { say("Ch\u01b0a m\u1edf file."); return; }
  app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
  var doc = app.activeDocument, abs = doc.artboards, locks = [], items = [], i, n = 0, added = 0;
  var l1 = findLayer(doc.layers, "Layer 1"), l2 = findLayer(doc.layers, "Layer 2");
  try {
    // layer d\u01b0\u1edbi tr\u01b0\u1edbc \u0111\u1ec3 th\u1ee9 t\u1ef1 ch\u1ed3ng c\u1ee7a layer tr\u00ean v\u1eabn n\u1eb1m tr\u00ean
    for (i = doc.layers.length - 1; i >= 0; i--) collectTop(doc.layers[i], items, locks);
    if (!l2) { l2 = doc.layers.add(); l2.name = "Layer 2"; }
    if (!l1) { l1 = doc.layers.add(); l1.name = "Layer 1"; }
    l1.locked = false; l2.locked = false; l1.visible = true; l2.visible = true;
    // Layer 1 (xanh, ch\u1ec9 c\u00f3 \u1ed1c) n\u1eb1m tr\u00ean Layer 2 (\u0111\u1ecf, to\u00e0n b\u1ed9 n\u1ed9i dung)
    try { if (doc.layers[0].name !== l1.name) l1.move(doc.layers[0], ElementPlacement.PLACEBEFORE); } catch (e1) {}
    l1.color = rgb(79, 128, 255); l2.color = rgb(255, 79, 79);
    for (i = 0; i < items.length; i++) {
      if (items[i].layer.name === l2.name) continue;
      items[i].move(l2, ElementPlacement.PLACEATBEGINNING);
      n++;
    }
    for (i = 0; i < abs.length; i++) {
      var ab = abs[i].artboardRect;
      if (hasMarks(l1, ab)) continue;
      addMarks(ab, l1, l2, i + 1);
      added++;
    }
    l1.locked = true;
    $.global.SUMA_MSG = "\u0110\u00e3 th\u00eam \u1ed1c cho " + added + "/" + abs.length + " artboard. Chuy\u1ec3n " + n + " \u0111\u1ed1i t\u01b0\u1ee3ng v\u00e0o Layer 2. (Ctrl+Z \u0111\u1ec3 ho\u00e0n t\u00e1c)";
  } finally { relock(locks); }
}
main();
