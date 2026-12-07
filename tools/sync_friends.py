"""Ежедневная синхронизация «Мне нравится» друзей из Яндекс Музыки.

Берёт плейлисты из friends/sources.json, находит треки, которых ещё не было,
ищет для них превью в iTunes и добавляет в начало списка друга в data/friends.json.
Номер трека в Яндексе сохраняется в data/yandex.json для полной версии.
Запуск: python3 tools/sync_friends.py && python3 tools/build.py
"""
import json, re, sys, time, datetime, subprocess, pathlib, urllib.parse
root = pathlib.Path(__file__).resolve().parent.parent
D = root / "data"
friends = json.loads((D / "friends.json").read_text())
by = {f["name"]: f for f in friends}
ya = json.loads((D / "yandex.json").read_text()) if (D / "yandex.json").exists() else {}
sources = json.loads((root / "friends" / "sources.json").read_text())
MAX_NEW = 60
today = datetime.date.today().isoformat()
norm = lambda s: re.sub(r"[^\w]+", " ", (s or "").lower().replace("ё", "е")).strip()
LOCAL = {}
for a in json.loads((D / "library.json").read_text()):
    for t in a["tracks"]: LOCAL[f"{norm(t['a'])}|{norm(t['t'])}"] = t

def get(url, tries=6):
    for i in range(tries):
        try:
            r = subprocess.run(["curl", "-s", "-m", "120", "--compressed", "--http1.1", "-A", "Mozilla/5.0", url], capture_output=True)
            return json.loads(r.stdout.decode("utf-8"))
        except Exception:
            time.sleep(5 + i * 5)
    raise RuntimeError("не удалось получить " + url)

def itunes(artist, title):
    key = f"{norm(artist)}|{norm(title)}"
    if key in LOCAL: return LOCAL[key]
    q = urllib.parse.urlencode({"term": f"{artist} {title}", "country": "RU", "media": "music", "entity": "song", "limit": 10})
    res = get("https://itunes.apple.com/search?" + q, 3).get("results", [])
    time.sleep(3.2)
    a0, t0 = norm(artist).split(" ")[0], norm(title)
    for x in res:
        tn = norm(x.get("trackName", ""))
        if x.get("previewUrl") and a0 in norm(x.get("artistName", "")) and (t0 in tn or tn in t0):
            return {"id": x["trackId"], "t": x["trackName"], "a": x["artistName"], "al": x.get("collectionName"), "y": (x.get("releaseDate") or "")[:4],
                    "c": x.get("artworkUrl100", "").replace("100x100bb", "{s}x{s}bb"), "p": x["previewUrl"], "g": x.get("primaryGenreName"),
                    "d": x.get("trackTimeMillis"), "e": x.get("trackExplicitness") == "explicit"}
    return None

changed = False
for name, uuid in sources.items():
    f = by.get(name)
    if not f:
        f = {"name": name, "color": None, "tracks": []}; friends.append(f); by[name] = f
    pl = get("https://api.music.yandex.net/playlist/" + uuid)["result"].get("tracks") or []
    items = []
    for x in pl:
        t = x.get("track") or x
        if not t.get("title") or not t.get("artists") or not t.get("albums"): continue
        items.append((str(t["id"]), str(t["albums"][0]["id"]), ", ".join(a["name"] for a in t["artists"]), t["title"]))
    if "seen" not in f:
        # первый запуск: всё, что уже лежит в плейлисте, считаем известным
        f["seen"] = [i[0] for i in items]; changed = True
        print(f"{name}: запомнено {len(items)} треков, дальше будут добавляться только новые")
        continue
    seen = set(f["seen"]); have = {t["id"] for t in f["tracks"]}
    new = [i for i in items if i[0] not in seen][:MAX_NEW]
    added = []
    for yid, aid, artist, title in new:
        seen.add(yid)
        rec = itunes(re.split(r",| & ", artist)[0].strip(), title)
        if rec and rec["id"] not in have:
            rec = dict(rec, added=today); added.append(rec); have.add(rec["id"])
            ya[str(rec["id"])] = f"{yid}:{aid}"
    f["tracks"] = added + f["tracks"]
    f["seen"] = sorted(seen)
    if new: changed = True
    if added: f["updated"] = today
    print(f"{name}: новых в плейлисте {len(new)}, добавлено {len(added)}")

if changed:
    (D / "friends.json").write_text(json.dumps(friends, ensure_ascii=False, separators=(",", ":")))
    (D / "yandex.json").write_text(json.dumps(ya, separators=(",", ":")))
