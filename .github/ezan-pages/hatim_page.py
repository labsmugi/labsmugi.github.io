"""ezan/hatim/: the group-hatim page every shared hatim link opens (https://labsmugi.github.io/ezan/hatim/?h=<id>).

With Ezan Vakti installed the link opens the app (universal link / app link, see /.well-known); otherwise this
page shows the group and lets anyone take and tick a cüz without installing anything. The page is the same for
every hatim (the id is in the query), so it is static; ezan/hatim/hatim.js talks to Firestore. Contract:
HATIM_GROUP.md in the Ezan repo. Not indexed and not in the sitemap.
"""

PATH = "/ezan/hatim/"

PAGE = """<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Hatim grubu · Ezan Vakti</title>
<meta name="description" content="Bir cüz alın, okuyunca işaretleyin. Uygulama gerekmez.">
<meta property="og:type" content="website">
<meta property="og:title" content="Hatim grubuna katılın">
<meta property="og:description" content="Bir cüz alın, okuyunca işaretleyin. Uygulama gerekmez.">
<meta property="og:image" content="https://labsmugi.github.io/img/ezan-vakti.png">
<meta name="theme-color" content="#1c876b">
<link rel="icon" href="/img/ezan-vakti.png">
<link rel="stylesheet" href="/ezan/site.css">
</head>
<body class="hatim-page">
<header class="top"><div class="wrap"><a class="logo" href="/ezan/"><img src="/img/ezan-vakti.png" alt="" width="28" height="28">Ezan Vakti</a></div></header>
<main class="wrap">
<div id="app" aria-live="polite"><p class="lead" id="status">Yükleniyor…</p></div>
<section class="app" id="getapp">
<img src="/img/ezan-vakti.png" alt="Ezan Vakti uygulama simgesi" width="64" height="64" loading="lazy">
<div>
<h2>Cüzünüzü unutmayın</h2>
<p>Ezan Vakti uygulamasında cüzünüz Kur'an okuyucuda tek dokunuşla açılır; kendi grup hatminizi de başlatabilirsiniz. Ücretsiz, reklamsız.</p>
<p class="stores"><a class="store" href="/ezan/indir/?s=hatim">Uygulamayı indir</a></p>
</div>
</section>
</main>
<dialog id="ask">
<form method="dialog" id="askform">
<h3 id="asktitle"></h3>
<label id="namewrap">Adınız<input id="name" maxlength="30" autocomplete="given-name" required><small>Gruptaki herkes bu adı görür.</small></label>
<p class="row"><button value="cancel" formnovalidate class="ghost">Vazgeç</button><button value="ok" class="btn" id="askok">Cüzü al</button></p>
</form>
</dialog>
<script src="/ezan/hatim/hatim.js" defer></script>
</body>
</html>
"""


def page():
    return PATH, PAGE
