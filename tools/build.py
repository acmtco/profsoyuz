import json, pathlib
d = pathlib.Path(__file__).resolve().parent.parent / "data"
lib = json.loads((d / "library.json").read_text())
(d / "library.js").write_text("window.PROFSOYUZ_LIB=" + json.dumps(lib, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("artists", sum(1 for a in lib if a["tracks"]), "tracks", sum(len(a["tracks"]) for a in lib))
