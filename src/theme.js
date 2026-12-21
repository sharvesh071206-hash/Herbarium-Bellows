(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  HB.THEME = {
    colors: {
      bgDeep: "#07110d",
      glassDark: "#0e1f18",
      glassMid: "#163126",
      glassLight: "#214637",
      glassReflection: "rgba(216, 244, 228, 0.12)",
      ironFrame: "#2c463b",
      brass: "#d5a253",
      brassBright: "#f3c97a",
      forgeAmber: "#ef9a3e",
      forgeGlow: "rgba(244, 168, 72, 0.34)",
      coolTeal: "#58b9d1",
      stableEmerald: "#64cf8c",
      hotCrimson: "#e85d5d",
      sporeViolet: "#b67ce8",
      textPrimary: "#ecf3ee",
      textMuted: "#98b6a3"
    },

    drawPressedFlower(ctx, x, y, radius, petalCount, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha === undefined ? 0.55 : alpha;
      ctx.fillStyle = color;
      for (let i = 0; i < petalCount; i++) {
        const angle = (Math.PI * 2 * i) / petalCount;
        ctx.save();
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(radius * 0.55, 0, radius * 0.45, radius * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#f3c97a";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawGlassSheen(ctx, x, y, w, h) {
      ctx.save();
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "rgba(215, 245, 228, 0.08)");
      grad.addColorStop(0.45, "rgba(215, 245, 228, 0.015)");
      grad.addColorStop(1, "rgba(243, 201, 122, 0.05)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
  };
})(window);
