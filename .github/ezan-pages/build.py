"""Ezan Vakti web pages: prayer times for Turkey's 81 provinces and 922 districts, plus other
countries in their own languages (intl.py: ezan/id/ Indonesia, ezan/ms/ Malaysia).

Writes, under <root>/ezan/:
  index.html                                   all provinces
  <il>/index.html, <il>/<ilce>/index.html      this month's times, qibla, links
  <il>/ramazan-imsakiyesi-2027/index.html      Ramadan 2027 (also per district)
  ramazan-imsakiyesi-2027/index.html           all provinces' Ramadan pages
  indir/index.html                             share link: redirects to the App Store / Play
  sitemap.xml

Pages only change when the month changes, so the daily workflow commits about once a month; today's
row, the "next prayer" countdown and the hero card are filled in by ezan/app.js in the browser.
Times come from prayertimes.py, a port of the app's calculator (Diyanet method). Standard library only.

    python3 .github/ezan-pages/build.py --root .            # today in Turkey
    python3 .github/ezan-pages/build.py --root . --today 2027-02-01
"""
import argparse
import calendar
import html
import json
import math
import os
import shutil
import sys
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import download  # noqa: E402
import hatim_page  # noqa: E402
from prayertimes import NAMES, hhmm, times  # noqa: E402
import intl  # noqa: E402

SITE = "https://labsmugi.github.io"
BASE = "/ezan/"
TZ = "Europe/Istanbul"
APP_STORE = "https://apps.apple.com/tr/app/id6825951256"
PLAY = "https://play.google.com/store/apps/details?id=com.mugilabs.ezan&hl=tr"

# Ramadan 1448 (Diyanet / Umm al-Qura, same as the app): 1 Ramazan = 8 Feb 2027, 29 days, Bayram 9 Mar.
RAMADAN_YEAR = 2027
RAMADAN_START = date(2027, 2, 8)
RAMADAN_DAYS = 29
KADIR_EVENING = date(2027, 3, 5)  # evening before 27 Ramazan
BAYRAM = date(2027, 3, 9)
RAMADAN_SLUG = f"ramazan-imsakiyesi-{RAMADAN_YEAR}"

MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
WEEKDAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
WEEKDAYS_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]
LABELS = {"imsak": "İmsak", "gunes": "Güneş", "ogle": "Öğle", "ikindi": "İkindi", "aksam": "Akşam", "yatsi": "Yatsı"}
TR_ORDER = "abcçdefgğhıijklmnoöprsştuüvyz"


def tr_key(name):
    s = name.replace("I", "ı").replace("İ", "i").lower().replace("â", "a").replace("î", "i").replace("û", "u")
    return [TR_ORDER.index(c) if c in TR_ORDER else 100 + ord(c) for c in s]


def e(s):
    return html.escape(str(s), quote=True)


def long_date(d):
    return f"{d.day} {MONTHS[d.month - 1]} {d.year} {WEEKDAYS[d.weekday()]}"


def qibla(lat, lon):
    """Bearing (° from north) and distance (km) to the Kaaba, as in the app's Geo.swift."""
    k_lat, k_lon = math.radians(21.4225), math.radians(39.8262)
    la, lo = math.radians(lat), math.radians(lon)
    d_lon = k_lon - lo
    y = math.sin(d_lon) * math.cos(k_lat)
    x = math.cos(la) * math.sin(k_lat) - math.sin(la) * math.cos(k_lat) * math.cos(d_lon)
    bearing = (math.degrees(math.atan2(y, x)) + 360) % 360
    h = math.sin((k_lat - la) / 2) ** 2 + math.cos(la) * math.cos(k_lat) * math.sin(d_lon / 2) ** 2
    return bearing, 6371 * 2 * math.asin(math.sqrt(h))


def distance_km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a["lat"], a["lon"], b["lat"], b["lon"]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def loc(name):
    """Turkish locative with apostrophe: İstanbul'da, Kars'ta, Bitlis'te, Ordu'da."""
    low = name.replace("I", "ı").replace("İ", "i").lower()
    vowel = next((c for c in reversed(low) if c in "aıoueiöüâîû"), "a")
    a = "a" if vowel in "aıouâû" else "e"
    d = "t" if low[-1] in "fsthşçkp" else "d"
    return f"{name}'{d}{a}"


def minutes(t):
    h, m = t.split(":")
    return int(h) * 60 + int(m)


def duration(mins):
    h, m = divmod(mins, 60)
    return f"{h} saat {m} dakika" if m else f"{h} saat"


def short_date(d):
    return f"{d.day} {MONTHS[d.month - 1]}"


def faq(items):
    """Visible questions and answers plus the matching FAQPage JSON-LD (returns body, head)."""
    body = "".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" for q, a in items)
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}
    head = f'\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
    return f'<section class="info faq"><h2>Sık sorulan sorular</h2>{body}</section>', head


def compass(bearing):
    names = ["kuzey", "kuzeydoğu", "doğu", "güneydoğu", "güney", "güneybatı", "batı", "kuzeybatı"]
    return names[int((bearing + 22.5) // 45) % 8]


def day_times(d, lat, lon):
    t = times(d, lat, lon, TZ, "diyanet")
    return [hhmm(t[n]) for n in NAMES]


# ---------------------------------------------------------------- page parts

def page(path, title, description, body, crumbs, today_iso=None, extra_head=""):
    url = SITE + path
    crumb_ld = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": name, "item": SITE + href}
            for i, (name, href) in enumerate(crumbs)
        ],
    }
    nav = " › ".join(
        f'<a href="{e(href)}">{e(name)}</a>' if i < len(crumbs) - 1 else f"<span>{e(name)}</span>"
        for i, (name, href) in enumerate(crumbs)
    )
    return f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<link rel="canonical" href="{e(url)}">
<meta name="apple-itunes-app" content="app-id=6825951256">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{SITE}/img/ezan-vakti.png">
<meta property="og:locale" content="tr_TR">
<meta name="theme-color" content="#1c876b">
<link rel="icon" href="/img/ezan-vakti.png">
<link rel="stylesheet" href="{BASE}site.css">
<script type="application/ld+json">{json.dumps(crumb_ld, ensure_ascii=False)}</script>{extra_head}
</head>
<body{f' data-built="{today_iso}"' if today_iso else ''}>
<header class="top"><div class="wrap"><a class="logo" href="{BASE}"><img src="/img/ezan-vakti.png" alt="" width="28" height="28">Ezan Vakti</a></div></header>
<main class="wrap">
<nav class="crumbs">{nav}</nav>
{body}
{app_card()}
</main>
<footer class="wrap foot">
<p>Vakitler, Diyanet İşleri Başkanlığı'nın kullandığı usulle (imsak 18°, yatsı 17°, temkin payları) hesaplanır. Resmî takvimle karşılaştırıldığında vakitlerin büyük çoğunluğu aynı dakikadır, kalanlarda en fazla 1 dakika fark olur; ihtiyat için vaktin girmesini birkaç dakika bekleyin.</p>
<p><a href="{BASE}">Tüm iller</a> · <a href="{BASE}{RAMADAN_SLUG}/">Ramazan İmsakiyesi {RAMADAN_YEAR}</a> · <a href="/">MuGi Labs</a> · <a href="/privacy.html">Gizlilik</a></p>
<p class="small">Konum verisi: <a href="https://www.geonames.org/" rel="nofollow">GeoNames</a> (CC BY 4.0).</p>
{intl.LANG_LINKS}
</footer>
<script src="{BASE}app.js" defer></script>
</body>
</html>
"""


def app_card():
    return f"""<section class="app">
<img src="/img/ezan-vakti.png" alt="Ezan Vakti uygulama simgesi" width="64" height="64" loading="lazy">
<div>
<h2>Ezan vaktinde bildirim alın</h2>
<p>Ezan Vakti uygulaması bulunduğunuz yerin vakitlerini internetsiz hesaplar, ezan sesiyle hatırlatır; kıble pusulası, Kur'an-ı Kerîm, imsakiye ve sahur hatırlatıcısı da içinde. Reklamsız ve ücretsiz.</p>
<p class="stores"><a class="store" href="{APP_STORE}">App Store</a><a class="store" href="{PLAY}">Google Play</a></p>
</div>
</section>"""


def times_table(rows, highlight_dates=True, ramadan=False):
    head = "".join(f"<th>{LABELS[n]}</th>" for n in NAMES)
    if ramadan:
        head = head.replace("<th>İmsak</th>", "<th>İmsak<br><small>sahur sonu</small></th>").replace(
            "<th>Akşam</th>", "<th>Akşam<br><small>iftar</small></th>")
    first = "<th>Gün</th><th>Tarih</th>" if ramadan else "<th>Tarih</th>"
    out = [f'<div class="tablewrap"><table class="times{" ramadan" if ramadan else ""}"><thead><tr>{first}{head}</tr></thead><tbody>']
    for row in rows:
        d, ts = row["date"], row["times"]
        cls = row.get("cls", "")
        note = f'<span class="note">{e(row["note"])}</span>' if row.get("note") else ""
        label = f"{d.day} {MONTHS[d.month - 1][:3]} {WEEKDAYS_SHORT[d.weekday()]}"
        lead = f'<td class="rd">{e(row["rday"])}</td>' if ramadan else ""
        cells = "".join(f"<td>{t}</td>" for t in ts)
        out.append(f'<tr data-d="{d.isoformat()}" data-t="{" ".join(ts)}"{f" class={cls}" if cls else ""}>{lead}<td class="d">{label}{note}</td>{cells}</tr>')
    out.append("</tbody></table></div>")
    return "".join(out)


def hero(name, d, ts):
    cells = "".join(
        f'<li data-n="{"sun" if n == "gunes" else n}"><span>{LABELS[n]}</span><b>{t}</b></li>' for n, t in zip(NAMES, ts)
    )
    return f"""<section class="hero" id="hero">
<p class="today"><span id="hero-date">{e(long_date(d))}</span> · {e(name)}</p>
<p class="next" id="next" hidden></p>
<ul class="six">{cells}</ul>
</section>"""


def month_rows(lat, lon, first):
    last = calendar.monthrange(first.year, first.month)[1]
    rows = [{"date": first + timedelta(days=i), "times": day_times(first + timedelta(days=i), lat, lon)} for i in range(last)]
    return rows


def next_day_attr(lat, lon, first):
    """Times of the 1st of next month (lets app.js count down to tomorrow's imsak on the last day)."""
    nxt = (first.replace(day=28) + timedelta(days=4)).replace(day=1)
    return f'<div hidden id="after" data-d="{nxt.isoformat()}" data-t="{" ".join(day_times(nxt, lat, lon))}"></div>'


def ramadan_rows(lat, lon):
    rows = []
    for i in range(RAMADAN_DAYS + 1):
        d = RAMADAN_START + timedelta(days=i)
        note, cls, rday = "", "", str(i + 1)
        if d == RAMADAN_START:
            note = "İlk oruç"
        if d == KADIR_EVENING:
            note, cls = "Kadir Gecesi (akşam)", "kadir"
        if d == BAYRAM - timedelta(days=1):
            note = "Arefe"
        if d == BAYRAM:
            note, cls, rday = "Ramazan Bayramı", "bayram", "–"
        rows.append({"date": d, "times": day_times(d, lat, lon), "note": note, "cls": cls, "rday": rday})
    return rows


# ---------------------------------------------------------------- pages

def nearby_section(p, provinces, own_slug, first):
    """The five nearest provinces with their sunset (iftar) time difference in mid-month."""
    mid = first.replace(day=15)
    here = minutes(day_times(mid, p["lat"], p["lon"])[4])
    near = sorted((o for o in provinces if o["slug"] != own_slug), key=lambda o: distance_km(p, o))[:5]
    items = []
    for o in near:
        t = day_times(mid, o["lat"], o["lon"])[4]
        diff = minutes(t) - here
        rel = "aynı dakika" if diff == 0 else (f"{diff} dk sonra" if diff > 0 else f"{-diff} dk önce")
        items.append(f'<li><a href="{BASE}{o["slug"]}/">{e(o["name"])}</a> <small>akşam {t} · {rel} · '
                     f'{distance_km(p, o):,.0f} km</small></li>'.replace(",", "."))
    return (f'<section><h2>{e(p["name"])} yakınındaki iller</h2>'
            f'<p class="small">{short_date(mid)} akşam ezanı, {e(p["name"])} ile karşılaştırmalı.</p>'
            f'<ul class="near">{"".join(items)}</ul></section>')


def place_faq(name, full, rows, bearing, month, lat, lon):
    n = loc(name)
    aksam = [(r["date"], r["times"][4]) for r in rows]
    imsak = [(r["date"], r["times"][0]) for r in rows]
    first, last = aksam[0], aksam[-1]
    early, late = min(aksam, key=lambda x: minutes(x[1])), max(aksam, key=lambda x: minutes(x[1]))
    fridays = [f"{short_date(r['date'])} {r['times'][2]}" for r in rows if r["date"].weekday() == 4]
    ram = day_times(RAMADAN_START, lat, lon)
    items = [
        (f"{n} akşam ezanı saat kaçta?",
         f"{month} ayında {full} için akşam ezanı ayın başında {first[1]}, sonunda {last[1]}. "
         f"En erken akşam {short_date(early[0])} günü {early[1]}, en geç {short_date(late[0])} günü {late[1]}."),
        (f"{n} sabah ezanı (imsak) saat kaçta?",
         f"{month} ayında {full} için imsak vakti {short_date(imsak[0][0])} günü {imsak[0][1]}, "
         f"{short_date(imsak[-1][0])} günü {imsak[-1][1]}. Sabah namazı imsak ile güneş doğuşu arasında kılınır."),
        (f"{n} cuma namazı saat kaçta?",
         f"Cuma namazı öğle vaktinde kılınır. {month} ayında {full} için öğle vakitleri: {', '.join(fridays)}."),
        (f"{n} kıble ne tarafta?",
         f"{full} için kıble, kuzeyden saat yönünde {bearing:.0f}° ({compass(bearing)} yönü)."),
    ]
    items.append((f"{n} {RAMADAN_YEAR} Ramazan'ın ilk iftarı saat kaçta?",
                  f"{RAMADAN_YEAR} Ramazan ayı 8 Şubat Pazartesi başlıyor. {full} için ilk gün sahurun bitişi (imsak) "
                  f"{ram[0]}, ilk iftar (akşam) {ram[4]}."))
    return faq(items)


def ramadan_faq(name, full, rows):
    n = loc(name)
    fasts = [(r["date"], minutes(r["times"][4]) - minutes(r["times"][0])) for r in rows[:RAMADAN_DAYS]]
    longest, shortest = max(fasts, key=lambda x: x[1]), min(fasts, key=lambda x: x[1])
    first, last = rows[0]["times"], rows[RAMADAN_DAYS - 1]["times"]
    return faq([
        (f"{n} {RAMADAN_YEAR} ilk sahur saat kaçta bitiyor?",
         f"{full} için Ramazan'ın ilk günü (8 Şubat {RAMADAN_YEAR}) imsak, yani sahurun bitişi {first[0]}."),
        (f"{n} ilk iftar saat kaçta?",
         f"{full} için ilk iftar 8 Şubat {RAMADAN_YEAR} akşamı {first[4]}; son iftar "
         f"{short_date(rows[RAMADAN_DAYS - 1]['date'])} akşamı {last[4]}."),
        (f"{n} oruç kaç saat sürüyor?",
         f"{full} için {RAMADAN_YEAR} Ramazan'ında en kısa oruç {short_date(shortest[0])} günü {duration(shortest[1])}, "
         f"en uzun oruç {short_date(longest[0])} günü {duration(longest[1])} (imsakten iftara)."),
        (f"{RAMADAN_YEAR} Kadir Gecesi ve Ramazan Bayramı ne zaman?",
         f"Kadir Gecesi 5 Mart {RAMADAN_YEAR} Cuma akşamı, Ramazan Bayramı'nın ilk günü 9 Mart {RAMADAN_YEAR} Salı."),
    ])


def place_page(p, prov, siblings, first, today, provinces):
    """Province page when prov is None, otherwise a district page of province prov."""
    is_prov = prov is None
    name = p["name"]
    full = name if is_prov else f"{name}, {prov['name']}"
    path = f"{BASE}{p['slug']}/" if is_prov else f"{BASE}{prov['slug']}/{p['slug']}/"
    month = f"{MONTHS[first.month - 1]} {first.year}"
    rows = month_rows(p["lat"], p["lon"], first)
    hero_row = next((r for r in rows if r["date"] == today), rows[0])
    bearing, dist = qibla(p["lat"], p["lon"])
    t0 = hero_row["times"]
    title = f"{name} Namaz Vakitleri – {name} Ezan Vakti ({month})"
    if not is_prov:
        title = f"{name} Namaz Vakitleri – {name} ({prov['name']}) Ezan Vakti ({month})"
    desc = (f"{full} ezan vakitleri: imsak, güneş, öğle, ikindi, akşam ve yatsı saatleri. "
            f"{month} aylık namaz vakitleri tablosu, kıble yönü ve Ramazan {RAMADAN_YEAR} imsakiyesi.")
    crumbs = [("Namaz Vakitleri", BASE)]
    if is_prov:
        crumbs.append((name, path))
    else:
        crumbs += [(prov["name"], f"{BASE}{prov['slug']}/"), (name, path)]

    links = ""
    if is_prov and p["districts"]:
        items = "".join(f'<li><a href="{BASE}{p["slug"]}/{d["slug"]}/">{e(d["name"])}</a></li>'
                        for d in sorted(p["districts"], key=lambda d: tr_key(d["name"])))
        links = f'<section><h2>{e(name)} ilçeleri namaz vakitleri</h2><ul class="grid">{items}</ul></section>'
    elif not is_prov:
        items = "".join(f'<li><a href="{BASE}{prov["slug"]}/{d["slug"]}/">{e(d["name"])}</a></li>'
                        for d in sorted(siblings, key=lambda d: tr_key(d["name"])) if d["slug"] != p["slug"])
        links = (f'<section><h2>{e(prov["name"])} ve ilçeleri</h2><ul class="grid">'
                 f'<li><a href="{BASE}{prov["slug"]}/"><b>{e(prov["name"])} merkez</b></a></li>{items}</ul></section>')

    faq_body, faq_head = place_faq(name, full, rows, bearing, month, p["lat"], p["lon"])
    body = f"""<h1>{e(name)} Namaz Vakitleri</h1>
<p class="lead">{e(full)} için ezan vakitleri. Bugünün vakitleri ve bir sonraki namaza kalan süre aşağıda; ayın tamamı tabloda.</p>
{hero(full, hero_row["date"], t0)}
<p class="cta"><a class="btn" href="{path}{RAMADAN_SLUG}/">{e(name)} Ramazan İmsakiyesi {RAMADAN_YEAR} →</a></p>
<section><h2>{e(name)} {month} namaz vakitleri</h2>
{times_table(rows)}{next_day_attr(p["lat"], p["lon"], first)}
</section>
<section class="info"><h2>{e(name)} kıble yönü</h2>
<p>{e(full)} için kıble, kuzeyden saat yönünde <b>{bearing:.0f}°</b> ({compass(bearing)} yönü). Kâbe'ye kuş uçuşu uzaklık yaklaşık <b>{dist:,.0f} km</b>.</p>
</section>
{faq_body}
{nearby_section(p, provinces, p["slug"] if is_prov else prov["slug"], first)}
{links}"""
    return path, page(path, title, desc, body, crumbs, today.isoformat(), faq_head)


def ramadan_page(p, prov, today):
    is_prov = prov is None
    name = p["name"]
    full = name if is_prov else f"{name}, {prov['name']}"
    place_path = f"{BASE}{p['slug']}/" if is_prov else f"{BASE}{prov['slug']}/{p['slug']}/"
    path = f"{place_path}{RAMADAN_SLUG}/"
    rows = ramadan_rows(p["lat"], p["lon"])
    first, last = rows[0]["times"], rows[RAMADAN_DAYS - 1]["times"]
    title = f"{name} İmsakiye {RAMADAN_YEAR} – {name} Ramazan İmsakiyesi, Sahur ve İftar Saatleri"
    if not is_prov:
        title = f"{name} ({prov['name']}) İmsakiye {RAMADAN_YEAR} – Sahur ve İftar Saatleri"
    desc = (f"{full} Ramazan {RAMADAN_YEAR} imsakiyesi: 8 Şubat – 8 Mart {RAMADAN_YEAR} arası her gün sahur (imsak) ve iftar "
            f"(akşam) saatleri. İlk gün sahur {first[0]}, iftar {first[4]}.")
    crumbs = [("Namaz Vakitleri", BASE)]
    if not is_prov:
        crumbs.append((prov["name"], f"{BASE}{prov['slug']}/"))
    crumbs += [(name, place_path), (f"İmsakiye {RAMADAN_YEAR}", path)]
    faq_body, faq_head = ramadan_faq(name, full, rows)
    body = f"""<h1>{e(name)} Ramazan İmsakiyesi {RAMADAN_YEAR}</h1>
<p class="lead">{e(full)} için {RAMADAN_YEAR} Ramazan ayı sahur ve iftar saatleri. Ramazan 8 Şubat {RAMADAN_YEAR} Pazartesi başlıyor
(ilk sahur 7'yi 8'e bağlayan gece), Kadir Gecesi 5 Mart akşamı, Ramazan Bayramı 9 Mart {RAMADAN_YEAR} Salı.</p>
<ul class="facts">
<li><span>İlk sahur bitişi</span><b>{first[0]}</b></li>
<li><span>İlk iftar</span><b>{first[4]}</b></li>
<li><span>Son iftar ({rows[RAMADAN_DAYS - 1]["date"].day} Mart)</span><b>{last[4]}</b></li>
</ul>
{times_table(rows, ramadan=True)}
<section class="info"><h2>İmsakiye nasıl okunur?</h2>
<p><b>İmsak</b> sütunu sahurun bittiği, orucun başladığı saattir; yemeyi birkaç dakika önce bırakmak ihtiyatlıdır.
<b>Akşam</b> sütunu iftar saatidir. Teravih namazı yatsı namazından sonra kılınır.</p>
<p><a href="{place_path}">{e(name)} günlük namaz vakitleri →</a></p>
<p><a href="{TOOL_PATH}">İşletmenizin adıyla {e(name)} imsakiyesi bastırın (ücretsiz) →</a></p>
</section>
{faq_body}"""
    return path, page(path, title, desc, body, crumbs, today.isoformat(), faq_head)


def index_page(provinces, today):
    path = BASE
    items = "".join(f'<li><a href="{BASE}{p["slug"]}/">{e(p["name"])}</a></li>'
                    for p in sorted(provinces, key=lambda p: tr_key(p["name"])))
    body = f"""<h1>Namaz Vakitleri</h1>
<p class="lead">Türkiye'nin 81 ili ve 922 ilçesi için ezan vakitleri, aylık namaz vakitleri tablosu, kıble yönü ve Ramazan {RAMADAN_YEAR} imsakiyesi. İlinizi seçin.</p>
<p class="cta"><a class="btn" href="{BASE}{RAMADAN_SLUG}/">Ramazan İmsakiyesi {RAMADAN_YEAR} →</a></p>
<ul class="grid big">{items}</ul>"""
    title = "Namaz Vakitleri – 81 İl ve İlçe Ezan Vakitleri | Ezan Vakti"
    desc = "Türkiye'nin tüm il ve ilçeleri için ezan vakitleri: imsak, güneş, öğle, ikindi, akşam, yatsı. Aylık tablo, kıble yönü ve Ramazan imsakiyesi."
    return path, page(path, title, desc, body, [("Namaz Vakitleri", BASE)], today.isoformat())


def ramadan_index(provinces, today):
    path = f"{BASE}{RAMADAN_SLUG}/"
    items = "".join(f'<li><a href="{BASE}{p["slug"]}/{RAMADAN_SLUG}/">{e(p["name"])}</a></li>'
                    for p in sorted(provinces, key=lambda p: tr_key(p["name"])))
    body = f"""<h1>Ramazan İmsakiyesi {RAMADAN_YEAR}</h1>
<p class="lead">{RAMADAN_YEAR} Ramazan ayı 8 Şubat Pazartesi başlıyor, 8 Mart'ta son oruç tutuluyor; Ramazan Bayramı 9 Mart Salı.
Kadir Gecesi 5 Mart akşamı. İlinizi seçin, sahur ve iftar saatlerini görün; il sayfalarından ilçenize geçebilirsiniz.</p>
<p class="cta"><a class="btn" href="{TOOL_PATH}">İşletmenize özel imsakiye hazırlayın (ücretsiz, baskıya hazır) →</a></p>
<ul class="grid big">{items}</ul>"""
    title = f"Ramazan İmsakiyesi {RAMADAN_YEAR} – 81 İl Sahur ve İftar Saatleri"
    desc = f"{RAMADAN_YEAR} Ramazan imsakiyesi: Türkiye'nin 81 ili ve ilçeleri için sahur (imsak) ve iftar saatleri. Ramazan 8 Şubat'ta başlıyor."
    crumbs = [("Namaz Vakitleri", BASE), (f"İmsakiye {RAMADAN_YEAR}", path)]
    return path, page(path, title, desc, body, crumbs, today.isoformat())


# ---------------------------------------------------------------- printable imsakiye for businesses

TOOL_PATH = f"{BASE}imsakiye-hazirla/"
DATA_PATH = f"{BASE}data/{RAMADAN_SLUG}/"


def ramadan_data(prov):
    """One JSON per province for the imsakiye tool: centre first, then districts (A–Z)."""
    places = [{"name": f"{prov['name']} (merkez)", "slug": prov["slug"],
               "rows": [" ".join(r["times"]) for r in ramadan_rows(prov["lat"], prov["lon"])]}]
    for d in sorted(prov["districts"], key=lambda d: tr_key(d["name"])):
        places.append({"name": d["name"], "slug": d["slug"],
                       "rows": [" ".join(r["times"]) for r in ramadan_rows(d["lat"], d["lon"])]})
    return json.dumps({"il": prov["name"], "start": RAMADAN_START.isoformat(), "days": RAMADAN_DAYS,
                       "kadir": KADIR_EVENING.isoformat(), "bayram": BAYRAM.isoformat(), "places": places},
                      ensure_ascii=False, separators=(",", ":"))


def tool_page(provinces, today):
    path = TOOL_PATH
    options = "".join(f'<option value="{e(p["slug"])}">{e(p["name"])}</option>'
                      for p in sorted(provinces, key=lambda p: tr_key(p["name"])))
    body = f"""<h1>İşletmenize özel Ramazan imsakiyesi {RAMADAN_YEAR}</h1>
<p class="lead">Bakkal, eczane, fırın, market, dernek ya da cami: adınızı yazın, il ve ilçenizi seçin, baskıya hazır imsakiyeniz
hemen hazır. Ücretsiz, kayıt yok, logo ya da filigran yok. Müşterilerinize dağıtabilir, vitrininize asabilirsiniz.</p>
<form class="tool" id="tool" onsubmit="return false">
<label>İşletme adı<input id="biz" maxlength="40" placeholder="Örn. Yıldız Eczanesi" autocomplete="organization"></label>
<label>Alt satır <small>(isteğe bağlı: adres, telefon)</small><input id="sub" maxlength="70" placeholder="Örn. Cumhuriyet Cad. No: 12 · 0212 000 00 00"></label>
<label>İl<select id="il"><option value="">İl seçin</option>{options}</select></label>
<label>İlçe<select id="ilce" disabled><option value="">Önce il seçin</option></select></label>
<fieldset><legend>Baskı</legend>
<label class="opt"><input type="radio" name="size" value="a5" checked> A5 (bir A4'e 2 adet, ortadan kesin)</label>
<label class="opt"><input type="radio" name="size" value="a4"> A4 (tek, vitrin için)</label>
<label class="opt"><input type="checkbox" id="bw"> Siyah-beyaz (fotokopiye uygun)</label>
</fieldset>
<p><button class="btn" id="print" type="button" disabled>Yazdır / PDF olarak kaydet</button></p>
<p class="small" id="hint">Yazdırma penceresinde "PDF olarak kaydet"i seçip dosyayı matbaaya da gönderebilirsiniz. Kenar boşluklarını "Yok" ya da "Varsayılan" yapın.</p>
</form>
<div class="preview" id="preview" aria-live="polite"></div>
<section class="info"><h2>Sık sorulanlar</h2>
<h3>Vakitler nereden geliyor?</h3><p>Diyanet İşleri Başkanlığı'nın kullandığı hesap usulüyle (imsak 18°, yatsı 17°, temkin payları) hesaplanır; resmî takvimle karşılaştırıldığında vakitlerin büyük çoğunluğu aynı dakikadır, kalanlarda en fazla 1 dakika fark olur.</p>
<h3>Ücretli mi, bir şart var mı?</h3><p>Hayır. İstediğiniz kadar basıp dağıtabilirsiniz. Kartın altındaki karekod, ezan vaktinde bildirim veren ücretsiz Ezan Vakti uygulamasına gider.</p>
<h3>Matbaada bastırabilir miyim?</h3><p>Evet: "PDF olarak kaydet" ile aldığınız dosya vektördür, her boyutta net basılır.</p>
</section>
<script src="{BASE}vendor/qrcode-1.4.4.js" defer></script>
<script src="{BASE}imsakiye-hazirla.js" defer></script>"""
    title = f"İşletmeye Özel Ramazan İmsakiyesi {RAMADAN_YEAR} – Ücretsiz, Baskıya Hazır"
    desc = (f"Bakkal, eczane, market, dernek ve camiler için ücretsiz {RAMADAN_YEAR} Ramazan imsakiyesi: işletme adınızı yazın, "
            f"il ve ilçenizi seçin, A5 veya A4 olarak yazdırın ya da PDF kaydedin.")
    crumbs = [("Namaz Vakitleri", BASE), (f"İmsakiye {RAMADAN_YEAR}", f"{BASE}{RAMADAN_SLUG}/"), ("İşletmeye özel", path)]
    return path, page(path, title, desc, body, crumbs, today.isoformat())


# ---------------------------------------------------------------- output

def write(root, url_path, content):
    write_file(os.path.join(root, url_path.strip("/"), "index.html"), content)


def write_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            if f.read() == content:
                return
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)


def sitemap(paths, lastmod):
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for p in paths:
        out.append(f"<url><loc>{SITE}{p}</loc><lastmod>{lastmod}</lastmod></url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--today", help="YYYY-MM-DD (default: today in Turkey)")
    args = ap.parse_args()
    today = date.fromisoformat(args.today) if args.today else datetime.now(ZoneInfo(TZ)).date()
    first = today.replace(day=1)
    # Pages carry the build day only in data-built (for app.js); keep it at the 1st so that pages
    # stay byte-identical for the whole month and the workflow has nothing to commit.
    stamp = first

    with open(os.path.join(HERE, "places-tr.json"), encoding="utf-8") as f:
        provinces = json.load(f)

    root = os.path.join(args.root, "ezan")
    wanted = set()
    paths = []

    # The sitemap lists only the core pages (indexes, the 81 provinces and their imsakiye, the other
    # countries' index pages). A young site with thousands of near-identical pages gets them parked as
    # "discovered, not indexed"; the district and city pages stay online and are found through links.
    def emit(result, core=False):
        path, content = result
        write(args.root, path, content)
        wanted.add(path.strip("/"))
        if core:
            paths.append(path)

    emit(index_page(provinces, stamp), core=True)
    emit(ramadan_index(provinces, stamp), core=True)
    emit(tool_page(provinces, stamp), core=True)
    for prov in provinces:  # Ramadan times don't depend on the month: written once, then unchanged.
        write_file(os.path.join(args.root, DATA_PATH.strip("/"), f"{prov['slug']}.json"), ramadan_data(prov))
    for prov in provinces:
        emit(place_page(prov, None, None, first, stamp, provinces), core=True)
        emit(ramadan_page(prov, None, stamp), core=True)
        for d in prov["districts"]:
            emit(place_page(d, prov, prov["districts"], first, stamp, provinces))
            emit(ramadan_page(d, prov, stamp))

    intl_index = {f"{BASE}{code}/" for code in intl.LOCALES}
    intl_index |= {f"{BASE}{code}/{cfg['ram_slug']}/" for code, cfg in intl.LOCALES.items()}
    for result in intl.pages(first, stamp):
        emit(result, core=result[0] in intl_index)

    # The app's share link (not in the sitemap: it only redirects to the stores).
    dl_path, dl_html = download.page()
    write(args.root, dl_path, dl_html)
    wanted.add(dl_path.strip("/"))
    # The group-hatim page shared links open (not in the sitemap: private groups, noindex).
    h_path, h_html = hatim_page.page()
    write(args.root, h_path, h_html)
    wanted.add(h_path.strip("/"))

    # After Ramadan 2027 is over the imsakiye pages stay up (they keep ranking for next year's
    # queries until RAMADAN_* above is moved to 2028).

    # Remove page folders that are no longer generated (renamed places), never the static assets.
    for dirpath, dirnames, filenames in os.walk(root, topdown=False):
        rel = os.path.relpath(dirpath, args.root).replace(os.sep, "/")
        if "index.html" in filenames and rel not in wanted:
            os.remove(os.path.join(dirpath, "index.html"))
        if dirpath != root and not os.listdir(dirpath):
            os.rmdir(dirpath)

    sm = sitemap(paths, stamp.isoformat())
    sm_path = os.path.join(root, "sitemap.xml")
    old = open(sm_path, encoding="utf-8").read() if os.path.exists(sm_path) else None
    if old != sm:
        with open(sm_path, "w", encoding="utf-8") as f:
            f.write(sm)
    print(f"{len(wanted) - 1} pages for {MONTHS[first.month - 1]} {first.year}, {len(paths)} in the sitemap")


if __name__ == "__main__":
    main()
