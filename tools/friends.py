"""Импорт плейлистов друзей. Аргумент — сколько треков брать с начала списка (по умолчанию 150).

Положи в папку friends/ файл на каждого друга: friends/Дима.txt
В нём по строке на трек: «Артист - Название». Можно первой строкой задать цвет: «# цвет: #7a2cff».
Запуск: python3 tools/friends.py && python3 tools/build.py
"""
import json, re, sys, time, pathlib, urllib.request, urllib.parse
root = pathlib.Path(__file__).resolve().parent.parent
cache_p = root / "tools" / ".friends-cache.json"
cache = json.loads(cache_p.read_text()) if cache_p.exists() else {}
norm = lambda s: re.sub(r"[^\w]+", " ", s.lower().replace("ё", "е")).strip()

LOCAL = {}
for a in json.loads((root / "data" / "library.json").read_text()):
    for t in a["tracks"]: LOCAL[f"{norm(t['a'])}|{norm(t['t'])}"] = t

def find(artist, title):
    key = f"{norm(artist)}|{norm(title)}"
    if key in LOCAL: return LOCAL[key]
    if key in cache: return cache[key]
    q = urllib.parse.urlencode({"term": f"{artist} {title}", "country": "RU", "media": "music", "entity": "song", "limit": 10})
    res = []
    for _ in range(3):
        try: res = json.load(urllib.request.urlopen("https://itunes.apple.com/search?" + q, timeout=25)).get("results", []); break
        except Exception as e: print("  повтор:", e, file=sys.stderr); time.sleep(12)
    time.sleep(3.2)
    a0, t0 = norm(artist).split(" ")[0], norm(title)
    best = None
    for x in res:
        if not x.get("previewUrl"): continue
        sc = (a0 in norm(x.get("artistName", ""))) * 2 + (t0 in norm(x.get("trackName", "")) or norm(x.get("trackName", "")) in t0)
        if sc >= 2 and (best is None or sc > best[0]): best = (sc, x)
    x = best[1] if best else None
    rec = x and {"id": x["trackId"], "t": x["trackName"], "a": x["artistName"], "al": x.get("collectionName"), "y": (x.get("releaseDate") or "")[:4],
                 "c": x.get("artworkUrl100", "").replace("100x100bb", "{s}x{s}bb"), "p": x["previewUrl"], "g": x.get("primaryGenreName"),
                 "d": x.get("trackTimeMillis"), "e": x.get("trackExplicitness") == "explicit"}
    cache[key] = rec
    cache_p.write_text(json.dumps(cache, ensure_ascii=False))
    return rec

LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 150  # последние лайки — нынешний вайб
out = []
for f in sorted((root / "friends").glob("*.txt")):
    name, color, tracks, miss = f.stem, None, [], []
    for line in f.read_text().splitlines():
        line = line.strip()
        m = re.match(r"#\s*цвет\s*:?\s*(#[0-9a-fA-F]{6})", line)
        if m: color = m.group(1); continue
        if not line or line.startswith("#"): continue
        line = re.sub(r"^\d+[.)]\s*", "", line)
        parts = re.split(r"\s+[-–—]\s+", line, maxsplit=1)
        if len(parts) < 2: miss.append(line); continue
        if len(tracks) + len(miss) >= LIMIT: break
        r = find(*parts)
        if r and all(t["id"] != r["id"] for t in tracks): tracks.append(r)
        elif not r: miss.append(line)
    out.append({"name": name, "color": color, "tracks": tracks})
    print(f"{name}: найдено {len(tracks)}, не найдено {len(miss)}")
    for m in miss: print("   нет:", m)
(root / "data" / "friends.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
