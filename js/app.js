/* =============================================================================
 * app.js — UI and session flow for the Metacognition daily trainer.
 *
 * A tiny hand-rolled view layer: each screen is a render function that writes
 * into #app and wires up its own listeners. No framework, no build step.
 * ========================================================================== */

(function () {
  const {
    THEMES, SESSION_PHASES, exerciseForDate, SCIENCE_NOTES,
    levelFor, milestoneFor, CELEBRATIONS, NUDGES,
  } = window.MC_DATA;
  const STORE = window.MC_STORE;
  const app = document.getElementById("app");

  /* Small helpers --------------------------------------------------------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmtTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const prettyDate = (dayStr) => {
    const [y, m, d] = dayStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    });
  };

  /* Build the full ordered phase list for today, injecting the rotating
   * exercise as the "Train" phase between Intend and Reflect. */
  function buildPhases() {
    const ex = exerciseForDate(new Date());
    const train = {
      id: "train",
      name: "Train",
      seconds: 240,
      heading: ex.title,
      intro: ex.intro,
      theme: ex.theme,
      exerciseId: ex.id,
      prompts: ex.prompts,
    };
    const phases = [];
    for (const p of SESSION_PHASES) {
      phases.push(p);
      if (p.id === "intend") phases.push(train);
    }
    return { phases, exercise: ex };
  }

  /* ---------------------------------------------------------------------- */
  /* HOME                                                                   */
  /* ---------------------------------------------------------------------- */
  function renderHome() {
    stopTimer();
    const today = STORE.getSession();
    const doneToday = !!(today && today.completedAt);
    const streak = STORE.currentStreak();
    const total = STORE.completedCount();
    const { exercise } = buildPhases();
    const theme = THEMES[exercise.theme];
    const level = levelFor(total);
    const milestone = milestoneFor(streak);

    app.innerHTML = `
      <section class="screen home">
        <header class="hero">
          <div class="hero-badge">10 minutes a day</div>
          <h1>Train your <span class="grad">metacognition</span></h1>
          <p class="hero-sub">A short daily loop to sharpen how you think — and turn that into
          motivation, determination, intention, communication, and courage.</p>
        </header>

        <div class="level-card">
          <div class="level-head">
            <div class="level-name"><span class="level-emoji">${level.emoji}</span> ${esc(level.title)}</div>
            ${milestone ? `<div class="milestone-badge" title="${esc(milestone.name)}">${milestone.emoji} ${streak}-day streak</div>` : ""}
          </div>
          <div class="level-bar"><div class="level-fill" style="width:${level.pct}%"></div></div>
          <div class="level-foot">${level.isMax
            ? "Top level reached — you legend. Keep the loop alive."
            : `${level.toNext} more ${level.toNext === 1 ? "session" : "sessions"} → <b>${esc(level.nextTitle)}</b>`}</div>
        </div>

        <div class="stat-row">
          <div class="stat">
            <div class="stat-num">${streak}</div>
            <div class="stat-label">day streak</div>
          </div>
          <div class="stat">
            <div class="stat-num">${total}</div>
            <div class="stat-label">sessions done</div>
          </div>
          <div class="stat">
            <div class="stat-num">${doneToday ? "✓" : "·"}</div>
            <div class="stat-label">${doneToday ? "done today" : "not yet today"}</div>
          </div>
        </div>

        <div class="today-card" style="--accent:${theme.color}">
          <div class="today-tag">Today &middot; ${esc(theme.label)}</div>
          <h2>${esc(exercise.title)}</h2>
          <p>${esc(exercise.intro)}</p>
          <button class="btn primary big" id="startBtn">
            ${doneToday ? "Do it again" : "Begin today's session"}
          </button>
          ${doneToday ? `<p class="note">You've completed today's loop. Coming back is always welcome.</p>` : ""}
        </div>

        <nav class="home-nav">
          <button class="btn ghost" id="journalBtn">📓 Journal</button>
          <button class="btn ghost" id="aboutBtn">💡 The idea</button>
        </nav>
      </section>`;

    document.getElementById("startBtn").onclick = startSession;
    document.getElementById("journalBtn").onclick = renderJournal;
    document.getElementById("aboutBtn").onclick = renderAbout;
  }

  /* ---------------------------------------------------------------------- */
  /* SESSION                                                                */
  /* ---------------------------------------------------------------------- */
  let session = null;   // { phases, exercise, index, answers }
  let timer = null;     // { remaining, intervalId, running }

  function startSession() {
    const { phases, exercise } = buildPhases();
    // Resume any partial answers already saved today.
    const saved = STORE.getSession();
    session = {
      phases,
      exercise,
      index: 0,
      answers: (saved && saved.answers) || {},
      startedAt: Date.now(),
    };
    renderPhase();
  }

  function renderPhase() {
    stopTimer();
    const phase = session.phases[session.index];
    const total = session.phases.length;
    const pct = ((session.index) / total) * 100;
    const accent = phase.theme ? THEMES[phase.theme].color : "var(--brand)";

    const dots = session.phases
      .map((p, i) => `<span class="dot ${i === session.index ? "on" : ""} ${i < session.index ? "past" : ""}"></span>`)
      .join("");

    app.innerHTML = `
      <section class="screen phase" style="--accent:${accent}">
        <div class="phase-top">
          <button class="link-btn" id="exitBtn">‹ Exit</button>
          <div class="phase-name">${esc(phase.name)}</div>
          <div class="timer" id="timer">${fmtTime(phase.seconds)}</div>
        </div>

        <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
        <div class="dots">${dots}</div>

        <div class="phase-body">
          <h2>${esc(phase.heading)}</h2>
          <p class="phase-intro">${esc(phase.intro)}</p>
          <form id="phaseForm" class="prompts">
            ${phase.prompts.map((pr) => renderPrompt(phase, pr)).join("")}
          </form>
        </div>

        <div class="phase-actions">
          ${session.index > 0 ? `<button class="btn ghost" id="backBtn">Back</button>` : `<span></span>`}
          <button class="btn primary" id="nextBtn">
            ${session.index === total - 1 ? "Finish session" : "Continue"}
          </button>
        </div>
      </section>`;

    // Restore any saved values into the fields.
    for (const pr of phase.prompts) {
      const stored = session.answers[`${phase.id}.${pr.key}`];
      if (stored == null) continue;
      const el = document.querySelector(`[data-field="${phase.id}.${pr.key}"]`);
      if (!el) continue;
      if (pr.type === "scale") {
        const btn = el.querySelector(`[data-val="${stored}"]`);
        if (btn) btn.classList.add("sel");
      } else {
        el.value = stored;
      }
    }

    wireScaleButtons();
    document.getElementById("exitBtn").onclick = () => { saveAnswers(); renderHome(); };
    document.getElementById("nextBtn").onclick = onNext;
    const back = document.getElementById("backBtn");
    if (back) back.onclick = () => { saveAnswers(); session.index--; renderPhase(); };

    autoGrowTextareas();
    startTimer(phase.seconds);
  }

  function renderPrompt(phase, pr) {
    const field = `${phase.id}.${pr.key}`;
    if (pr.type === "scale") {
      return `
        <div class="prompt">
          <label>${esc(pr.label)}</label>
          <div class="scale" data-field="${field}">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="scale-btn" data-val="${n}">${n}</button>`).join("")}
          </div>
        </div>`;
    }
    if (pr.type === "line") {
      return `
        <div class="prompt">
          <label>${esc(pr.label)}</label>
          <input type="text" class="line" data-field="${field}" placeholder="${esc(pr.placeholder || "")}" />
        </div>`;
    }
    return `
      <div class="prompt">
        <label>${esc(pr.label)}</label>
        <textarea class="text" rows="3" data-field="${field}" placeholder="${esc(pr.placeholder || "")}"></textarea>
      </div>`;
  }

  function wireScaleButtons() {
    document.querySelectorAll(".scale").forEach((scale) => {
      scale.querySelectorAll(".scale-btn").forEach((btn) => {
        btn.onclick = () => {
          scale.querySelectorAll(".scale-btn").forEach((b) => b.classList.remove("sel"));
          btn.classList.add("sel");
        };
      });
    });
  }

  function autoGrowTextareas() {
    document.querySelectorAll("textarea.text").forEach((ta) => {
      const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; };
      ta.addEventListener("input", grow);
      grow();
    });
  }

  /* Pull current field values into session.answers and persist. */
  function saveAnswers() {
    if (!session) return;
    document.querySelectorAll("[data-field]").forEach((el) => {
      const field = el.getAttribute("data-field");
      if (el.classList.contains("scale")) {
        const sel = el.querySelector(".scale-btn.sel");
        if (sel) session.answers[field] = Number(sel.getAttribute("data-val"));
      } else {
        const v = el.value.trim();
        if (v) session.answers[field] = v;
        else delete session.answers[field];
      }
    });
    STORE.upsertSession({
      answers: session.answers,
      theme: session.exercise.theme,
      exerciseId: session.exercise.id,
      exerciseTitle: session.exercise.title,
    });
  }

  function onNext() {
    saveAnswers();
    if (session.index === session.phases.length - 1) {
      finishSession();
      return;
    }
    session.index++;
    renderPhase();
    nudge();
  }

  function finishSession() {
    stopTimer();
    const wasComplete = !!(STORE.getSession() && STORE.getSession().completedAt);
    const levelBefore = levelFor(STORE.completedCount());
    STORE.upsertSession({
      answers: session.answers,
      theme: session.exercise.theme,
      exerciseId: session.exercise.id,
      exerciseTitle: session.exercise.title,
      completedAt: Date.now(),
    });
    const levelAfter = levelFor(STORE.completedCount());
    const leveledUp = !wasComplete && levelAfter.index > levelBefore.index;
    renderComplete(leveledUp ? levelAfter : null);
  }

  function renderComplete(leveledUp) {
    const streak = STORE.currentStreak();
    const total = STORE.completedCount();
    const takeaway = session.answers["seal.takeaway"];
    const cheer = CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)];
    app.innerHTML = `
      <section class="screen complete">
        <div class="check">✓</div>
        <h1>Loop closed.</h1>
        <p class="complete-sub">${esc(cheer)}</p>
        ${leveledUp ? `<div class="levelup">${leveledUp.emoji} New level: <b>${esc(leveledUp.title)}</b></div>` : ""}
        ${takeaway ? `<blockquote class="takeaway">${esc(takeaway)}</blockquote>` : ""}
        <div class="stat-row tight">
          <div class="stat"><div class="stat-num">${streak}</div><div class="stat-label">day streak</div></div>
          <div class="stat"><div class="stat-num">${total}</div><div class="stat-label">total</div></div>
        </div>
        <div class="phase-actions center">
          <button class="btn ghost" id="journalBtn">Read journal</button>
          <button class="btn primary" id="homeBtn">Done</button>
        </div>
      </section>`;
    document.getElementById("homeBtn").onclick = renderHome;
    document.getElementById("journalBtn").onclick = renderJournal;
    confetti();
    session = null;
  }

  /* ---------------------------------------------------------------------- */
  /* CONFETTI — tiny dependency-free burst on completion.                   */
  /* ---------------------------------------------------------------------- */
  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = document.createElement("canvas");
    cv.className = "confetti-canvas";
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const colors = Object.values(THEMES).map((t) => t.color);
    const N = 130;
    const parts = Array.from({ length: N }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 60 * dpr,
      y: H * 0.32,
      vx: (Math.random() - 0.5) * 14 * dpr,
      vy: (Math.random() * -10 - 4) * dpr,
      g: (0.28 + Math.random() * 0.2) * dpr,
      s: (5 + Math.random() * 6) * dpr,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[(Math.random() * colors.length) | 0],
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      let alive = false;
      for (const p of parts) {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vx *= 0.99;
        if (p.y < H + 40 * dpr) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - frame / 130);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
        ctx.restore();
      }
      frame++;
      if (alive && frame < 140) requestAnimationFrame(tick);
      else cv.remove();
    })();
  }

  /* A fleeting toast of encouragement when advancing a phase. */
  function nudge() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = document.createElement("div");
    t.className = "nudge-toast";
    t.textContent = NUDGES[Math.floor(Math.random() * NUDGES.length)];
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 1100);
  }

  /* ---------------------------------------------------------------------- */
  /* TIMER                                                                  */
  /* ---------------------------------------------------------------------- */
  function startTimer(seconds) {
    timer = { remaining: seconds, running: true };
    const el = document.getElementById("timer");
    timer.intervalId = setInterval(() => {
      if (!timer.running) return;
      timer.remaining = Math.max(0, timer.remaining - 1);
      if (el) {
        el.textContent = fmtTime(timer.remaining);
        if (timer.remaining === 0) el.classList.add("done");
      }
      if (timer.remaining === 0) timer.running = false;
    }, 1000);
    if (el) el.onclick = () => { // tap timer to pause/resume
      timer.running = !timer.running;
      el.classList.toggle("paused", !timer.running);
    };
  }

  function stopTimer() {
    if (timer && timer.intervalId) clearInterval(timer.intervalId);
    timer = null;
  }

  /* ---------------------------------------------------------------------- */
  /* JOURNAL                                                                */
  /* ---------------------------------------------------------------------- */
  function renderJournal() {
    stopTimer();
    const sessions = STORE.allSessions().filter((s) => s.answers && Object.keys(s.answers).length);
    app.innerHTML = `
      <section class="screen journal">
        <div class="sub-top">
          <button class="link-btn" id="homeBtn">‹ Home</button>
          <h2>Journal</h2>
          <button class="link-btn" id="exportBtn">Export</button>
        </div>
        ${sessions.length === 0
          ? `<div class="empty">No entries yet. Your reflections will gather here, day by day.</div>`
          : sessions.map(renderJournalCard).join("")}
      </section>`;
    document.getElementById("homeBtn").onclick = renderHome;
    document.getElementById("exportBtn").onclick = exportData;
    document.querySelectorAll("[data-toggle]").forEach((h) => {
      h.onclick = () => {
        const body = document.querySelector(`[data-body="${h.getAttribute("data-toggle")}"]`);
        if (body) body.classList.toggle("open");
      };
    });
  }

  function renderJournalCard(s) {
    const theme = THEMES[s.theme] || THEMES.core;
    const clarity = s.answers["seal.clarity"];
    const courage = s.answers["seal.courage"];
    const lines = Object.entries(s.answers)
      .filter(([k]) => !["seal.clarity", "seal.courage"].includes(k))
      .map(([k, v]) => `<div class="j-line"><span class="j-val">${esc(v)}</span></div>`)
      .join("");
    return `
      <article class="j-card" style="--accent:${theme.color}">
        <header data-toggle="${esc(s.day)}">
          <div>
            <div class="j-date">${esc(prettyDate(s.day))}</div>
            <div class="j-meta">${esc(theme.label)}${s.exerciseTitle ? " · " + esc(s.exerciseTitle) : ""}${s.completedAt ? "" : " · in progress"}</div>
          </div>
          <div class="j-scores">
            ${clarity ? `<span title="clarity">🧠 ${clarity}</span>` : ""}
            ${courage ? `<span title="readiness">🔥 ${courage}</span>` : ""}
          </div>
        </header>
        <div class="j-body" data-body="${esc(s.day)}">${lines || `<div class="j-line muted">No notes saved.</div>`}</div>
      </article>`;
  }

  function exportData() {
    const blob = new Blob([STORE.exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `metacognition-journal-${STORE.dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ---------------------------------------------------------------------- */
  /* ABOUT                                                                  */
  /* ---------------------------------------------------------------------- */
  function renderAbout() {
    stopTimer();
    app.innerHTML = `
      <section class="screen about">
        <div class="sub-top">
          <button class="link-btn" id="homeBtn">‹ Home</button>
          <h2>The idea</h2>
          <span></span>
        </div>
        <div class="about-body">
          <p class="lead">Metacognition is thinking about your thinking — and steering it. It's
          a trainable skill, and strengthening it tends to ripple out into motivation,
          determination, clearer intention, better communication, and courage.</p>

          <h3>Every session is one turn of a loop</h3>
          <div class="loop">
            <div class="loop-step"><b>Arrive</b><span>notice your mind</span></div>
            <div class="loop-arrow">→</div>
            <div class="loop-step"><b>Intend</b><span>plan the day</span></div>
            <div class="loop-arrow">→</div>
            <div class="loop-step"><b>Train</b><span>a skill rep</span></div>
            <div class="loop-arrow">→</div>
            <div class="loop-step"><b>Reflect</b><span>monitor & evaluate</span></div>
            <div class="loop-arrow">→</div>
            <div class="loop-step"><b>Seal</b><span>commit</span></div>
          </div>

          <h3>What the research suggests</h3>
          <ul class="notes">
            ${SCIENCE_NOTES.map((n) => `<li>${esc(n)}</li>`).join("")}
          </ul>

          <h3>Your data is yours</h3>
          <p>Everything you write stays in this browser, on this device. Nothing is uploaded.
          You can export it any time from the Journal, and clear it below.</p>
          <button class="btn danger" id="clearBtn">Erase all my data</button>
        </div>
      </section>`;
    document.getElementById("homeBtn").onclick = renderHome;
    document.getElementById("clearBtn").onclick = () => {
      if (confirm("Permanently erase every saved session from this device?")) {
        STORE.clearAll();
        renderHome();
      }
    };
  }

  /* Boot ----------------------------------------------------------------- */
  renderHome();
})();
