import json, sys, time, urllib.request, urllib.parse
A = """Icegergert|Zivert|SAYAN|Villian|ARTIK & ASTI|ANNA ASTI|Джиган|NILETTO|Miyagi & Andy Panda|Miyagi & Эндшпиль|Andy Panda|MACAN|SLAVA MARLOW|MORGENSHTERN|Элджей|FEDUK|Big Baby Tape|Kizaru|INSTASAMKA|Баста|Скриптонит|PHARAOH|Платина|OG Buda|MAYOT|Soda Luv|Blago White|Toxi$|Heronwater|Bushido Zho|Kai Angel|9mice|Aarne|Yanix|Lovv66|Thomas Mraz|LIL KRYSTALLL|Boulevard Depo|FACE|Noize MC|Монеточка|Oxxxymiron|Markul|ЛСП|Хаски|Мэвл|Тима Белорусских|JONY|HammAli & Navai|Ramil'|Rauf & Faik|Егор Крид|Клава Кока|Dabro|Ваня Дмитриенко|Xolidayboy|Jah Khalib|Мукка|Три дня дождя|Пошлая Молли|GONE.Fludd|Cream Soda|Иван Дорн|Дора|Нурминский|Gayazov$ Brother|Tanir & Tyomcha|Земфира|Ленинград|Звери|Сплин|Би-2|Кино|Король и Шут|Мумий Тролль|Pyrokinesis|Мальбэк|Алёна Швец|Мот|Тимати|L'One|Каста|Guf|Lizer|Thrill Pill|A.V.G|Andro|Konfuz|Rakhim|Мари Краймбрери|Ёлка|Kristina Si|Loqiemean|Obladaet|Truwer|104|SALUKI|Pasosh|Хадн Дадн|Буерак|Ssshhhiiittt!|Мы|Дайте танк (!)|Свидание|Нервы|Сироткин|Shortparis|Молчат Дома|Порнофильмы|Anacondaz|Кис-кис|IC3PEAK|Tatarka|Dead Blonde|Хлеб|Little Big|Сектор газа|Руки Вверх|Мияги|Джарахов|Джон Гарик|Егор Натс|Даня Милохин|Mary Gu|Ольга Бузова|Полина Гагарина|Сплин|ЛСП|Lida|Mnogoznaal|Атл|Хаски|Кравц|Баста|Ноггано|Jamik|Bahh Tee|Звонкий|Мияги|Rem Digga|Тося Чайкина|Сюзанна|ROCKET|Uglystephan|Friendly Thug 52 NGG|Toxi$|Yung Trappa|kizaru|Gspd|Леша Свик|Artem Pivovarov|Нюша|Валерия|Дима Билан|Uma2rman|Комсомольск|Пикник|Агата Кристи|ДДТ|Аквариум|Наутилус Помпилиус|Чайф|Ночные Снайперы|Сурганова и Оркестр|Полматери|Жуки|Мумий Тролль"""
seen=set(); arts=[a for a in A.split("|") if not (a.lower() in seen or seen.add(a.lower()))]
def norm(s): return s.lower().replace("ё","е")
out=[]
for i,a in enumerate(arts,1):
    q=urllib.parse.urlencode({"term":a,"country":"RU","media":"music","entity":"song","attribute":"artistTerm","limit":40})
    tracks=[]
    for attempt in range(4):
        try:
            res=json.load(urllib.request.urlopen("https://itunes.apple.com/search?"+q,timeout=25)).get("results",[]); break
        except Exception as e:
            print("retry",a,e,file=sys.stderr); time.sleep(15); res=[]
    key=norm(a.split(" & ")[0])
    names=set()
    for x in res:
        if key not in norm(x.get("artistName","")) or not x.get("previewUrl"): continue
        n=norm(x["trackName"]).split(" (")[0]
        if n in names: continue
        names.add(n)
        tracks.append({"id":x["trackId"],"t":x["trackName"],"a":x["artistName"],"al":x.get("collectionName"),
          "y":(x.get("releaseDate") or "")[:4],"c":x.get("artworkUrl100","").replace("100x100bb","{s}x{s}bb"),
          "p":x["previewUrl"],"g":x.get("primaryGenreName"),"d":x.get("trackTimeMillis"),"e":x.get("trackExplicitness")=="explicit"})
        if len(tracks)>=20: break
    out.append({"rank":i,"name":a,"tracks":tracks})
    print(i,a,len(tracks),file=sys.stderr)
    time.sleep(3.3)
json.dump(out,open(sys.argv[1],"w"),ensure_ascii=False,separators=(",",":"))
print("artists",len(out),"tracks",sum(len(x["tracks"]) for x in out))
