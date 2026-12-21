(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  function getSelectedBellows(state) {
    return state.bellows.find((b) => b.id === state.selectedBellowsId) || null;
  }

  function addNoise(state, amount) {
    if (state.sentries && state.sentries.length > 0) {
      state.hud.sentryAlert = Math.min(100, state.hud.sentryAlert + amount);
    }
  }

  const actions = {
    selectBellows(id) {
      const target = HB.state.bellows.find((b) => b.id === id);
      if (target) {
        HB.state.selectedBellowsId = target.id;
      }
    },

    rotateBellows(delta) {
      const b = getSelectedBellows(HB.state);
      if (!b || !b.directions.length) {
        return;
      }
      const len = b.directions.length;
      b.directionIndex = (b.directionIndex + delta + len) % len;
      b.currentTargetLabel = b.directions[b.directionIndex].label;
      addNoise(HB.state, 6);
      HB.state.feedbackEvents.push({
        type: "rotate",
        x: b.x,
        y: b.y,
        ttl: 0.45
      });
    },

    adjustPressure(delta) {
      const b = getSelectedBellows(HB.state);
      if (!b) {
        return;
      }
      b.pressure = Math.max(0, Math.min(100, b.pressure + delta));
      addNoise(HB.state, Math.abs(delta) * 0.45);
      HB.state.feedbackEvents.push({
        type: "pressure",
        x: b.x,
        y: b.y,
        ttl: 0.45
      });
    },

    pulseBellows() {
      const b = getSelectedBellows(HB.state);
      if (!b) {
        return;
      }
      b.pressure = Math.min(100, b.pressure + 12);
      b.pulseBoost = 0.35;
      addNoise(HB.state, 10);
      HB.state.feedbackEvents.push({
        type: "pulse",
        x: b.x,
        y: b.y,
        ttl: 0.55
      });
    }
  };

  function handleCanvasClick(event, canvas) {
    if (HB.state.screen !== "playing") {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = HB.CONSTANTS.CANVAS_WIDTH / rect.width;
    const scaleY = HB.CONSTANTS.CANVAS_HEIGHT / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    let clicked = null;
    HB.state.bellows.forEach((b) => {
      const dist = Math.hypot(x - b.x, y - b.y);
      if (dist <= 42) {
        clicked = b;
      }
    });

    if (clicked) {
      actions.selectBellows(clicked.id);
    }
  }

  function handleKeyDown(event) {
    if (HB.state.screen !== "playing") {
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "4") {
      const num = Number(key);
      const found = HB.state.bellows.find((b) => b.number === num);
      if (found) {
        actions.selectBellows(found.id);
      }
      return;
    }
    if (key === "q" || key === "a" || key === "arrowleft") {
      event.preventDefault();
      actions.rotateBellows(-1);
    } else if (key === "e" || key === "d" || key === "arrowright") {
      event.preventDefault();
      actions.rotateBellows(1);
    } else if (key === "w" || key === "arrowup") {
      event.preventDefault();
      actions.adjustPressure(10);
    } else if (key === "s" || key === "arrowdown") {
      event.preventDefault();
      actions.adjustPressure(-10);
    } else if (key === " ") {
      event.preventDefault();
      actions.pulseBellows();
    }
  }

  HB.actions = actions;
  HB.input = {
    init(canvas) {
      canvas.addEventListener("click", (e) => handleCanvasClick(e, canvas));
      global.addEventListener("keydown", handleKeyDown);
    }
  };
})(window);
