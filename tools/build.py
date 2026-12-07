import json, pathlib
d = pathlib.Path(__file__).resolve().parent.parent / "data"
lib = json.loads((d / "library.json").read_text())
(d / "library.js").write_text("window.PROFSOYUZ_LIB=" + json.dumps(lib, ensure_ascii=False, separators=(",", ":")) + ";\n")
fr = json.loads((d / "friends.json").read_text()) if (d / "friends.json").exists() else []
fr_pub = [{k: v for k, v in f.items() if k != "seen"} for f in fr]
(d / "friends.js").write_text("window.PROFSOYUZ_FRIENDS=" + json.dumps(fr_pub, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("artists", sum(1 for a in lib if a["tracks"]), "tracks", sum(len(a["tracks"]) for a in lib), "friends", len(fr))
ya = json.loads((d / "yandex.json").read_text()) if (d / "yandex.json").exists() else {}
ya = {k: v for k, v in ya.items() if v}
(d / "yandex.js").write_text("window.PROFSOYUZ_YA=" + json.dumps(ya, separators=(",", ":")) + ";\n")
print("yandex ids", len(ya))
