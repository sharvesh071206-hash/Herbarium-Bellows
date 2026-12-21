(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});
  let overlayEl = null;
  let lastRenderSignature = "";

  function getSignature(state) {
    return JSON.stringify({
      screen: state.screen,
      showControls: state.showControlsModal,
      l1: state.progress.level1Completed,
      l2: state.progress.level2Completed,
      lvl: state.currentLevelId,
      sel: state.selectedBellowsId,
      alert: Math.round(state.hud.sentryAlert),
      alertState: state.hud.sentryState,
      spore: Math.round(state.hud.sporeActivity),
      stab: Math.round(state.hud.stabilityProgress),
      statusMsg: state.hud.statusMessage,
      tutStep: state.tutorial ? `${state.tutorial.active}:${state.tutorial.stepIndex}:${state.tutorial.completed}` : "",
      hearths: state.hearths.map((h) => `${h.id}:${Math.round(h.temp)}:${h.status}`),
      bellows: state.bellows.map((b) => `${b.id}:${b.directionIndex}:${Math.round(b.pressure)}`)
    });
  }

  function renderTitleScreen(state) {
    const level2Unlocked = state.progress.level1Completed;
    return `
      <div class="title-screen">
        <div class="title-card glass-panel brass-panel">
          <div class="title-eyebrow">BOTANICAL FORGE STRATEGY</div>
          <h1 class="title-serif title-heading">Herbarium Bellows</h1>
          <p class="title-objective">
            Align pressed-flora bellows and regulate air pressure to keep every glasshouse hearth within its safe temperature range—without alerting patrolling sentries or letting drifting spores choke the conduits.
          </p>

          <div class="level-select-row">
            <div class="level-card glass-panel ${state.currentLevelId === 1 ? "selected" : ""}" data-select-level="1">
              <div class="level-badge">LEVEL 1 · AVAILABLE</div>
              <div class="level-name title-serif">Glasshouse Apothecary</div>
              <div class="level-desc">Guided tutorial. Learn bellows alignment, pressure, and hearth stability.</div>
            </div>
            <div class="level-card glass-panel ${level2Unlocked ? "" : "locked"} ${state.currentLevelId === 2 ? "selected" : ""}" data-select-level="2">
              <div class="level-badge">${level2Unlocked ? "LEVEL 2 · UNLOCKED" : "LEVEL 2 · LOCKED"}</div>
              <div class="level-name title-serif">Grand Iron &amp; Orchid Wing</div>
              <div class="level-desc">${level2Unlocked ? "Full conservatory with patrolling sentries and drifting spore clouds." : "Complete Level 1 to unlock the Grand Wing."}</div>
            </div>
          </div>

          <div class="title-actions">
            <button class="btn btn-amber" id="btn-play-game">Play Level ${state.currentLevelId}</button>
            <button class="btn" id="btn-open-controls">Controls</button>
          </div>
        </div>
        ${state.showControlsModal ? renderControlsModal() : ""}
      </div>
    `;
  }

  function renderControlsModal() {
    return `
      <div class="modal-backdrop" id="controls-backdrop">
        <div class="modal-card glass-panel brass-panel">
          <div class="modal-header">
            <h2 class="title-serif">Conservatory Controls</h2>
            <button class="btn" id="btn-close-controls">Close</button>
          </div>
          <ul class="controls-list">
            <li><span class="key-pill">Click Bellows</span> Select a pressed-flora bellows on the map</li>
            <li><span class="key-pill">Q / E</span> or <span class="key-pill">A / D</span> Rotate selected bellows direction</li>
            <li><span class="key-pill">W / S</span> or <span class="key-pill">Space</span> Adjust or pump air pressure</li>
            <li><span class="key-pill">1 - 4</span> Quick-select bellows by number</li>
            <li><span class="key-pill">Tip</span> Quiet pauses let sentry alert decay; watch spore cycles before pumping.</li>
          </ul>
        </div>
      </div>
    `;
  }

  function bindTitleEvents(state) {
    const playBtn = document.getElementById("btn-play-game");
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (HB.startLevel) {
          HB.startLevel(state.currentLevelId);
        } else {
          state.screen = "playing";
        }
      });
    }

    const controlsBtn = document.getElementById("btn-open-controls");
    if (controlsBtn) {
      controlsBtn.addEventListener("click", () => {
        state.showControlsModal = true;
      });
    }

    const closeBtn = document.getElementById("btn-close-controls");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        state.showControlsModal = false;
      });
    }

    const backdrop = document.getElementById("controls-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          state.showControlsModal = false;
        }
      });
    }

    overlayEl.querySelectorAll("[data-select-level]").forEach((el) => {
      el.addEventListener("click", () => {
        const lvl = Number(el.getAttribute("data-select-level"));
        if (lvl === 2 && !state.progress.level1Completed) {
          return;
        }
        state.currentLevelId = lvl;
      });
    });
  }

  function renderPlayScreen(state) {
    const selected = state.bellows.find((b) => b.id === state.selectedBellowsId) || null;
    const levelTitle = state.currentLevelId === 1 ? "Level 1 · Glasshouse Apothecary" : "Level 2 · Grand Iron & Orchid Wing";
    const hasSentries = state.sentries && state.sentries.length > 0;
    const hasSpores = state.spores && state.spores.length > 0;

    const hearthsHtml = state.hearths.length
      ? state.hearths
          .map((h) => {
            const pct = Math.max(0, Math.min(100, ((h.temp - 25) / 95) * 100));
            const minPct = Math.max(0, Math.min(100, ((h.minTemp - 25) / 95) * 100));
            const maxPct = Math.max(0, Math.min(100, ((h.maxTemp - 25) / 95) * 100));
            const statusText = h.status === "hot" ? "TOO HOT" : h.status === "cool" ? "COOL" : "STABLE";
            return `
          <div class="hearth-row status-${h.status || "stable"}">
            <div class="hearth-row-top">
              <span class="hearth-name">🔥 ${h.label}</span>
              <span class="mono-num hearth-temp">${Math.round(h.temp)}°C</span>
            </div>
            <div class="mini-temp-track">
              <div class="mini-temp-safe" style="left:${minPct}%;width:${maxPct - minPct}%"></div>
              <div class="mini-temp-marker" style="left:${pct}%"></div>
            </div>
            <div class="hearth-range">Target ${h.minTemp}°–${h.maxTemp}°C · <strong>${statusText}</strong></div>
          </div>`;
          })
          .join("")
      : `<div class="empty-hint">Conservatory hearths initializing...</div>`;

    const bellowsPills = state.bellows
      .map(
        (b) =>
          `<button class="bellows-chip ${b.id === state.selectedBellowsId ? "active" : ""}" data-select-bellows="${b.id}">#${b.number}</button>`
      )
      .join("");

    let warningBanner = "";
    if (state.hud.sentryState === "alert") {
      warningBanner = `<div class="hud-warning danger">⚠ Sentry Alert Critical! Pause bellows actions.</div>`;
    } else if (state.hud.sentryState === "suspicious") {
      warningBanner = `<div class="hud-warning warn">⚠ Sentry Listening — let noise settle.</div>`;
    } else if (state.hud.sporeActivity >= 35) {
      warningBanner = `<div class="hud-warning spore">✦ Spores Choking Conduit (${state.hud.sporeActivity}%)</div>`;
    }

    let tutorialHtml = "";
    if (state.tutorial && state.tutorial.active && !state.tutorial.completed) {
      const prompts = [
        "Step 1/4: Click <strong>#2 South Moss Bellows</strong> (or press <code>2</code>) to select it.",
        "Step 2/4: Rotate <strong>#2 Bellows</strong> (<code>Q</code> / <code>E</code>) to aim at <strong>Orchid Kiln</strong>.",
        "Step 3/4: Apply pressure (<code>W</code> or <code>Space</code>) to raise <strong>#2 Bellows</strong> to 50%+.",
        "Step 4/4: Watch <strong>Orchid Kiln</strong> warm into its target range (70°–86°C)!"
      ];
      tutorialHtml = `<div class="tutorial-banner glass-panel brass-panel">${prompts[state.tutorial.stepIndex] || ""}</div>`;
    }

    return `
      <div class="play-layout">
        ${tutorialHtml}
        <header class="top-bar glass-panel">
          <div class="top-left">
            <span class="level-pill">${levelTitle}</span>
            <div class="stability-group">
              <span class="hud-label">🌿 Stability</span>
              <div class="meter-track"><div class="meter-fill meter-emerald" style="width:${Math.min(100, Math.round(state.hud.stabilityProgress))}%"></div></div>
              <span class="mono-num hud-val">${Math.round(state.hud.stabilityProgress)}%</span>
            </div>
          </div>
          <div class="top-right">
            <div class="indicator-pill sentry-${state.hud.sentryState}">
              <span class="hud-label">👁 Sentry</span>
              <div class="meter-track small"><div class="meter-fill meter-amber" style="width:${Math.min(100, Math.round(state.hud.sentryAlert))}%"></div></div>
              <span class="mono-num hud-val">${hasSentries ? `${Math.round(state.hud.sentryAlert)}%` : "OFF"}</span>
            </div>
            <div class="indicator-pill spore-pill">
              <span class="hud-label">✦ Spores</span>
              <div class="meter-track small"><div class="meter-fill meter-violet" style="width:${Math.min(100, Math.round(state.hud.sporeActivity))}%"></div></div>
              <span class="mono-num hud-val">${hasSpores ? `${Math.round(state.hud.sporeActivity)}%` : "OFF"}</span>
            </div>
            <button class="btn btn-compact" id="btn-restart-top">Restart</button>
            <button class="btn btn-compact" id="btn-back-title">Title</button>
          </div>
        </header>

        <aside class="side-panel glass-panel brass-panel">
          <div class="panel-title title-serif">Hearths &amp; Bellows</div>
          ${state.hud.statusMessage ? `<div class="status-callout">${state.hud.statusMessage}</div>` : ""}
          ${warningBanner}
          <div class="panel-section">
            <div class="section-label">FORGE HEARTHS</div>
            <div class="hearth-list">${hearthsHtml}</div>
          </div>
          <div class="panel-section">
            <div class="section-label">BELLOWS CONTROL</div>
            <div class="bellows-chip-row">${bellowsPills}</div>
            ${
              selected
                ? `<div class="selected-box">
                    <div class="selected-name">#${selected.number} ${selected.label}</div>
                    <div class="selected-meta">Pressure: <span class="mono-num">${Math.round(selected.pressure)}%</span></div>
                    <div class="meter-track full"><div class="meter-fill meter-amber" style="width:${Math.round(selected.pressure)}%"></div></div>
                    <div class="selected-meta">Aim: <span class="mono-num">${selected.currentTargetLabel || "—"}</span></div>
                   </div>`
                : `<div class="empty-hint">Click a bellows on the conservatory map to inspect and adjust it.</div>`
            }
          </div>
        </aside>

        <footer class="bottom-bar glass-panel">
          <div class="controls-cluster">
            <button class="btn btn-compact" id="btn-rot-left" ${selected ? "" : "disabled"}>Rotate Left (Q)</button>
            <button class="btn btn-compact" id="btn-rot-right" ${selected ? "" : "disabled"}>Rotate Right (E)</button>
            <button class="btn btn-compact" id="btn-press-down" ${selected ? "" : "disabled"}>Pressure - (S)</button>
            <button class="btn btn-compact" id="btn-press-up" ${selected ? "" : "disabled"}>Pressure + (W)</button>
            <button class="btn btn-compact btn-amber" id="btn-pulse-air" ${selected ? "" : "disabled"}>Pump Air (Space)</button>
          </div>
          <div class="bottom-hint">Click bellows or press 1–4 to select · Space to pulse air</div>
        </footer>
      </div>
    `;
  }

  function renderEndScreen(state) {
    const isWin = state.screen === "win";
    const levelName = state.currentLevelId === 1 ? "Level 1 · Glasshouse Apothecary" : "Level 2 · Grand Iron & Orchid Wing";
    const showNext = isWin && state.currentLevelId === 1;

    return `
      <div class="end-screen">
        <div class="end-card glass-panel brass-panel">
          <div class="end-badge ${isWin ? "win" : "lose"}">${isWin ? "CONSERVATORY STABILIZED" : "CONSERVATORY BREACHED"}</div>
          <h2 class="title-serif end-heading">${isWin ? "Hearths Balanced" : "Regulation Failed"}</h2>
          <p class="end-subtitle">${levelName}</p>
          <p class="end-reason">
            ${
              isWin
                ? "Every forge hearth held steady within its safe botanical range. The pressed flora and glasshouse conduits are secure."
                : state.loseReason || "A conservatory threshold was exceeded."
            }
          </p>
          <div class="title-actions">
            ${showNext ? `<button class="btn btn-amber" id="btn-next-level">Play Level 2</button>` : ""}
            <button class="btn ${showNext ? "" : "btn-amber"}" id="btn-restart-end">Restart Level</button>
            <button class="btn" id="btn-title-end">Return to Title</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindEndEvents(state) {
    const nextBtn = document.getElementById("btn-next-level");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (HB.startLevel) {
          HB.startLevel(2);
        }
      });
    }
    const restartBtn = document.getElementById("btn-restart-end");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        if (HB.startLevel) {
          HB.startLevel(state.currentLevelId);
        }
      });
    }
    const titleBtn = document.getElementById("btn-title-end");
    if (titleBtn) {
      titleBtn.addEventListener("click", () => {
        state.screen = "title";
      });
    }
  }

  function bindPlayEvents(state) {
    const restartTop = document.getElementById("btn-restart-top");
    if (restartTop) {
      restartTop.addEventListener("click", () => {
        if (HB.startLevel) {
          HB.startLevel(state.currentLevelId);
        }
      });
    }
    const titleBtn = document.getElementById("btn-back-title");
    if (titleBtn) {
      titleBtn.addEventListener("click", () => {
        state.screen = "title";
      });
    }

    const bindAction = (id, fn) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", fn);
      }
    };

    bindAction("btn-rot-left", () => HB.actions && HB.actions.rotateBellows(-1));
    bindAction("btn-rot-right", () => HB.actions && HB.actions.rotateBellows(1));
    bindAction("btn-press-down", () => HB.actions && HB.actions.adjustPressure(-10));
    bindAction("btn-press-up", () => HB.actions && HB.actions.adjustPressure(10));
    bindAction("btn-pulse-air", () => HB.actions && HB.actions.pulseBellows());

    overlayEl.querySelectorAll("[data-select-bellows]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-select-bellows");
        if (HB.actions) {
          HB.actions.selectBellows(id);
        }
      });
    });
  }

  HB.ui = {
    init() {
      overlayEl = document.getElementById("ui-overlay");
      lastRenderSignature = "";
    },
    render(state) {
      if (!overlayEl) {
        return;
      }
      const sig = getSignature(state);
      if (sig === lastRenderSignature) {
        return;
      }
      lastRenderSignature = sig;

      if (state.screen === "title") {
        overlayEl.innerHTML = renderTitleScreen(state);
        bindTitleEvents(state);
      } else if (state.screen === "playing") {
        overlayEl.innerHTML = renderPlayScreen(state);
        bindPlayEvents(state);
      } else if (state.screen === "win" || state.screen === "lose") {
        overlayEl.innerHTML = renderEndScreen(state);
        bindEndEvents(state);
      } else {
        overlayEl.innerHTML = "";
      }
    }
  };
})(window);
