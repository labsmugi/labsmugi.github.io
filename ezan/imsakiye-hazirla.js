/* Printable Ramadan imsakiye for businesses (ezan/imsakiye-hazirla/). Static file, not generated.
   Data: /ezan/data/ramazan-imsakiyesi-2027/<il>.json written by .github/ezan-pages/build.py.
   Prints through the browser (window.print), so "Save as PDF" gives a vector file. No tracking, nothing is sent. */
(function () {
  "use strict";
  var DATA = "/ezan/data/ramazan-imsakiyesi-2027/";
  var APP_LINK = "https://labsmugi.github.io/ezan/indir/?s=";
  var MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  var DAYS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  var $ = function (id) { return document.getElementById(id); };
  var form = $("tool"), il = $("il"), ilce = $("ilce"), biz = $("biz"), sub = $("sub"), bw = $("bw");
  var preview = $("preview"), printBtn = $("print");
  var data = null, pageStyle = document.createElement("style");
  document.head.appendChild(pageStyle);

  var store = {
    get: function (k) { try { return localStorage.getItem("imsakiye." + k) || ""; } catch (e) { return ""; } },
    set: function (k, v) { try { localStorage.setItem("imsakiye." + k, v); } catch (e) { /* private mode */ } }
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function size() { return form.querySelector('input[name="size"]:checked').value; }

  function qrSvg(slug) {
    if (typeof qrcode !== "function") return "";
    var q = qrcode(0, "M");
    q.addData(APP_LINK + ("imsakiye-" + slug).slice(0, 32));
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  function card(place) {
    var start = new Date(data.start + "T12:00:00"), rows = [];
    for (var i = 0; i < place.rows.length; i++) {
      var d = new Date(start.getTime() + i * 86400000), iso = d.toISOString().slice(0, 10);
      var t = place.rows[i].split(" "), cls = "", day = String(i + 1), note = "";
      if (iso === data.kadir) { cls = "kadir"; note = " Kadir"; }
      if (iso === data.bayram) { cls = "bayram"; day = "Bayram"; }
      rows.push('<tr class="' + cls + '"><td>' + day + "</td><td>" + d.getDate() + " " + MONTHS[d.getMonth()] + " " +
        DAYS[d.getDay()] + (note ? "<em>" + note + "</em>" : "") + "</td><td><b>" + t[0] + "</b></td><td>" + t[1] +
        "</td><td>" + t[2] + "</td><td>" + t[3] + "</td><td><b>" + t[4] + "</b></td><td>" + t[5] + "</td></tr>");
    }
    var where = place.name.indexOf("(merkez)") > 0 ? data.il : place.name + " / " + data.il;
    var name = biz.value.trim();
    return '<article class="ims">' +
      (name ? '<header><strong>' + esc(name) + "</strong><span>Hayırlı Ramazanlar diler</span></header>"
            : "<header><span>Hayırlı Ramazanlar</span></header>") +
      "<h2>" + esc(where) + " · Ramazan İmsakiyesi 2027</h2>" +
      '<table><thead><tr><th>Gün</th><th>Tarih</th><th>İmsak<small>sahur</small></th><th>Güneş</th><th>Öğle</th>' +
      "<th>İkindi</th><th>Akşam<small>iftar</small></th><th>Yatsı</th></tr></thead><tbody>" + rows.join("") + "</tbody></table>" +
      '<footer><div class="txt"><p>Kadir Gecesi: 5 Mart Cuma akşamı · Ramazan Bayramı: 9 Mart Salı</p>' +
      (sub.value.trim() ? '<p class="sub">' + esc(sub.value.trim()) + "</p>" : "") +
      '<p class="appline">Ezan vaktinde bildirim, kıble ve Kur\'an için<br><b>Ezan Vakti</b> uygulaması · ücretsiz, reklamsız</p>' +
      '<p class="src">Vakitler Diyanet usulüyle hesaplanmıştır.</p></div>' +
      '<div class="qr">' + qrSvg(data.slug || "") + "</div></footer></article>";
  }

  function render() {
    var place = data && data.places[ilce.selectedIndex - 1];
    printBtn.disabled = !place;
    if (!place) { preview.innerHTML = ""; return; }
    var a5 = size() === "a5";
    pageStyle.textContent = "@page { size: A4 " + (a5 ? "landscape" : "portrait") + "; margin: 0; }";
    var one = card(place);
    preview.innerHTML = '<div class="sheet ' + (a5 ? "a5" : "a4") + (bw.checked ? " bw" : "") + '">' + one + (a5 ? one : "") + "</div>";
    fit();
  }

  /* Shrinks the on-screen preview to the column width (screen only; print uses the real size). */
  function fit() {
    var sheet = preview.firstChild;
    if (!sheet) return;
    sheet.style.setProperty("--fit", "1");
    sheet.style.setProperty("--fit", String(Math.min(1, preview.clientWidth / sheet.offsetWidth)));
  }

  function loadProvince() {
    var slug = il.value;
    store.set("il", slug);
    ilce.disabled = true;
    ilce.innerHTML = '<option value="">' + (slug ? "Yükleniyor…" : "Önce il seçin") + "</option>";
    data = null;
    render();
    if (!slug) return;
    fetch(DATA + slug + ".json").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
      if (il.value !== slug) return;
      data = j;
      data.slug = slug;
      ilce.innerHTML = '<option value="">İlçe seçin</option>' + j.places.map(function (p, i) {
        return '<option value="' + esc(p.slug) + '">' + esc(p.name) + "</option>";
      }).join("");
      ilce.disabled = false;
      var saved = store.get("ilce");
      var idx = j.places.findIndex(function (p) { return p.slug === saved; });
      ilce.selectedIndex = (idx >= 0 ? idx : 0) + 1;
      render();
    }).catch(function () {
      ilce.innerHTML = '<option value="">Yüklenemedi, sayfayı yenileyin</option>';
    });
  }

  biz.value = store.get("biz");
  sub.value = store.get("sub");
  il.addEventListener("change", loadProvince);
  ilce.addEventListener("change", function () { store.set("ilce", ilce.value); render(); });
  [biz, sub].forEach(function (el) {
    el.addEventListener("input", function () { store.set(el.id, el.value); render(); });
  });
  form.addEventListener("change", function (ev) { if (ev.target.name === "size" || ev.target === bw) render(); });
  printBtn.addEventListener("click", function () { window.print(); });
  window.addEventListener("resize", fit);

  var savedIl = store.get("il");
  if (savedIl && il.querySelector('option[value="' + savedIl + '"]')) { il.value = savedIl; loadProvince(); }
})();
