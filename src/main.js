(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  let canvas = null;
  let ctx = null;
  let lastTimestamp = 0;

  function renderPlaceholder(context, state) {
    const { CANVAS_WIDTH: w, CANVAS_HEIGHT: h } = HB.CONSTANTS;
    context.clearRect(0, 0, w, h);
    context.fillStyle = "#0e1e18";
    context.fillRect(0, 0, w, h);

    context.fillStyle = "#d9e8dc";
    context.font = "600 28px Georgia, serif";
    context.textAlign = "center";
    context.fillText("Herbarium Bellows", w / 2, h / 2 - 12);

    context.fillStyle = "#94b5a0";
    context.font = "15px 'Segoe UI', system-ui, sans-serif";
    context.fillText(
      `Screen: ${state.screen} | Level 1 Unlocked | Level 2 ${state.progress.level1Completed ? "Unlocked" : "Locked"}`,
      w / 2,
      h / 2 + 22
    );
  }

  function tick(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    HB.state.time += dt;
    renderPlaceholder(ctx, HB.state);
    global.requestAnimationFrame(tick);
  }

  function init() {
    canvas = document.getElementById("game-canvas");
    if (!canvas) {
      return;
    }
    ctx = canvas.getContext("2d");
    global.requestAnimationFrame(tick);
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
