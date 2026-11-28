/* Group hatim web page (ezan/hatim/?h=<id>). Contract: HATIM_GROUP.md in the Ezan repo — same Firestore document
   and the same one-juz-per-write transitions as the apps; firestore.rules enforces them. Firebase REST with an
   anonymous user (the web app's API key), so nobody needs an account or the app. Static file, not generated. */
(function () {
  "use strict";
  // Firebase web app "Ezan web" of project ezan-db80c. A web API key is public by design (Firebase docs); access is
  // decided by firestore.rules. Restrict it to https://labsmugi.github.io/* in Google Cloud Console → Credentials.
  var API_KEY = "AIzaSyD_4qiBQlPl3K8eixlCjpDPxnII9--5I6U";
  var PROJECT = "ezan-db80c";
  var DOCS = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/hatims/";
  var ID_RE = /^[a-km-np-z2-9]{12}$/;
  var POLL_MS = 20000;

  var $ = function (id) { return document.getElementById(id); };
  var app = $("app"), dlg = $("ask"), nameInput = $("name");
  var store = {
    get: function (k) { try { return localStorage.getItem("hatim." + k) || ""; } catch (e) { return ""; } },
    set: function (k, v) { try { localStorage.setItem("hatim." + k, v); } catch (e) { /* private mode */ } }
  };
  var id = (location.search.match(/[?&]h=([a-z0-9]+)/i) || [])[1] || "";
  id = id.toLowerCase();
  var hatim = null, busy = false, timer = null, user = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function status(msg) { app.innerHTML = '<p class="lead">' + esc(msg) + "</p>"; }
  function toast(msg) {
    var t = document.createElement("p");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }

  // ---- auth: anonymous Firebase user, refresh token kept in localStorage ----
  function post(url, body, form) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" },
      body: form ? body : JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw new Error("auth " + r.status); return r.json(); });
  }
  function signIn() {
    if (user && Date.now() < user.exp) return Promise.resolve(user);
    var refresh = store.get("refresh");
    var p = refresh
      ? post("https://securetoken.googleapis.com/v1/token?key=" + API_KEY,
             "grant_type=refresh_token&refresh_token=" + encodeURIComponent(refresh), true)
          .then(function (j) { return { token: j.id_token, refresh: j.refresh_token, uid: j.user_id, ttl: j.expires_in }; })
      : Promise.reject();
    return p.catch(function () {
      return post("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY, { returnSecureToken: true })
        .then(function (j) { return { token: j.idToken, refresh: j.refreshToken, uid: j.localId, ttl: j.expiresIn }; });
    }).then(function (u) {
      store.set("refresh", u.refresh);
      user = { token: u.token, uid: u.uid, exp: Date.now() + (Number(u.ttl) - 120) * 1000 };
      return user;
    });
  }

  // ---- Firestore REST values ----
  function val(v) {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("booleanValue" in v) return v.booleanValue;
    if ("timestampValue" in v) return v.timestampValue;
    if ("mapValue" in v) {
      var o = {}, f = v.mapValue.fields || {};
      Object.keys(f).forEach(function (k) { o[k] = val(f[k]); });
      return o;
    }
    return null;
  }
  function entryValue(e) {
    return { mapValue: { fields: {
      uid: { stringValue: e.uid }, name: { stringValue: e.name },
      done: { booleanValue: e.done }, at: { timestampValue: new Date().toISOString() }
    } } };
  }
  function call(method, url, body) {
    return signIn().then(function (u) {
      return fetch(url, {
        method: method,
        headers: { "Authorization": "Bearer " + u.token, "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
      });
    });
  }
  function load() {
    return call("GET", DOCS + id).then(function (r) {
      if (r.status === 404 || r.status === 403) return null;
      if (!r.ok) throw new Error("get " + r.status);
      return r.json().then(function (d) {
        var f = d.fields || {};
        var h = {}; Object.keys(f).forEach(function (k) { h[k] = val(f[k]); });
        h.juz = h.juz || {};
        return h;
      });
    });
  }
  /** One juz per write; entry null = free it. Resolves true, or false when the rules refused (someone was faster). */
  function writeJuz(k, entry) {
    var url = DOCS + id + "?updateMask.fieldPaths=" + encodeURIComponent("juz.`" + k + "`") + "&currentDocument.exists=true";
    var fields = {};
    if (entry) fields[k] = entryValue(entry);
    var body = { fields: { juz: { mapValue: { fields: fields } } } };
    return call("PATCH", url, body).then(function (r) {
      if (r.ok) return true;
      if (r.status === 403 || r.status === 400 || r.status === 404) return false;
      throw new Error("patch " + r.status);
    });
  }

  // ---- UI ----
  function mine(e) { return e && user && e.uid === user.uid; }
  function render() {
    var j = hatim.juz, read = 0, my = [];
    for (var i = 1; i <= 30; i++) {
      var e = j[String(i)];
      if (e && e.done) read++;
      if (mine(e)) my.push(i);
    }
    var cells = "";
    for (var n = 1; n <= 30; n++) {
      var en = j[String(n)], cls = "free", sub = "Boş";
      if (en) { cls = en.done ? "done" : "taken"; sub = en.name; }
      if (mine(en)) cls += " mine";
      cells += '<li><button type="button" class="juz ' + cls + '" data-k="' + n + '">' +
        "<b>" + n + "</b><span>" + esc(sub) + "</span>" + (en && en.done ? '<i aria-hidden="true">✓</i>' : "") + "</button></li>";
    }
    var complete = read === 30;
    app.innerHTML =
      '<p class="crumbs">Hatim grubu' + (hatim.round > 1 ? " · " + hatim.round + ". hatim" : "") + "</p>" +
      "<h1>" + esc(hatim.title) + "</h1>" +
      (hatim.niyet ? '<p class="lead">' + esc(hatim.niyet) + "</p>" : "") +
      '<p class="small">Başlatan: ' + esc(hatim.ownerName) + "</p>" +
      '<div class="hprog"><div style="width:' + (read / 30 * 100).toFixed(1) + '%"></div></div>' +
      '<p class="hcount"><b>' + read + "/30 okundu</b>" + (my.length ? " · Sizin cüzleriniz: " + my.join(", ") : "") + "</p>" +
      (complete ? '<p class="hdone">Hatim tamamlandı. Allah kabul etsin.</p>' : "") +
      '<ul class="juzgrid">' + cells + "</ul>" +
      '<p class="small">Boş bir cüze dokunup alın; okuyunca kendi cüzünüze dokunup "Okudum" deyin.</p>' +
      '<p><button type="button" class="btn" id="share">Paylaş</button></p>';
    $("share").onclick = share;
  }

  function refresh() {
    return load().then(function (h) {
      if (!h) { hatim = null; status("Bu hatim bulunamadı."); stopPolling(); return; }
      hatim = h; render(); remember();
    }).catch(function () { if (!hatim) status("Bağlantı kurulamadı. Tekrar deneyin."); });
  }
  function remember() {
    var list = store.get("groups").split(",").filter(function (x) { return ID_RE.test(x) && x !== id; });
    list.unshift(id);
    store.set("groups", list.slice(0, 20).join(","));
  }

  function ask(title, okLabel, needName) {
    return new Promise(function (resolve) {
      $("asktitle").textContent = title;
      $("askok").textContent = okLabel;
      $("namewrap").hidden = !needName;
      nameInput.required = !!needName;
      nameInput.value = store.get("name");
      dlg.onclose = function () {
        var ok = dlg.returnValue === "ok", nm = nameInput.value.trim().slice(0, 30);
        if (ok && needName) store.set("name", nm);
        resolve(ok ? (needName ? nm : true) : null);
      };
      dlg.returnValue = "";
      dlg.showModal();
      if (needName && !nameInput.value) nameInput.focus();
    });
  }

  function act(k, entry, deniedMsg) {
    if (busy) return Promise.resolve();
    busy = true;
    return writeJuz(k, entry).then(function (ok) {
      if (!ok && deniedMsg) toast(deniedMsg);
      return refresh();
    }).catch(function () { toast("Bağlantı kurulamadı. Tekrar deneyin."); })
      .then(function () { busy = false; });
  }

  function onCell(k) {
    var e = hatim.juz[k];
    if (!e) {
      ask(k + ". cüzü siz mi okuyacaksınız?", "Cüzü al", true).then(function (nm) {
        if (nm) act(k, { uid: user.uid, name: nm, done: false }, "Bu cüzü başkası aldı.");
      });
    } else if (mine(e)) {
      var menu = e.done ? "Okumadım" : "Okudum";
      ask(k + ". cüz", menu, false).then(function (ok) {
        if (ok) act(k, { uid: e.uid, name: e.name, done: !e.done });
      });
      $("askform").dataset.k = k;
      addRelease(k);
    }
  }
  // Second action in the own-cüz dialog: give it up.
  function addRelease(k) {
    var row = dlg.querySelector(".row"), old = $("release");
    if (old) old.remove();
    var b = document.createElement("button");
    b.type = "button"; b.id = "release"; b.className = "ghost"; b.textContent = "Cüzü bırak";
    b.onclick = function () { dlg.onclose = null; dlg.close(); act(k, null); };
    row.insertBefore(b, row.firstChild);
    dlg.addEventListener("close", function rm() { b.remove(); dlg.removeEventListener("close", rm); });
  }

  function share() {
    var url = "https://labsmugi.github.io/ezan/hatim/?h=" + id;
    var text = hatim.title + " için hatim başlattım. Bir cüz alır mısın? " + url;
    if (navigator.share) {
      navigator.share({ title: hatim.title, text: text }).catch(function () { /* cancelled */ });
    } else {
      location.href = "https://wa.me/?text=" + encodeURIComponent(text);
    }
  }

  function startPolling() {
    stopPolling();
    timer = setInterval(function () { if (!document.hidden && !busy && !dlg.open) refresh(); }, POLL_MS);
  }
  function stopPolling() { if (timer) clearInterval(timer); timer = null; }

  app.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest(".juz");
    if (b && hatim) onCell(b.dataset.k);
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && hatim) refresh(); });

  if (!ID_RE.test(id)) { status("Bu hatim bulunamadı."); return; }
  if (!API_KEY) { status("Bağlantı kurulamadı. Tekrar deneyin."); return; }
  signIn().then(refresh).then(startPolling).catch(function () { status("Bağlantı kurulamadı. Tekrar deneyin."); });
})();
