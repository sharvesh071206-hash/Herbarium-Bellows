(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  function drawTitleConservatory(ctx, state) {
    const { CANVAS_WIDTH: w, CANVAS_HEIGHT: h } = HB.CONSTANTS;
    const { colors } = HB.THEME;
    const t = state.time;

    ctx.clearRect(0, 0, w, h);

    // Deep botanical backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, "#193b2d");
    bg.addColorStop(0.55, "#0d2018");
    bg.addColorStop(1, colors.bgDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Arched glasshouse ribs
    ctx.save();
    ctx.strokeStyle = "rgba(176, 218, 192, 0.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const archX = 110 + i * 150;
      ctx.beginPath();
      ctx.moveTo(archX, h);
      ctx.quadraticCurveTo(w * 0.5, 42 + Math.abs(3 - i) * 14, w - archX, h);
      ctx.stroke();
    }

    // Horizontal glazing mullions
    for (let y = 110; y < h; y += 95) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w - 40, y);
      ctx.stroke();
    }
    ctx.restore();

    // Warm forge glow from central conservatory hearth silhouette
    const glowPulse = 0.24 + Math.sin(t * 1.6) * 0.04;
    const hearthGlow = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, 260);
    hearthGlow.addColorStop(0, `rgba(244, 168, 72, ${glowPulse})`);
    hearthGlow.addColorStop(1, "rgba(244, 168, 72, 0)");
    ctx.fillStyle = hearthGlow;
    ctx.fillRect(0, 0, w, h);

    // Botanical silhouettes along the sides
    ctx.save();
    ctx.fillStyle = "rgba(16, 40, 30, 0.85)";
    for (let i = 0; i < 9; i++) {
      const lx = 70 + i * 44;
      const ly = h - 30 - (i % 3) * 28;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 24, 52, -0.3 + (i % 2) * 0.25, 0, Math.PI * 2);
      ctx.fill();

      const rx = w - 70 - i * 44;
      ctx.beginPath();
      ctx.ellipse(rx, ly, 24, 52, 0.3 - (i % 2) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Pressed-flower motifs and soft glass sheen
    HB.THEME.drawPressedFlower(ctx, 130, 120, 26, 6, colors.brassBright, 0.25);
    HB.THEME.drawPressedFlower(ctx, w - 130, 120, 26, 6, colors.brassBright, 0.25);
    HB.THEME.drawPressedFlower(ctx, 180, h - 110, 20, 5, colors.forgeAmber, 0.28);
    HB.THEME.drawPressedFlower(ctx, w - 180, h - 110, 20, 5, colors.forgeAmber, 0.28);

    // Drifting ambient pollen motes
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 97 + t * 14) % (w - 80)) + 40;
      const my = ((i * 67 + Math.sin(t + i) * 18) % (h - 100)) + 50;
      ctx.fillStyle = i % 3 === 0 ? "rgba(243, 201, 122, 0.32)" : "rgba(180, 232, 200, 0.22)";
      ctx.beginPath();
      ctx.arc(mx, my, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    HB.THEME.drawGlassSheen(ctx, 18, 18, w - 36, h - 36);
  }

  HB.renderer = {
    render(ctx, state) {
      if (state.screen === "title") {
        drawTitleConservatory(ctx, state);
      } else {
        drawTitleConservatory(ctx, state);
      }
    }
  };
})(window);
