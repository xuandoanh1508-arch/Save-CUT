// M\u1ed7i file .jsx trong th\u01b0 m\u1ee5c tools l\u00e0 m\u1ed9t n\u00fat
function listTools(root) {
  var files = new Folder(root + "/tools").getFiles("*.jsx"), out = [];
  files.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  for (var i = 0; i < files.length; i++) {
    var f = files[i]; if (/kiem_tra/i.test(f.name)) continue; f.encoding = "UTF-8"; f.open("r");
    var m = f.readln().match(/BUTTON:\s*(.+)/); f.close();
    if (m) m[1] = m[1].replace(/\\u([0-9a-fA-F]{4})/g, function (x, c) { return String.fromCharCode(parseInt(c, 16)); });
    out.push(encodeURIComponent(f.fsName) + "|" + encodeURIComponent(m ? m[1] : decodeURI(f.name)));
  }
  return out.join("\n");
}
function runTool(path) {
  try {
    app.userInteractionLevel = UserInteractionLevel.DISPLAYALERTS;
    $.evalFile(new File(decodeURIComponent(path)));
    return "\u0110\u00e3 ch\u1ea1y xong.";
  } catch (e) { return "L\u1ed7i: " + e.message + " (d\u00f2ng " + e.line + ")"; }
}
