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

  function drawGameplayConservatory(ctx, state) {
    const { CANVAS_WIDTH: w, CANVAS_HEIGHT: h } = HB.CONSTANTS;
    const { colors } = HB.THEME;
    const mapX = 242;
    const mapY = 72;
    const mapW = w - mapX - 18;
    const mapH = h - mapY - 74;

    ctx.clearRect(0, 0, w, h);

    // Outer deep forest backdrop
    ctx.fillStyle = colors.bgDeep;
    ctx.fillRect(0, 0, w, h);

    // Conservatory floor
    const floorGrad = ctx.createRadialGradient(
      mapX + mapW * 0.5,
      mapY + mapH * 0.5,
      30,
      mapX + mapW * 0.5,
      mapY + mapH * 0.5,
      mapW * 0.7
    );
    floorGrad.addColorStop(0, "#153226");
    floorGrad.addColorStop(1, "#0b1b14");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(mapX, mapY, mapW, mapH);

    // Subtle botanical tile grid
    ctx.save();
    ctx.strokeStyle = "rgba(165, 210, 182, 0.06)";
    ctx.lineWidth = 1;
    for (let gx = mapX + 40; gx < mapX + mapW; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, mapY);
      ctx.lineTo(gx, mapY + mapH);
      ctx.stroke();
    }
    for (let gy = mapY + 40; gy < mapY + mapH; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(mapX, gy);
      ctx.lineTo(mapX + mapW, gy);
      ctx.stroke();
    }
    ctx.restore();

    // Central stone walkway
    const walkY = mapY + mapH * 0.5 - 32;
    const walkH = 64;
    ctx.save();
    ctx.fillStyle = "rgba(30, 54, 44, 0.88)";
    ctx.fillRect(mapX + 12, walkY, mapW - 24, walkH);
    ctx.strokeStyle = "rgba(213, 162, 83, 0.32)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mapX + 12, walkY, mapW - 24, walkH);

    // Walkway flagstones
    ctx.strokeStyle = "rgba(176, 218, 192, 0.12)";
    for (let sx = mapX + 48; sx < mapX + mapW - 24; sx += 56) {
      ctx.beginPath();
      ctx.moveTo(sx, walkY + 4);
      ctx.lineTo(sx, walkY + walkH - 4);
      ctx.stroke();
    }
    ctx.restore();

    // Perimeter botanical beds & machinery accents
    ctx.save();
    const planters = [
      { x: mapX + 46, y: mapY + 26 },
      { x: mapX + mapW - 46, y: mapY + 26 },
      { x: mapX + 46, y: mapY + mapH - 26 },
      { x: mapX + mapW - 46, y: mapY + mapH - 26 }
    ];
    planters.forEach((p, idx) => {
      ctx.fillStyle = "rgba(22, 54, 40, 0.9)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(213, 162, 83, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      HB.THEME.drawPressedFlower(ctx, p.x, p.y, 11, 5, idx % 2 === 0 ? colors.brassBright : colors.stableEmerald, 0.55);
    });
    ctx.restore();

    // Glasshouse frame & soft glass reflection overlay
    ctx.save();
    ctx.strokeStyle = "rgba(178, 218, 192, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(mapX, mapY, mapW, mapH);

    // Overhead glass roof mullions
    ctx.strokeStyle = "rgba(205, 238, 218, 0.08)";
    ctx.lineWidth = 1.5;
    for (let rx = mapX + 120; rx < mapX + mapW; rx += 160) {
      ctx.beginPath();
      ctx.moveTo(rx, mapY);
      ctx.lineTo(rx - 40, mapY + mapH);
      ctx.stroke();
    }
    ctx.restore();

    HB.THEME.drawGlassSheen(ctx, mapX, mapY, mapW, mapH);
  }

  HB.renderer = {
    render(ctx, state) {
      if (state.screen === "title") {
        drawTitleConservatory(ctx, state);
      } else {
        drawGameplayConservatory(ctx, state);
      }
    }
  };
})(window);
