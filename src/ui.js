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
      lvl: state.currentLevelId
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
      } else {
        overlayEl.innerHTML = "";
      }
    }
  };
})(window);
