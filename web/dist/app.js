/* PM Associate Prep app: plain JavaScript, works offline, wrapped by Capacitor for Android. */
(function () {
  "use strict";
  const $app = document.getElementById("app");
  const SETS = window.CAPM_SETS;
  const TOPICS = window.CAPM_TOPICS;
  let lang = (function () { try { return localStorage.getItem("capm_lang") || "en"; } catch (e) { return "en"; } })();
  const STR = {
    en: { prep: "PM ASSOCIATE PREP", appTitle: "Mock Exam Trainer", tagline: "One question at a time. Instant feedback. A clear explanation after every answer.",
      cont: "Continue where you left off", practice: "Practice", exam: "Exam", answered: "answered", resume: "Resume",
      questions: "questions", allDomains: "All exam domains", best: "Best score", attempts: "Attempts", target: "Target",
      practiceD: "Feedback and explanation after every answer", examD: "3-hour timer, results and explanations at the end",
      shuffle: "Shuffle question order", start: "Start", startNew: "Start new attempt", locked: (p) => "Unlocks after " + p + " is approved", chooseSet: "Choose a set",
      recent: "Recent attempts", discard: "Tap again to discard your progress", tapOrder: "Tap the items in the correct order. Tap a placed item to remove it.",
      orderHere: "Your order appears here", choose: "Choose…", notAns: "Not answered", correct: "Correct", inRow: "in a row", notQuite: "Not quite",
      answer: "Answer", keyConcept: "Key concept", back: "Back", next: "Next", results: "Results", nextQ: "Next question", seeResults: "See results",
      check: "Check answer", saveNext: "Save & next", save: "Save", review: "Review", question: "Question", of: "of", flagged: "Flagged", flag: "Flag",
      selectN: (n) => "Select " + n, putOrder: "Put in order", matchEach: "Match each item", streakToast: (n) => n + " correct in a row!",
      allQ: "All questions", flaggedN: "flagged", submitExam: "Submit exam", unanswered: "unanswered", keepGoing: "Keep going",
      resultsL: "RESULTS", retryL: "RETRY", great: "Great work!", getting: "Getting there", keep: "Keep practising",
      above: "You're above the 70% target.", aim: "Aim for 70% or more before the real exam.", correctOf: (a, b) => a + " of " + b + " correct",
      time: "Time", skipped: "Skipped", bestStreak: "Best streak", byTopic: "Score by topic", lowFirst: "Revise the topics with the lowest bars first.",
      reviewWrong: (n) => "Review " + n + " wrong answers", reviewAll: "Review all answers", retryWrong: "Retry wrong ones only", home: "Home", general: "General" },
    bm: { prep: "PM ASSOCIATE PREP", appTitle: "Latihan Peperiksaan Contoh", tagline: "Satu soalan pada satu masa. Maklum balas segera. Penerangan jelas selepas setiap jawapan.",
      cont: "Sambung dari tempat terakhir", practice: "Latihan", exam: "Peperiksaan", answered: "dijawab", resume: "Sambung",
      questions: "soalan", allDomains: "Semua domain peperiksaan", best: "Skor terbaik", attempts: "Percubaan", target: "Sasaran",
      practiceD: "Maklum balas dan penerangan selepas setiap jawapan", examD: "Pemasa 3 jam, keputusan dan penerangan di akhir",
      shuffle: "Susun soalan secara rawak", start: "Mula", startNew: "Mula percubaan baharu", locked: (p) => "Dibuka selepas " + p + " diluluskan", chooseSet: "Pilih set",
      recent: "Percubaan terkini", discard: "Tekan sekali lagi untuk buang kemajuan anda", tapOrder: "Tekan item mengikut susunan yang betul. Tekan item yang telah diletak untuk membuangnya.",
      orderHere: "Susunan anda dipaparkan di sini", choose: "Pilih…", notAns: "Tidak dijawab", correct: "Betul", inRow: "berturut-turut", notQuite: "Belum tepat",
      answer: "Jawapan", keyConcept: "Konsep utama", back: "Kembali", next: "Seterusnya", results: "Keputusan", nextQ: "Soalan seterusnya", seeResults: "Lihat keputusan",
      check: "Semak jawapan", saveNext: "Simpan & seterusnya", save: "Simpan", review: "Semakan", question: "Soalan", of: "daripada", flagged: "Ditanda", flag: "Tanda",
      selectN: (n) => "Pilih " + n, putOrder: "Susun mengikut urutan", matchEach: "Padankan setiap item", streakToast: (n) => n + " betul berturut-turut!",
      allQ: "Semua soalan", flaggedN: "ditanda", submitExam: "Hantar peperiksaan", unanswered: "belum dijawab", keepGoing: "Teruskan",
      resultsL: "KEPUTUSAN", retryL: "ULANGAN", great: "Syabas!", getting: "Hampir sampai", keep: "Teruskan berlatih",
      above: "Anda melepasi sasaran 70%.", aim: "Sasarkan 70% atau lebih sebelum peperiksaan sebenar.", correctOf: (a, b) => a + " daripada " + b + " betul",
      time: "Masa", skipped: "Dilangkau", bestStreak: "Rentetan terbaik", byTopic: "Skor mengikut topik", lowFirst: "Ulang kaji topik dengan bar paling rendah dahulu.",
      reviewWrong: (n) => "Semak " + n + " jawapan salah", reviewAll: "Semak semua jawapan", retryWrong: "Ulang yang salah sahaja", home: "Utama", general: "Umum" }
  };
  const t = (k) => STR[lang][k];
  // question text in the chosen language (falls back to English)
  const tx = (q) => (lang === "bm" && q.bm ? Object.assign({}, q, q.bm) : q);
  function langToggle(cls) {
    return `<div class="lang ${cls || ""}" role="group" aria-label="Language"><button data-lang="en" class="${lang === "en" ? "on" : ""}">BI</button><button data-lang="bm" class="${lang === "bm" ? "on" : ""}">BM</button></div>`;
  }
  function bindLang(rerender) {
    $app.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => {
      if (lang === b.dataset.lang) return;
      lang = b.dataset.lang; document.documentElement.lang = lang === "bm" ? "ms" : "en";
      try { localStorage.setItem("capm_lang", lang); } catch (e) {}
      keepScroll(rerender);
    });
  }
  const IC = {
    clock: '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
    bulb: '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/></svg>',
    lock: '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    flag: '<svg class="ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 21V4h11l-2 4 2 4H5"/></svg>'
  };
  const EXAM_MINUTES = 180; // real exam: 150 questions in 3 hours
  const KEY = (s) => "capm_" + s;

  let S = null;          // current attempt
  let view = "home";     // home | quiz | results | review
  let pendingResp = null; // answer being built on the current screen
  let homeMode = "practice";
  let homeShuffle = false;
  let homeSet = (function () { try { return localStorage.getItem("capm_set") || ""; } catch (e) { return ""; } })();
  let timerId = null;

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = "ABCDEFGH";
  const load = (k, d) => { try { const v = localStorage.getItem(KEY(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(KEY(k), JSON.stringify(v)); } catch (e) {} };
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  function setData(id) { const s = SETS.find((x) => x.id === id); return window[s.var]; }
  function qById(id) { return setData(S.setId).find((q) => q.id === id); }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0"); }
  function topicName(k) { return TOPICS[lang][k] || t("general"); }

  /* ---------- grading ---------- */
  function isComplete(q, r) {
    if (r == null) return false;
    if (q.type === "single") return typeof r === "number";
    if (q.type === "multi") return r.length === q.answer.length;
    if (q.type === "order") return r.length === q.options.length;
    if (q.type === "match") return r.length === q.left.length && r.every((x) => x != null && x !== "");
    return false;
  }
  function grade(q, r) {
    if (q.type === "single") return r === q.answer[0];
    if (q.type === "multi") return r.length === q.answer.length && q.answer.every((a) => r.includes(a));
    return q.answer.every((a, i) => Number(r[i]) === a);
  }

  /* ---------- attempt lifecycle ---------- */
  function newAttempt(setId, mode, ids, shuffle) {
    let order = ids.slice();
    if (shuffle) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    S = { setId, mode, order, idx: 0, answers: {}, flags: {}, streak: 0, best: 0, elapsed: 0, done: false, retry: ids.length !== setData(setId).length };
    persist();
  }
  function persist() { if (S) save("attempt_" + S.setId, S); }
  function tick() {
    clearInterval(timerId);
    timerId = setInterval(() => {
      if (!S || S.done || view !== "quiz") return;
      S.elapsed += 1;
      const t = document.getElementById("timer");
      if (t) t.textContent = S.mode === "exam" ? fmtTime(EXAM_MINUTES * 60 - S.elapsed) : fmtTime(S.elapsed);
      if (S.mode === "exam" && S.elapsed >= EXAM_MINUTES * 60) finish();
      if (S.elapsed % 5 === 0) persist();
    }, 1000);
  }
  function score() {
    const ids = S.order; let ok = 0;
    ids.forEach((id) => { const a = S.answers[id]; if (a && a.correct) ok++; });
    return { ok, total: ids.length, answered: ids.filter((id) => S.answers[id]).length };
  }
  function finish() {
    S.done = true; persist();
    const sc = score();
    const pct = Math.round((sc.ok / sc.total) * 100);
    if (!S.retry) {
      const best = load("best_" + S.setId, null);
      if (!best || pct > best.pct) save("best_" + S.setId, { pct, date: new Date().toISOString().slice(0, 10) });
      const hist = load("history_" + S.setId, []); hist.unshift({ pct, mode: S.mode, date: new Date().toISOString().slice(0, 10) }); save("history_" + S.setId, hist.slice(0, 20));
    }
    view = "results"; render();
  }

  /* ---------- rendering ---------- */
  function render() {
    window.scrollTo(0, 0);
    if (view === "home") return renderHome();
    if (view === "quiz") return renderQuiz();
    if (view === "results") return renderResults();
    if (view === "review") return renderQuiz(true);
  }

  function renderHome() {
    const open = SETS.filter((s) => !s.locked);
    const set = open.find((s) => s.id === homeSet) || open[0];
    const data = setData(set.id);
    const att = load("attempt_" + set.id, null);
    const best = load("best_" + set.id, null);
    const hist = load("history_" + set.id, []);
    const resumable = att && !att.done;
    const done = resumable ? Object.keys(att.answers).length : 0;
    const modeName = (m) => (m === "exam" ? t("exam") : t("practice"));
    $app.innerHTML = `
      <div class="hero">
        <div class="row"><span class="badge grow-0">${t("prep")}</span><span class="grow"></span>${langToggle("on-dark")}</div>
        <h1 style="margin-top:12px">${t("appTitle")}</h1>
        <p>${t("tagline")}</p>
      </div>
      ${resumable ? `<div class="card"><div class="row"><div class="grow"><b>${t("cont")}</b><div class="muted small">${esc(set.name)} · ${modeName(att.mode)} · ${done}/${att.order.length} ${t("answered")}</div></div></div>
        <div class="bar"><i style="width:${(done / att.order.length) * 100}%"></i></div>
        <button class="btn btn-primary" style="margin-top:14px" data-act="resume">${t("resume")}</button></div>` : ""}
      ${open.length > 1 ? `<div class="setpick" role="tablist" aria-label="${t("chooseSet")}">${open.map((s) => `<button role="tab" data-set="${s.id}" class="${s.id === set.id ? "on" : ""}">${esc(s.name)}${load("best_" + s.id, null) ? `<small>${load("best_" + s.id, null).pct}%</small>` : ""}</button>`).join("")}</div>` : ""}
      <div class="card">
        <div class="row"><div class="grow"><h2 style="font-size:22px">${esc(set.name)}</h2><div class="muted small">${data.length} ${t("questions")} · ${t("allDomains")}</div></div></div>
        <div class="stats">
          <div class="stat"><b>${best ? best.pct + "%" : "–"}</b><span class="muted small">${t("best")}</span></div>
          <div class="stat"><b>${hist.length}</b><span class="muted small">${t("attempts")}</span></div>
          <div class="stat"><b>70%</b><span class="muted small">${t("target")}</span></div>
        </div>
        <div class="modes">
          <button class="mode ${homeMode === "practice" ? "sel" : ""}" data-mode="practice"><b>${t("practice")}</b><span>${t("practiceD")}</span></button>
          <button class="mode ${homeMode === "exam" ? "sel" : ""}" data-mode="exam"><b>${t("exam")}</b><span>${t("examD")}</span></button>
        </div>
        <label class="row small" style="margin-top:12px;gap:8px"><input type="checkbox" id="shuf" ${homeShuffle ? "checked" : ""}> ${t("shuffle")}</label>
        <button class="btn btn-primary" style="margin-top:14px" data-act="start">${resumable ? t("startNew") : t("start")}</button>
      </div>
      ${SETS.filter((s) => s.locked).map((s) => `<div class="card locked"><div class="row"><span class="lockic">${IC.lock}</span><div class="grow"><b>${esc(s.name)}</b><div class="muted small">${t("locked")(open[open.length - 1].name)}</div></div></div></div>`).join("")}
      ${hist.length ? `<div class="card"><b>${t("recent")}</b>${hist.slice(0, 5).map((h) => `<div class="row small" style="margin-top:8px"><span class="grow muted">${h.date} · ${modeName(h.mode)}</span><b style="color:${h.pct >= 70 ? "var(--ok)" : "var(--bad)"}">${h.pct}%</b></div>`).join("")}</div>` : ""}
    `;
    bindLang(renderHome);
    $app.querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => { homeMode = b.dataset.mode; renderHome(); });
    $app.querySelectorAll("[data-set]").forEach((b) => b.onclick = () => { homeSet = b.dataset.set; try { localStorage.setItem("capm_set", homeSet); } catch (e) {} keepScroll(renderHome); });
    $app.querySelector("#shuf").onchange = (e) => { homeShuffle = e.target.checked; };
    const go = $app.querySelector('[data-act="start"]');
    go.onclick = () => {
      if (resumable && !confirmInline(go)) return;
      newAttempt(set.id, homeMode, data.map((q) => q.id), homeShuffle); view = "quiz"; pendingResp = null; tick(); render();
    };
    const r = $app.querySelector('[data-act="resume"]');
    if (r) r.onclick = () => { S = att; view = "quiz"; pendingResp = null; tick(); render(); };
  }
  // two-tap confirm without browser dialogs
  function confirmInline(btn) {
    if (btn.dataset.armed) return true;
    btn.dataset.armed = "1"; btn.textContent = t("discard"); btn.classList.add("shake");
    setTimeout(() => { btn.classList.remove("shake"); }, 300);
    return false;
  }

  function renderQuiz(review) {
    const id = S.order[S.idx];
    const q = tx(qById(id));
    const rec = S.answers[id];
    const showFb = review || (S.mode === "practice" && rec);
    const resp = rec ? rec.resp : pendingResp;
    const sc = score();
    const n = S.idx + 1, total = S.order.length;
    const multiN = q.type === "multi" ? q.answer.length : 0;

    let body = "";
    if (q.type === "single" || q.type === "multi") {
      body = `<div class="opts">${q.options.map((o, i) => {
        let cls = "";
        const picked = q.type === "single" ? resp === i : (resp || []).includes(i);
        if (showFb) {
          const isAns = q.answer.includes(i);
          if (isAns && picked) cls = "correct"; else if (picked) cls = "wrong"; else if (isAns) cls = "correct missed";
        } else if (picked) cls = "sel";
        const mark = showFb ? (q.answer.includes(i) ? "✓" : picked ? "✗" : "") : "";
        return `<button class="opt ${cls}" data-i="${i}" ${showFb ? "disabled" : ""}><span class="k">${L[i]}</span><span>${esc(o)}</span><span class="mark">${mark}</span></button>`;
      }).join("")}</div>`;
    } else if (q.type === "order") {
      const seq = resp || [];
      body = `<div class="muted small" style="margin-top:12px">${t("tapOrder")}</div>
        <div class="seq">${seq.length ? seq.map((i, k) => `<button class="pill" data-rm="${k}" ${showFb ? "disabled" : ""}>${k + 1}. ${esc(q.options[i])}</button>`).join("") : `<span class="muted small">${t("orderHere")}</span>`}</div>
        <div class="opts">${q.options.map((o, i) => {
          const used = seq.includes(i);
          let cls = used ? "sel" : "";
          if (showFb) { const pos = seq.indexOf(i); cls = q.answer[pos] === i ? "correct" : "wrong"; }
          return `<button class="opt ${cls}" data-o="${i}" ${showFb || used ? "disabled" : ""}><span class="k">${used ? seq.indexOf(i) + 1 : "+"}</span><span>${esc(o)}</span>${showFb ? `<span class="mark">${q.answer.indexOf(i) + 1}</span>` : ""}</button>`;
        }).join("")}</div>`;
    } else if (q.type === "match") {
      const m = resp || q.left.map(() => "");
      body = `<div class="match">${q.left.map((l, i) => {
        let cls = "";
        if (showFb) cls = Number(m[i]) === q.answer[i] ? "correct" : "wrong";
        return `<div class="m ${cls}"><b>${esc(l)}</b>
          <select data-m="${i}" ${showFb ? "disabled" : ""}><option value="">${t("choose")}</option>${q.options.map((o, j) => `<option value="${j}" ${String(m[i]) === String(j) ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>
          ${showFb && Number(m[i]) !== q.answer[i] ? `<div class="small" style="color:var(--ok);margin-top:6px">✓ ${esc(q.options[q.answer[i]])}</div>` : ""}</div>`;
      }).join("")}</div>`;
    }

    let fb = "";
    if (showFb) {
      const ok = rec && rec.correct;
      const head = !rec ? `<div class="fb-head bad">○ ${t("notAns")}</div>` : ok ? `<div class="fb-head ok">✓ ${t("correct")}${!review && S.streak >= 3 ? ` · ${S.streak} ${t("inRow")}` : ""}</div>` : `<div class="fb-head bad">✗ ${t("notQuite")}</div>`;
      fb = `<div class="fb">${head}<div class="fb-body">
        <p class="ans">${t("answer")}: ${esc(answerText(q))}</p>
        <p>${esc(q.explanation)}</p>
        <div class="syl"><div class="tag">${IC.bulb} ${t("keyConcept")}</div><p>${esc(q.key)}</p></div>
      </div></div>`;
    }

    const canSubmit = isComplete(q, pendingResp);
    let dock;
    if (review) {
      dock = `<button class="btn btn-ghost" data-act="prev" ${S.idx === 0 ? "disabled" : ""}>‹ ${t("back")}</button>${S.idx < total - 1 ? `<button class="btn btn-primary" data-act="next">${t("next")} ›</button>` : `<button class="btn btn-primary" data-act="results">${t("results")}</button>`}`;
    } else if (S.mode === "practice") {
      dock = rec ? (S.idx < total - 1 ? `<button class="btn btn-primary" data-act="next">${t("nextQ")} ›</button>` : `<button class="btn btn-primary" data-act="finish">${t("seeResults")}</button>`)
        : `<button class="btn btn-primary" data-act="submit" ${canSubmit ? "" : "disabled"}>${t("check")}</button>`;
    } else {
      dock = `<button class="btn btn-ghost" data-act="prev" ${S.idx === 0 ? "disabled" : ""}>‹</button>` +
        `<button class="btn btn-primary" data-act="save" ${canSubmit || rec ? "" : "disabled"}>${S.idx < total - 1 ? t("saveNext") + " ›" : t("save")}</button>`;
    }

    const head = review ? `<b>${t("review")}</b>` : S.mode === "exam" ? `<span class="tm">${IC.clock} <b id="timer">${fmtTime(EXAM_MINUTES * 60 - S.elapsed)}</b></span>` : `<span class="tm">${IC.clock} <span id="timer">${fmtTime(S.elapsed)}</span></span>`;
    $app.innerHTML = `
      <div class="top">
        <div class="row">
          <button class="icon-btn" data-act="${review ? "results" : "home"}" aria-label="Back">✕</button>
          <div class="grow" style="text-align:center">${head}</div>
          ${S.mode === "exam" && !review ? `<button class="icon-btn" data-act="grid" aria-label="All questions">▦</button>` : review ? `<span style="width:40px"></span>` : `<span class="chip ok">✓ ${sc.ok}/${sc.answered}</span>`}
        </div>
        <div class="bar"><i style="width:${((review ? n : sc.answered) / total) * 100}%"></i></div>
      </div>
      <div class="row"><span class="qnum grow">${t("question")} ${n} ${t("of")} ${total}</span>
        ${S.mode === "exam" && !review ? `<button class="chip ${S.flags[id] ? "flagged" : ""}" data-act="flag">${IC.flag} ${S.flags[id] ? t("flagged") : t("flag")}</button>` : ""}${langToggle()}</div>
      <div class="qtext">${esc(q.question)}</div>
      ${q.image ? `<div class="fig"><img src="${q.image}" alt="${t("question")} ${n}"></div>` : ""}
      ${q.table ? `<div class="tbl"><table><thead><tr>${q.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${q.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      ${multiN ? `<span class="hint">${t("selectN")(multiN)}</span>` : ""}${q.type === "order" ? `<span class="hint">${t("putOrder")}</span>` : ""}${q.type === "match" ? `<span class="hint">${t("matchEach")}</span>` : ""}
      ${body}
      ${fb}
      <div class="dock"><div class="inner">${dock}</div></div>
    `;
    if (showFb && rec && !review) { const f = $app.querySelector(".fb-head"); f && f.classList.add(rec.correct ? "pop" : "shake"); }
    bindQuiz(q, review);
    bindLang(() => renderQuiz(review));
  }

  function answerText(q) {
    if (q.type === "single" || q.type === "multi") return q.answer.map((i) => L[i] + ". " + q.options[i]).join("  ·  ");
    if (q.type === "order") return q.answer.map((i, k) => k + 1 + ". " + q.options[i]).join("  →  ");
    return q.left.map((l, i) => l + " = " + q.options[q.answer[i]]).join("  ·  ");
  }

  function bindQuiz(q, review) {
    const id = q.id;
    const rec = S.answers[id];
    const editable = !review && !(S.mode === "practice" && rec);
    if (editable && pendingResp == null && rec) pendingResp = JSON.parse(JSON.stringify(rec.resp));
    if (editable) {
      $app.querySelectorAll("[data-i]").forEach((b) => b.onclick = () => {
        const i = Number(b.dataset.i);
        if (q.type === "single") pendingResp = i;
        else {
          const cur = pendingResp ? pendingResp.slice() : [];
          const k = cur.indexOf(i);
          if (k >= 0) cur.splice(k, 1); else { if (cur.length >= q.answer.length) cur.shift(); cur.push(i); }
          pendingResp = cur;
        }
        buzz(8); keepScroll(() => renderQuiz());
      });
      $app.querySelectorAll("[data-o]").forEach((b) => b.onclick = () => { pendingResp = (pendingResp || []).concat(Number(b.dataset.o)); buzz(8); keepScroll(() => renderQuiz()); });
      $app.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => { pendingResp.splice(Number(b.dataset.rm), 1); keepScroll(() => renderQuiz()); });
      $app.querySelectorAll("[data-m]").forEach((s) => s.onchange = () => { const m = pendingResp ? pendingResp.slice() : q.left.map(() => ""); m[Number(s.dataset.m)] = s.value === "" ? "" : Number(s.value); pendingResp = m; keepScroll(() => renderQuiz()); });
    }
    const act = (name, fn) => $app.querySelectorAll(`[data-act="${name}"]`).forEach((b) => b.onclick = fn);
    act("home", () => { persist(); view = "home"; render(); });
    act("results", () => { view = "results"; render(); });
    act("submit", () => {
      const correct = grade(q, pendingResp);
      S.answers[id] = { resp: pendingResp, correct };
      S.streak = correct ? S.streak + 1 : 0; S.best = Math.max(S.best, S.streak);
      pendingResp = null; persist(); buzz(correct ? 15 : [30, 40, 30]);
      if (correct && S.streak > 0 && S.streak % 5 === 0) toast(t("streakToast")(S.streak));
      keepScroll(() => renderQuiz());
      setTimeout(() => { const f = $app.querySelector(".fb"); f && f.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
    });
    act("save", () => {
      if (pendingResp != null && isComplete(q, pendingResp)) S.answers[id] = { resp: pendingResp, correct: grade(q, pendingResp) };
      pendingResp = null; persist();
      if (S.idx < S.order.length - 1) { S.idx++; render(); } else openGrid();
    });
    act("next", () => { pendingResp = null; S.idx = Math.min(S.idx + 1, S.order.length - 1); persist(); render(); });
    act("prev", () => { pendingResp = null; S.idx = Math.max(S.idx - 1, 0); persist(); render(); });
    act("finish", finish);
    act("flag", () => { S.flags[id] = !S.flags[id]; persist(); keepScroll(() => renderQuiz()); });
    act("grid", openGrid);
  }
  function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
  function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }

  function openGrid() {
    const sc = score();
    const bg = document.createElement("div"); bg.className = "sheet-bg";
    bg.innerHTML = `<div class="sheet"><div class="row"><b class="grow">${t("allQ")}</b><span class="muted small">${sc.answered}/${sc.total} ${t("answered")} · ${Object.values(S.flags).filter(Boolean).length} ${t("flaggedN")}</span></div>
      <div class="grid-nav">${S.order.map((id, k) => `<button data-go="${k}" class="${S.answers[id] ? "a" : ""} ${k === S.idx ? "cur" : ""} ${S.flags[id] ? "flag" : ""}">${k + 1}</button>`).join("")}</div>
      <button class="btn btn-primary" style="margin-top:16px" data-fin>${sc.answered < sc.total ? `${t("submitExam")} (${sc.total - sc.answered} ${t("unanswered")})` : t("submitExam")}</button>
      <button class="btn btn-ghost" style="margin-top:8px" data-close>${t("keepGoing")}</button></div>`;
    document.body.appendChild(bg);
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.querySelector("[data-close]").onclick = () => bg.remove();
    const fin = bg.querySelector("[data-fin]");
    fin.onclick = () => { if (sc.answered < sc.total && !confirmInline(fin)) return; bg.remove(); finish(); };
    bg.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => { bg.remove(); pendingResp = null; S.idx = Number(b.dataset.go); render(); });
  }

  function renderResults() {
    clearInterval(timerId);
    const sc = score();
    const pct = Math.round((sc.ok / sc.total) * 100);
    const pass = pct >= 70;
    const byL = {};
    S.order.forEach((id) => {
      const q = qById(id); const k = q.topic;
      byL[k] = byL[k] || { ok: 0, n: 0 }; byL[k].n++; if (S.answers[id] && S.answers[id].correct) byL[k].ok++;
    });
    const wrong = S.order.filter((id) => !(S.answers[id] && S.answers[id].correct));
    const C = 2 * Math.PI * 70;
    const col = pass ? "var(--ok)" : pct >= 50 ? "var(--warn)" : "var(--bad)";
    $app.innerHTML = `
      <div class="hero" style="text-align:center"><div class="row"><span class="grow"></span>${langToggle("on-dark")}</div><span class="badge">${(S.mode === "exam" ? t("exam") : t("practice")).toUpperCase()} · ${t("resultsL")}${S.retry ? " · " + t("retryL") : ""}</span>
        <h1 style="margin-top:8px">${pass ? t("great") : pct >= 50 ? t("getting") : t("keep")}</h1>
        <p>${pass ? t("above") : t("aim")}</p></div>
      <div class="card" style="text-align:center">
        <div class="ring"><svg width="170" height="170"><circle cx="85" cy="85" r="70" fill="none" stroke="var(--line)" stroke-width="14"/>
          <circle cx="85" cy="85" r="70" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" style="transition:stroke-dashoffset 1s"/></svg>
          <div class="val"><div><b>${pct}%</b><span class="muted small">${t("correctOf")(sc.ok, sc.total)}</span></div></div></div>
        <div class="stats"><div class="stat"><b>${fmtTime(S.elapsed)}</b><span class="muted small">${t("time")}</span></div>
          <div class="stat"><b>${sc.total - sc.answered}</b><span class="muted small">${t("skipped")}</span></div>
          <div class="stat"><b>${S.best}</b><span class="muted small">${t("bestStreak")}</span></div></div>
      </div>
      <div class="card"><b>${t("byTopic")}</b><p class="muted small" style="margin:4px 0 0">${t("lowFirst")}</p>
        ${Object.keys(byL).sort().map((k) => { const v = byL[k]; const p = Math.round((v.ok / v.n) * 100); const c = p >= 70 ? "var(--ok)" : p >= 50 ? "var(--warn)" : "var(--bad)";
          return `<div class="lrow"><div class="row"><span class="grow">${esc(topicName(k))}</span><b>${v.ok}/${v.n}</b></div><div class="lbar"><i style="width:${p}%;background:${c}"></i></div></div>`; }).join("")}
      </div>
      <div class="card">
        <button class="btn btn-primary" data-r="wrong" ${wrong.length ? "" : "disabled"}>${t("reviewWrong")(wrong.length)}</button>
        <button class="btn btn-ghost" style="margin-top:8px" data-r="all">${t("reviewAll")}</button>
        <button class="btn btn-ghost" style="margin-top:8px" data-r="retry" ${wrong.length ? "" : "disabled"}>${t("retryWrong")}</button>
        <button class="btn btn-ghost" style="margin-top:8px" data-r="home">${t("home")}</button>
      </div>`;
    const on = (k, fn) => { const b = $app.querySelector(`[data-r="${k}"]`); if (b) b.onclick = fn; };
    on("wrong", () => { S.reviewOrder = S.order; S.order = wrong; S.idx = 0; view = "review"; render(); restoreOrderOnExit(); });
    on("all", () => { S.idx = 0; view = "review"; render(); });
    on("retry", () => { newAttempt(S.setId, "practice", wrong, false); view = "quiz"; pendingResp = null; tick(); render(); });
    on("home", () => { view = "home"; render(); });
    bindLang(renderResults);
  }
  // when reviewing only wrong answers we temporarily narrow S.order; restore it when leaving review
  function restoreOrderOnExit() {
    const orig = S.reviewOrder;
    const back = () => { if (S.reviewOrder) { S.order = orig; delete S.reviewOrder; } };
    const oldRender = renderResults;
    renderResults = function () { back(); oldRender(); renderResults = oldRender; };
  }

  // Android hardware back button (Capacitor) and browser back
  const goHome = () => { if (S && view !== "results") persist(); clearInterval(timerId); view = "home"; render(); };
  const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (capApp) capApp.addListener("backButton", () => { if (view === "home") capApp.exitApp(); else goHome(); });

  document.documentElement.lang = lang === "bm" ? "ms" : "en";
  render();
})();
