/* Access-code lock for the web version. Questions are encrypted (AES-GCM); a valid code unlocks the data key,
   which is then kept on this device so the code is asked only once. Works offline after the first visit. */
(function () {
  "use strict";
  const $app = document.getElementById("app");
  const DK = "capm_dk";
  const ub = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64 = (u) => btoa(String.fromCharCode.apply(null, new Uint8Array(u)));
  const norm = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const subtle = window.crypto && window.crypto.subtle;
  let lang = (function () { try { return localStorage.getItem("capm_lang") || "en"; } catch (e) { return "en"; } })();
  const T = {
    en: { title: "PM Associate Prep", tm: "Practice for the CAPM® exam. CAPM® is a registered mark of the Project Management Institute, Inc. This app is independent and not affiliated with or endorsed by PMI.", sub: "450 practice questions with instant feedback and clear explanations, in English and Bahasa Melayu.",
      label: "Access code", ph: "PMAP-XXXX-XXXX", btn: "Unlock", busy: "Checking…", bad: "That code is not valid. Check it and try again.",
      once: "You only need to enter the code once on this device.", nosec: "This browser can't unlock the app. Please use an up-to-date Chrome, Edge or Safari.",
      install: "Install app", installIos: "To install: tap Share, then “Add to Home Screen”.",
      limit: "This code is already active on 3 devices. Contact the seller to reset it.",
      net: "You need an internet connection the first time you enter the code. Connect and try again.",
      err: "Something went wrong while activating. Please try again in a moment." },
    bm: { title: "PM Associate Prep", tm: "Latihan untuk peperiksaan CAPM®. CAPM® ialah tanda dagangan berdaftar Project Management Institute, Inc. App ini bebas dan tidak berkaitan dengan atau disahkan oleh PMI.", sub: "450 soalan latihan dengan maklum balas segera dan penerangan jelas, dalam Bahasa Inggeris dan Bahasa Melayu.",
      label: "Kod akses", ph: "PMAP-XXXX-XXXX", btn: "Buka", busy: "Menyemak…", bad: "Kod itu tidak sah. Semak dan cuba lagi.",
      once: "Anda hanya perlu masukkan kod sekali pada peranti ini.", nosec: "Pelayar ini tidak dapat membuka app. Sila guna Chrome, Edge atau Safari terkini.",
      install: "Pasang app", installIos: "Untuk pasang: tekan Share, kemudian “Add to Home Screen”.",
      limit: "Kod ini sudah aktif di 3 peranti. Hubungi penjual untuk reset.",
      net: "Anda perlu sambungan internet semasa kali pertama memasukkan kod. Sambung dan cuba lagi.",
      err: "Ada masalah semasa pengaktifan. Sila cuba lagi sebentar lagi." }
  };
  const t = (k) => T[lang][k];

  async function openData(raw) {
    const key = await subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    const pt = await subtle.decrypt({ name: "AES-GCM", iv: ub(window.CAPM_ENC.iv) }, key, ub(window.CAPM_ENC.ct));
    const data = JSON.parse(new TextDecoder().decode(pt));
    Object.keys(data).forEach((k) => { window[k] = data[k]; });
  }
  async function tryCode(code) {
    const n = new TextEncoder().encode(norm(code));
    const h = new Uint8Array(await subtle.digest("SHA-256", new TextEncoder().encode("capm:" + norm(code))));
    const base = await subtle.importKey("raw", n, "PBKDF2", false, ["deriveKey"]);
    for (const w of window.CAPM_KEYS) {
      if (w[0] !== h[0]) continue;
      const kek = await subtle.deriveKey({ name: "PBKDF2", salt: ub(w[1]), iterations: 150000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      try { return await subtle.decrypt({ name: "AES-GCM", iv: ub(w[2]) }, kek, ub(w[3])); } catch (e) { /* not this one */ }
    }
    return null;
  }
  // One random id per browser/app install; the server allows 3 ids per code.
  function deviceId() {
    let id = null; try { id = localStorage.getItem("capm_dev"); } catch (e) {}
    if (!id || !/^[a-f0-9]{32}$/.test(id)) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, "0")).join("");
      try { localStorage.setItem("capm_dev", id); } catch (e) {}
    }
    return id;
  }
  function deviceLabel() {
    const u = navigator.userAgent;
    const os = /android/i.test(u) ? "Android" : /iphone|ipad|ipod/i.test(u) ? "iPhone/iPad" : /windows/i.test(u) ? "Windows" : /mac os/i.test(u) ? "Mac" : /linux/i.test(u) ? "Linux" : "Other";
    const br = /edg\//i.test(u) ? "Edge" : /samsungbrowser/i.test(u) ? "Samsung" : /chrome|crios/i.test(u) ? "Chrome" : /firefox|fxios/i.test(u) ? "Firefox" : /safari/i.test(u) ? "Safari" : "Browser";
    return os + " " + br;
  }
  async function activateOnline(code) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch("/api/activate", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
        body: JSON.stringify({ code: norm(code), device: deviceId(), label: deviceLabel() }) });
      if (r.ok) return "ok";
      if (r.status === 409) return "limit";
      return "err";
    } catch (e) { return "net"; } finally { clearTimeout(to); }
  }
  function startApp() {
    const s = document.createElement("script"); s.src = "app.js"; document.body.appendChild(s);
    setupInstall();
  }
  function lockScreen(err) {
    $app.innerHTML =
      '<div class="hero" style="text-align:center;padding-top:48px">' +
      '<div class="row" style="justify-content:flex-end;margin:-24px 0 8px"><span class="badge" style="cursor:pointer" id="g-lang">' + (lang === "en" ? "BM" : "EN") + '</span></div>' +
      '<img src="icons/icon-192.png" alt="" width="88" height="88" style="border-radius:22px;box-shadow:0 6px 20px rgba(0,0,0,.25)">' +
      '<h1 style="margin-top:14px">' + t("title") + '</h1><p>' + t("sub") + '</p></div>' +
      '<form class="card" id="g-form" autocomplete="off">' +
      '<label for="g-code" style="font-weight:600">' + t("label") + '</label>' +
      '<input id="g-code" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="' + t("ph") + '" ' +
      'style="display:block;width:100%;margin:8px 0 12px;padding:14px;font:600 18px/1.2 Inter,system-ui,sans-serif;letter-spacing:1px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text)">' +
      (err ? '<p style="color:var(--bad);margin:0 0 12px">' + err + '</p>' : '') +
      '<button class="btn btn-primary" id="g-btn" type="submit">' + t("btn") + '</button>' +
      '<p class="muted small" style="margin:12px 0 0;text-align:center">' + t("once") + '</p></form>' +
      '<p class="muted small" style="margin:16px 8px 24px;text-align:center;font-size:11px;line-height:1.4">' + t("tm") + '</p>';
    document.getElementById("g-lang").onclick = () => { lang = lang === "en" ? "bm" : "en"; try { localStorage.setItem("capm_lang", lang); } catch (e) {} lockScreen(); };
    const inp = document.getElementById("g-code"); inp.focus();
    document.getElementById("g-form").onsubmit = async (e) => {
      e.preventDefault();
      if (!subtle) return lockScreen(t("nosec"));
      const btn = document.getElementById("g-btn"); btn.disabled = true; btn.textContent = t("busy");
      const raw = norm(inp.value).length >= 8 ? await tryCode(inp.value) : null;
      if (!raw) { lockScreen(t("bad")); document.getElementById("g-code").value = inp.value; return; }
      const act = await activateOnline(inp.value);
      if (act !== "ok") { lockScreen(t(act)); document.getElementById("g-code").value = inp.value; return; }
      try { localStorage.setItem(DK, b64(raw)); } catch (e2) {}
      await openData(raw); startApp();
    };
  }
  // install button (Android/desktop Chrome & Edge) and iOS hint
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; showInstall(); });
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
  let ready = false;
  function setupInstall() { ready = true; showInstall(); }
  function showInstall() {
    if (!ready || standalone() || document.getElementById("g-inst")) return;
    let closed = false; try { closed = localStorage.getItem("capm_inst_x") === "1"; } catch (e) {}
    if (closed) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!deferred && !ios) return;
    const L = (function () { try { return localStorage.getItem("capm_lang") || "en"; } catch (e) { return "en"; } })();
    const d = document.createElement("div"); d.id = "g-inst";
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:50;display:flex;gap:8px;align-items:center;background:var(--card);box-shadow:0 6px 24px rgba(20,20,60,.25);border-radius:99px;padding:6px 6px 6px 14px;max-width:92vw;font-size:14px";
    d.innerHTML = (deferred ? '<button id="g-ib" style="font-weight:700;color:var(--primary)">⤓ ' + T[L].install + '</button>' : '<span>' + T[L].installIos + '</span>') +
      '<button id="g-ix" aria-label="Close" style="width:32px;height:32px;border-radius:99px;background:var(--bg)">✕</button>';
    document.body.appendChild(d);
    document.getElementById("g-ix").onclick = () => { d.remove(); try { localStorage.setItem("capm_inst_x", "1"); } catch (e) {} };
    const ib = document.getElementById("g-ib");
    if (ib) ib.onclick = async () => { d.remove(); deferred.prompt(); await deferred.userChoice; deferred = null; };
  }
  window.addEventListener("appinstalled", () => { const d = document.getElementById("g-inst"); if (d) d.remove(); });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
  // boot
  (async function () {
    let saved = null; try { saved = localStorage.getItem(DK); } catch (e) {}
    if (saved && subtle) { try { await openData(ub(saved)); return startApp(); } catch (e) { try { localStorage.removeItem(DK); } catch (e2) {} } }
    lockScreen();
  })();
})();
