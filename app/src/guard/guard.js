/* Startschutz (Design §9.8): wird beim Build in index.html eingebettet und läuft vor der App. */
(function () {
  var W = window;
  var DBS = ["muster-trainer", "schach-cards", "schach-state", "schach-meta"];

  function req(r) {
    return new Promise(function (ok, fail) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { fail(r.error); }; });
  }

  function openExisting(name) {
    return new Promise(function (ok) {
      var r;
      try { r = indexedDB.open(name); } catch (e) { ok(null); return; }
      r.onupgradeneeded = function (e) { if (e.oldVersion === 0) r.transaction.abort(); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function (e) { e.preventDefault(); ok(null); };
      r.onblocked = function () { ok(null); };
    });
  }

  // Angemeldet: Der Ranglisten-Name kommt mit dem Konto zurück, seine Geheimkennung muss nicht in die Datei.
  function linked(kv) { var i = kv[0].indexOf("session"); return i >= 0 && !!kv[1][i]; }

  function collect() {
    var out = { kind: "muster-trainer-rescue", version: 1, exported: new Date().toISOString(), databases: {} };
    return Promise.all(DBS.map(function (name) {
      return openExisting(name).then(function (db) {
        if (!db) return;
        var stores = Array.prototype.slice.call(db.objectStoreNames);
        var data = {};
        return Promise.all(stores.map(function (s) {
          var os = db.transaction(s).objectStore(s);
          return Promise.all([req(os.getAllKeys()), req(os.getAll())]).then(function (kv) {
            // Zugangsschlüssel des Kontos gehören nicht in eine Datei, die man weitergibt.
            data[s] = kv[0].map(function (k, i) { return [String(k), kv[1][i]]; })
              .filter(function (e) { return s !== "meta" || (e[0] !== "session" && e[0] !== "login" && !(e[0] === "player" && linked(kv))); });
          });
        })).then(function () { db.close(); out.databases[name] = data; });
      });
    })).then(function () { return out; });
  }

  function download() {
    return collect().then(function (data) {
      var blob = new Blob([JSON.stringify(data)], { type: "application/json" });
      // iPhone-App: kein Download möglich, dort über das Teilen-Blatt sichern.
      if (W.Capacitor && navigator.share) {
        return navigator.share({ files: [new File([blob], "zugzy-rettung.json", { type: "application/json" })] }).catch(function () { /* abgebrochen */ });
      }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "zugzy-rettung.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  function repair() {
    var sw = navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.map(function (r) { return r.unregister(); }));
    }) : Promise.resolve();
    var cs = W.caches ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
    return Promise.all([sw, cs]).then(function () { location.reload(); });
  }

  var onlySlow = false;
  function rescue(reason, slow) {
    if (W.__guardShown) { onlySlow = onlySlow && !!slow; return; }
    W.__guardShown = true;
    onlySlow = !!slow;
    var box = document.createElement("div");
    box.id = "rescue";
    box.setAttribute("style", "position:fixed;inset:0;z-index:9999;background:#0a1322;color:#eef2f8;font:16px/1.5 system-ui,-apple-system,sans-serif;padding:48px 24px;display:flex;flex-direction:column;gap:16px;max-width:520px;margin:0 auto");
    var btn = "display:block;width:100%;min-height:52px;border:0;border-radius:14px;font:700 17px system-ui,sans-serif;margin-top:4px;";
    box.innerHTML = '<div style="font-size:44px">♞</div>' +
      '<h1 style="margin:0;font-size:26px">Die App konnte nicht starten</h1>' +
      '<p style="margin:0;color:#a9b7cc">Deine Daten sind noch da. Sichere sie zuerst, dann repariere die App.</p>' +
      '<button id="rescue-export" style="' + btn + 'background:#f2b544;color:#2b1b00">Sicherung herunterladen</button>' +
      '<button id="rescue-repair" style="' + btn + 'background:#23395c;color:#eef2f8">App reparieren</button>' +
      '<p style="margin:8px 0 0;color:#6f809b;font-size:12px" id="rescue-reason"></p>';
    document.body.appendChild(box);
    document.getElementById("rescue-reason").textContent = reason ? "Grund: " + reason : "";
    document.getElementById("rescue-export").onclick = function () { download(); };
    document.getElementById("rescue-repair").onclick = function () { repair(); };
  }

  // Die App ist doch noch gestartet: ein reiner Zeit-Hinweis (langsames Gerät oder Netz) verschwindet wieder.
  function mounted() {
    W.__appMounted = true;
    var box = document.getElementById("rescue");
    if (box && onlySlow) { box.remove(); W.__guardShown = false; }
  }

  W.__guard = { rescue: rescue, collect: collect, repair: repair, mounted: mounted };
  W.addEventListener("error", function (e) { if (!W.__appMounted) rescue(e.message || "Fehler beim Start"); });
  W.addEventListener("unhandledrejection", function (e) {
    if (!W.__appMounted) rescue(String((e.reason && e.reason.message) || e.reason || "Fehler beim Start"));
  });
  setTimeout(function () { if (!W.__appMounted) rescue("Die App hat nach 10 Sekunden nicht gestartet.", true); }, 10000);
})();
