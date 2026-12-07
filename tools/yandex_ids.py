"""Находит номера треков в Яндекс Музыке для встроенного плеера полных версий.
Результат: data/yandex.json — {itunesId: "trackId:albumId"}. Уже найденное не ищется повторно.
Запуск: python3 tools/yandex_ids.py && python3 tools/build.py
"""
import json, re, sys, time, pathlib, subprocess, urllib.parse
root = pathlib.Path(__file__).resolve().parent.parent
out_p = root / "data" / "yandex.json"
out = json.loads(out_p.read_text()) if out_p.exists() else {}
norm = lambda s: re.sub(r"[^\w]+", " ", (s or "").lower().replace("ё", "е")).strip()
tracks = {}
for a in json.loads((root / "data" / "library.json").read_text()):
    for t in a["tracks"]: tracks[str(t["id"])] = t
fp = root / "data" / "friends.json"
if fp.exists():
    for f in json.loads(fp.read_text()):
        for t in f["tracks"]: tracks[str(t["id"])] = t
todo = [t for k, t in tracks.items() if k not in out]
print("всего", len(tracks), "искать", len(todo), file=sys.stderr)
def get(url):
    for _ in range(4):
        try:
            r = subprocess.run(["curl", "-s", "-m", "30", "--http1.1", "-A", "Mozilla/5.0", url], capture_output=True)
            return json.loads(r.stdout.decode("utf-8"))
        except Exception: time.sleep(5)
    return {}
import threading
from concurrent.futures import ThreadPoolExecutor
lock = threading.Lock(); done = [0]
def work(t):
  try: work1(t)
  except Exception as e: print('ошибка', t.get('t'), e, file=sys.stderr)
def work1(t):
    title = re.sub(r"\s*[\(\[].*?[\)\]]", "", t["t"]).strip() or t["t"]
    artist = re.split(r",| & | feat", t["a"])[0].strip()
    r = get("https://api.music.yandex.net/search?" + urllib.parse.urlencode({"text": f"{artist} {title}", "type": "track", "page": 0}))
    res = (((r.get("result") or {}).get("tracks") or {}).get("results")) or []
    pick = None
    for x in res[:8]:
        an = " ".join(norm(a["name"]) for a in x.get("artists", []))
        if norm(artist).split(" ")[0] in an and (norm(title) in norm(x.get("title")) or norm(x.get("title")) in norm(title)) and x.get("albums"):
            pick = f'{x["id"]}:{x["albums"][0]["id"]}'; break
    with lock:
        out[str(t["id"])] = pick; done[0] += 1
        if done[0] % 25 == 0 or done[0] == len(todo):
            out_p.write_text(json.dumps(out, separators=(",", ":")))
            print(done[0], "/", len(todo), "найдено", sum(1 for v in out.values() if v), file=sys.stderr, flush=True)
with ThreadPoolExecutor(int(sys.argv[1]) if len(sys.argv) > 1 else 16) as ex: list(ex.map(work, todo))
out_p.write_text(json.dumps(out, separators=(",", ":")))
