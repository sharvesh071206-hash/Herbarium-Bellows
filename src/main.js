(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  let canvas = null;
  let ctx = null;
  let lastTimestamp = 0;

  HB.startLevel = function startLevel(levelId) {
    HB.levels.load(levelId);
    HB.state.screen = "playing";
    HB.state.showControlsModal = false;
    if (HB.ui) {
      HB.ui.render(HB.state);
    }
  };

  function tick(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    HB.state.time += dt;
    if (HB.simulation) {
      HB.simulation.update(HB.state, dt);
    }
    HB.renderer.render(ctx, HB.state);
    HB.ui.render(HB.state);
    global.requestAnimationFrame(tick);
  }

  function init() {
    canvas = document.getElementById("game-canvas");
    if (!canvas) {
      return;
    }
    ctx = canvas.getContext("2d");
    HB.ui.init();
    if (HB.input) {
      HB.input.init(canvas);
    }
    global.requestAnimationFrame(tick);
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
