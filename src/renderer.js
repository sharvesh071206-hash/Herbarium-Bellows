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

  function getPathControlPoint(from, to, path) {
    const midX = (from.x + to.x) * 0.5;
    const midY = (from.y + to.y) * 0.5 + (path.curveOffset || 0);
    return { x: midX, y: midY };
  }

  function evalQuad(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  function drawAirNetwork(ctx, state) {
    const { colors } = HB.THEME;
    state.airPaths.forEach((path) => {
      const from = state.bellows.find((b) => b.id === path.fromId);
      const to = state.hearths.find((h) => h.id === path.toId);
      if (!from || !to) {
        return;
      }

      const cp = getPathControlPoint(from, to, path);
      const isSelectedSource = from.id === state.selectedBellowsId;
      const flow = path.activeFlow || 0;
      const contam = path.contamination || 0;
      const isActive = flow > 0.02;

      ctx.save();
      // Outer glass conduit casing
      ctx.strokeStyle =
        contam > 0.2
          ? `rgba(182, 124, 232, ${0.3 + contam * 0.45})`
          : isSelectedSource
          ? "rgba(243, 201, 122, 0.42)"
          : "rgba(178, 218, 192, 0.2)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(cp.x, cp.y, to.x, to.y);
      ctx.stroke();

      // Inner conduit core
      ctx.strokeStyle =
        contam > 0.35
          ? `rgba(164, 104, 218, ${0.4 + contam * 0.45})`
          : isActive
          ? `rgba(239, 154, 62, ${0.32 + Math.min(0.55, flow * 0.55)})`
          : "rgba(14, 34, 26, 0.85)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(cp.x, cp.y, to.x, to.y);
      ctx.stroke();

      // Directional flow particles
      const count = isActive ? 5 : 2;
      const speed = (isActive ? 0.35 + flow * 0.7 : 0.08) * (1 - contam * 0.55);
      for (let i = 0; i < count; i++) {
        const t = ((state.time * speed + i / count) % 1);
        const pt = evalQuad(from, cp, to, t);
        const ptNext = evalQuad(from, cp, to, Math.min(1, t + 0.02));
        const angle = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x);

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);
        ctx.fillStyle =
          contam > 0.35
            ? colors.sporeViolet
            : isActive
            ? colors.brassBright
            : "rgba(178, 218, 192, 0.3)";
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(-4, -3.5);
        ctx.lineTo(-4, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (contam > 0.3) {
        const mid = evalQuad(from, cp, to, 0.5);
        ctx.fillStyle = "rgba(22, 12, 34, 0.85)";
        ctx.strokeStyle = colors.sporeViolet;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(mid.x - 28, mid.y - 10, 56, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e8d2ff";
        ctx.font = "700 9px 'Cascadia Mono', Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("CHOKED", mid.x, mid.y - 0.5);
      }
      ctx.restore();
    });
  }

  function drawHearths(ctx, state) {
    const { colors } = HB.THEME;
    state.hearths.forEach((h) => {
      const statusColor =
        h.status === "cool"
          ? colors.coolTeal
          : h.status === "hot"
          ? colors.hotCrimson
          : colors.stableEmerald;

      const glowAlpha =
        h.status === "hot"
          ? 0.45 + Math.sin(state.time * 7) * 0.14
          : h.status === "stable"
          ? 0.32 + Math.sin(state.time * 2.5) * 0.06
          : 0.22;

      ctx.save();
      ctx.translate(h.x, h.y);

      // Ambient furnace glow
      const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
      glow.addColorStop(0, statusColor);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = glowAlpha;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Forge hearth housing
      ctx.fillStyle = "#162a21";
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner crucible core
      ctx.fillStyle = statusColor;
      ctx.globalAlpha = 0.26;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Live temperature inside crucible
      ctx.fillStyle = colors.textPrimary;
      ctx.font = "700 15px 'Cascadia Mono', Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(h.temp)}°`, 0, 0);

      // Trend indicator (warming / cooling)
      if (Math.abs(h.tempDelta || 0) > 0.12) {
        const rising = h.tempDelta > 0;
        ctx.fillStyle = rising ? colors.forgeAmber : colors.coolTeal;
        ctx.font = "700 11px 'Segoe UI', sans-serif";
        ctx.fillText(rising ? "▲" : "▼", 24, -18);
      }

      // Airflow change pulse ring
      if ((h.pulse || 0) > 0.05) {
        ctx.strokeStyle = colors.brassBright;
        ctx.globalAlpha = h.pulse * 0.7;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 32 + (1 - h.pulse) * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Label & target range bar
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = colors.textPrimary;
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(h.label, 0, -40);

      const barW = 92;
      const barH = 7;
      const barX = -barW / 2;
      const barY = 39;

      ctx.fillStyle = "rgba(8, 18, 14, 0.85)";
      ctx.fillRect(barX, barY, barW, barH);

      // Safe zone highlight (mapped 25..120°C)
      const minFrac = Math.max(0, Math.min(1, (h.minTemp - 25) / 95));
      const maxFrac = Math.max(0, Math.min(1, (h.maxTemp - 25) / 95));
      ctx.fillStyle = "rgba(100, 207, 140, 0.42)";
      ctx.fillRect(barX + barW * minFrac, barY, barW * (maxFrac - minFrac), barH);

      // Current temp marker
      const curFrac = Math.max(0, Math.min(1, (h.temp - 25) / 95));
      ctx.fillStyle = statusColor;
      ctx.fillRect(barX + barW * curFrac - 2, barY - 2, 4, barH + 4);

      // Status text
      const stateLabel = h.status === "hot" ? "TOO HOT" : h.status === "cool" ? "COOL" : "STABLE";
      ctx.fillStyle = statusColor;
      ctx.font = "700 10px 'Cascadia Mono', Consolas, monospace";
      ctx.fillText(`${stateLabel} · ${h.minTemp}°-${h.maxTemp}°`, 0, 60);

      ctx.restore();
    });
  }

  function drawBellows(ctx, state) {
    const { colors } = HB.THEME;
    state.bellows.forEach((b) => {
      const isSelected = b.id === state.selectedBellowsId;
      const dir = b.directions[b.directionIndex] || { angle: 0, label: "Idle", pathId: null };
      const pulse = Math.sin(state.time * 3 + b.number) * 1.5;

      ctx.save();
      ctx.translate(b.x, b.y);

      // Selection halo
      if (isSelected) {
        ctx.strokeStyle = colors.brassBright;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 42 + pulse * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Pressure arc gauge
      ctx.strokeStyle = "rgba(178, 218, 192, 0.16)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 34, Math.PI * 0.75, Math.PI * 2.25);
      ctx.stroke();

      const pressureFrac = Math.max(0, Math.min(1, b.pressure / 100));
      ctx.strokeStyle = dir.pathId ? colors.forgeAmber : colors.coolTeal;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 34, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * pressureFrac);
      ctx.stroke();

      // Rotating brass nozzle
      ctx.save();
      ctx.rotate(dir.angle);
      ctx.fillStyle = "#8a6228";
      ctx.strokeStyle = colors.brassBright;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(14, -7, 26, 14, 4);
      ctx.fill();
      ctx.stroke();

      // Direction tip chevron
      ctx.fillStyle = dir.pathId ? colors.forgeAmber : "#7d9a89";
      ctx.beginPath();
      ctx.moveTo(45, 0);
      ctx.lineTo(36, -6);
      ctx.lineTo(36, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bellows octagonal brass & botanical body
      ctx.fillStyle = "#173327";
      ctx.strokeStyle = isSelected ? colors.brassBright : colors.brass;
      ctx.lineWidth = isSelected ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Accordion pleat rings
      ctx.strokeStyle = "rgba(243, 201, 122, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.stroke();

      // Pressed-flora emblem in center
      HB.THEME.drawPressedFlower(ctx, 0, 0, 13, 5, b.flowerColor || colors.brassBright, 0.85);

      // Number badge
      ctx.fillStyle = "#0b1a14";
      ctx.strokeStyle = colors.brass;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-20, -20, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colors.textPrimary;
      ctx.font = "700 11px 'Cascadia Mono', Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(b.number), -20, -19.5);

      // Label & pressure readout
      ctx.fillStyle = colors.textPrimary;
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(b.label, 0, 50);

      ctx.fillStyle = colors.brassBright;
      ctx.font = "700 11px 'Cascadia Mono', Consolas, monospace";
      ctx.fillText(`${Math.round(b.pressure)}% · ${dir.label}`, 0, 65);

      ctx.restore();
    });
  }

  function drawSentries(ctx, state) {
    const { colors } = HB.THEME;
    if (!state.sentries || state.sentries.length === 0) {
      return;
    }
    const alertState = state.hud.sentryState;
    const ringColor =
      alertState === "alert"
        ? colors.hotCrimson
        : alertState === "suspicious"
        ? colors.forgeAmber
        : "rgba(178, 218, 192, 0.25)";

    state.sentries.forEach((s) => {
      ctx.save();
      ctx.translate(s.x, s.y);

      // Acoustic listening radius
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = alertState === "calm" ? 1.2 : 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, s.hearingRadius || 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (alertState !== "calm") {
        const ripple = ((state.time * 1.4) % 1) * (s.hearingRadius || 120);
        ctx.strokeStyle = ringColor;
        ctx.globalAlpha = (1 - ripple / (s.hearingRadius || 120)) * 0.45;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, ripple, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Sentry automaton body
      ctx.fillStyle = "#20382e";
      ctx.strokeStyle = alertState === "alert" ? colors.hotCrimson : colors.brass;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Acoustic brass ear-fins
      const facing = s.dir >= 0 ? 1 : -1;
      ctx.fillStyle = colors.brassBright;
      ctx.beginPath();
      ctx.moveTo(facing * 12, -8);
      ctx.lineTo(facing * 24, 0);
      ctx.lineTo(facing * 12, 8);
      ctx.closePath();
      ctx.fill();

      // Lantern eye
      ctx.fillStyle = alertState === "alert" ? colors.hotCrimson : colors.forgeAmber;
      ctx.beginPath();
      ctx.arc(facing * 6, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Warning badge when suspicious or alert
      if (alertState !== "calm") {
        const badgeText = alertState === "alert" ? "!" : "?";
        ctx.fillStyle = alertState === "alert" ? colors.hotCrimson : colors.forgeAmber;
        ctx.beginPath();
        ctx.arc(0, -28, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#08120e";
        ctx.font = "800 13px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, 0, -27.5);
      }

      ctx.restore();
    });
  }

  function drawSpores(ctx, state) {
    const { colors } = HB.THEME;
    if (!state.spores || state.spores.length === 0) {
      return;
    }
    state.spores.forEach((sp, idx) => {
      const r = sp.radius || 58;
      ctx.save();
      ctx.translate(sp.x, sp.y);

      const cloud = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
      cloud.addColorStop(0, "rgba(182, 124, 232, 0.42)");
      cloud.addColorStop(0.65, "rgba(138, 86, 192, 0.2)");
      cloud.addColorStop(1, "rgba(138, 86, 192, 0)");
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const angle = state.time * 0.9 + idx + (i * Math.PI * 2) / 6;
        const dist = r * 0.45 + Math.sin(state.time * 2 + i) * 8;
        ctx.fillStyle = colors.sporeViolet;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * dist, Math.sin(angle) * dist, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawTutorialHighlight(ctx, state) {
    if (!state.tutorial || !state.tutorial.active || state.tutorial.completed) {
      return;
    }
    const step = state.tutorial.stepIndex;
    const target =
      step < 3
        ? state.bellows.find((b) => b.id === "B2")
        : state.hearths.find((h) => h.id === "H2");
    if (!target) {
      return;
    }
    const pulse = Math.sin(state.time * 5) * 5;
    ctx.save();
    ctx.strokeStyle = HB.THEME.colors.brassBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 48 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFeedbackEvents(ctx, state) {
    const { colors } = HB.THEME;
    state.feedbackEvents.forEach((ev) => {
      const progress = 1 - ev.ttl / 0.55;
      const radius = 26 + progress * 34;
      ctx.save();
      ctx.globalAlpha = Math.max(0, ev.ttl * 1.5);
      ctx.strokeStyle = ev.type === "pulse" ? colors.forgeAmber : colors.brassBright;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ev.x, ev.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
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
    drawAirNetwork(ctx, state);
    drawHearths(ctx, state);
    drawBellows(ctx, state);
    drawSpores(ctx, state);
    drawSentries(ctx, state);
    drawTutorialHighlight(ctx, state);
    drawFeedbackEvents(ctx, state);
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
