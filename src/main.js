(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  let canvas = null;
  let ctx = null;
  let lastTimestamp = 0;

  function renderPlaceholder(context, state) {
    const { CANVAS_WIDTH: w, CANVAS_HEIGHT: h } = HB.CONSTANTS;
    const { colors } = HB.THEME;
    context.clearRect(0, 0, w, h);

    const bg = context.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, colors.glassMid);
    bg.addColorStop(1, colors.bgDeep);
    context.fillStyle = bg;
    context.fillRect(0, 0, w, h);

    HB.THEME.drawGlassSheen(context, 24, 24, w - 48, h - 48);

    context.strokeStyle = "rgba(178, 218, 192, 0.25)";
    context.lineWidth = 1.5;
    context.strokeRect(24, 24, w - 48, h - 48);

    HB.THEME.drawPressedFlower(context, 64, 64, 16, 5, colors.brassBright, 0.45);
    HB.THEME.drawPressedFlower(context, w - 64, 64, 16, 5, colors.brassBright, 0.45);
    HB.THEME.drawPressedFlower(context, 64, h - 64, 16, 5, colors.forgeAmber, 0.45);
    HB.THEME.drawPressedFlower(context, w - 64, h - 64, 16, 5, colors.forgeAmber, 0.45);

    context.fillStyle = colors.textPrimary;
    context.font = "600 30px 'Palatino Linotype', Georgia, serif";
    context.textAlign = "center";
    context.fillText("Herbarium Bellows", w / 2, h / 2 - 12);

    context.fillStyle = colors.textMuted;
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
