(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  function classifyHearth(hearth) {
    if (hearth.temp < hearth.minTemp) {
      return "cool";
    }
    if (hearth.temp > hearth.maxTemp) {
      return "hot";
    }
    return "stable";
  }

  function updateAirNetwork(state, dt) {
    state.bellows.forEach((b) => {
      if (b.pulseBoost && b.pulseBoost > 0) {
        b.pulseBoost = Math.max(0, b.pulseBoost - dt * 0.65);
      }
    });

    state.airPaths.forEach((path) => {
      const source = state.bellows.find((b) => b.id === path.fromId);
      if (!source) {
        path.activeFlow = 0;
        return;
      }
      const dir = source.directions[source.directionIndex];
      const isAligned = dir && dir.pathId === path.id;
      const contaminationFactor = 1 - Math.min(0.75, (path.contamination || 0) * 0.75);
      const targetFlow = isAligned
        ? ((source.pressure / 100) + (source.pulseBoost || 0)) * contaminationFactor
        : 0;

      const prevFlow = path.activeFlow || 0;
      path.activeFlow = prevFlow + (targetFlow - prevFlow) * Math.min(1, dt * 8);

      if (Math.abs(targetFlow - prevFlow) > 0.15) {
        const hearth = state.hearths.find((h) => h.id === path.toId);
        if (hearth) {
          hearth.pulse = 1;
        }
      }
    });
  }

  function updateSentries(state, dt) {
    if (!state.sentries || state.sentries.length === 0) {
      state.hud.sentryAlert = 0;
      state.hud.sentryState = "calm";
      return;
    }

    state.sentries.forEach((s) => {
      s.x += (s.dir || 1) * (s.speed || 58) * dt;
      if (s.x >= s.maxX) {
        s.x = s.maxX;
        s.dir = -1;
      } else if (s.x <= s.minX) {
        s.x = s.minX;
        s.dir = 1;
      }
    });

    // Decay alert when conservatory is quiet
    state.hud.sentryAlert = Math.max(0, state.hud.sentryAlert - 7.5 * dt);

    if (state.hud.sentryAlert >= 80) {
      state.hud.sentryState = "alert";
    } else if (state.hud.sentryAlert >= 45) {
      state.hud.sentryState = "suspicious";
    } else {
      state.hud.sentryState = "calm";
    }
  }

  function updateSpores(state, dt) {
    if (!state.spores || state.spores.length === 0) {
      state.airPaths.forEach((p) => {
        p.contamination = 0;
      });
      state.hud.sporeActivity = 0;
      return;
    }

    state.spores.forEach((sp) => {
      sp.phase = (sp.phase || 0) + (sp.speed || 0.45) * dt;
      sp.x = sp.baseX + Math.cos(sp.phase) * (sp.ampX || 120);
      sp.y = sp.baseY + Math.sin(sp.phase * (sp.yFreq || 1.3)) * (sp.ampY || 70);
    });

    let maxContam = 0;
    state.airPaths.forEach((path) => {
      const from = state.bellows.find((b) => b.id === path.fromId);
      const to = state.hearths.find((h) => h.id === path.toId);
      if (!from || !to) {
        return;
      }

      const cpX = (from.x + to.x) * 0.5;
      const cpY = (from.y + to.y) * 0.5 + (path.curveOffset || 0);
      let hit = false;

      for (let t = 0.25; t <= 0.75; t += 0.25) {
        const u = 1 - t;
        const px = u * u * from.x + 2 * u * t * cpX + t * t * to.x;
        const py = u * u * from.y + 2 * u * t * cpY + t * t * to.y;
        for (let i = 0; i < state.spores.length; i++) {
          const sp = state.spores[i];
          if (Math.hypot(px - sp.x, py - sp.y) <= (sp.radius || 58)) {
            hit = true;
            break;
          }
        }
        if (hit) {
          break;
        }
      }

      if (hit) {
        path.contamination = Math.min(1, (path.contamination || 0) + dt * 0.75);
      } else {
        path.contamination = Math.max(0, (path.contamination || 0) - dt * 0.3);
      }
      if (path.contamination > maxContam) {
        maxContam = path.contamination;
      }
    });

    state.hud.sporeActivity = Math.round(maxContam * 100);
  }

  function updateTutorial(state) {
    if (!state.tutorial || !state.tutorial.active || state.tutorial.completed) {
      return;
    }
    const b2 = state.bellows.find((b) => b.id === "B2");
    const h2 = state.hearths.find((h) => h.id === "H2");
    if (!b2 || !h2) {
      return;
    }

    const step = state.tutorial.stepIndex;
    if (step === 0 && state.selectedBellowsId === "B2") {
      state.tutorial.stepIndex = 1;
    } else if (step === 1 && b2.directions[b2.directionIndex]?.pathId === "P2") {
      state.tutorial.stepIndex = 2;
    } else if (step === 2 && b2.pressure >= 50) {
      state.tutorial.stepIndex = 3;
    } else if (step === 3 && h2.status === "stable") {
      state.tutorial.completed = true;
    }
  }

  function updateObjectiveProgress(state, dt) {
    if (!state.hearths || state.hearths.length === 0) {
      return;
    }
    const unsafeHearths = state.hearths.filter((h) => h.status !== "stable");

    if (unsafeHearths.length === 0) {
      state.hud.stabilityElapsed = Math.min(
        state.hud.stabilityRequiredSeconds,
        state.hud.stabilityElapsed + dt
      );
      state.hud.unsafeTimer = Math.max(0, state.hud.unsafeTimer - dt * 1.4);
      state.hud.stabilityProgress =
        (state.hud.stabilityElapsed / state.hud.stabilityRequiredSeconds) * 100;
      state.hud.statusMessage = `All hearths stable — holding (${Math.round(
        state.hud.stabilityProgress
      )}%)`;

      if (state.hud.stabilityElapsed >= state.hud.stabilityRequiredSeconds) {
        if (state.currentLevelId === 1) {
          state.progress.level1Completed = true;
        } else if (state.currentLevelId === 2) {
          state.progress.level2Completed = true;
        }
        HB.saveProgress(state.progress);
        state.screen = "win";
      }
    } else {
      state.hud.stabilityElapsed = Math.max(0, state.hud.stabilityElapsed - dt * 0.25);
      state.hud.stabilityProgress =
        (state.hud.stabilityElapsed / state.hud.stabilityRequiredSeconds) * 100;

      const focus = unsafeHearths[0];
      const action = focus.status === "cool" ? "too cool — add airflow" : "too hot — reduce pressure";
      state.hud.statusMessage = `${focus.label} is ${action} (${Math.round(focus.temp)}°C)`;

      const unsafeRate = state.tutorial && state.tutorial.active && !state.tutorial.completed ? 0.35 : 1;
      state.hud.unsafeTimer += dt * unsafeRate;
      if (state.hud.unsafeTimer >= state.hud.unsafeLimit) {
        state.loseReason = `${focus.label} remained outside its safe temperature range for too long.`;
        state.screen = "lose";
      }
    }

    if (state.screen === "playing" && state.hud.sentryAlert >= 100) {
      state.loseReason = "A patrolling sentry reached full alert from bellows noise.";
      state.screen = "lose";
    }
  }

  function updateFeedbackEvents(state, dt) {
    state.feedbackEvents = state.feedbackEvents.filter((ev) => {
      ev.ttl -= dt;
      return ev.ttl > 0;
    });
  }

  function updateHearths(state, dt) {
    const ambientTemp = 32;
    state.hearths.forEach((hearth) => {
      const cooling = (hearth.temp - ambientTemp) * (hearth.coolingRate || 0.065);
      let incomingHeat = 0;
      state.airPaths.forEach((path) => {
        if (path.toId === hearth.id) {
          incomingHeat += (path.activeFlow || 0) * 5.2;
        }
      });

      const delta = (incomingHeat - cooling) * dt;
      hearth.tempDelta = incomingHeat - cooling;
      hearth.temp = Math.max(25, Math.min(120, hearth.temp + delta));
      hearth.status = classifyHearth(hearth);
      hearth.pulse = Math.max(0, (hearth.pulse || 0) - dt * 2.5);
    });
  }

  HB.simulation = {
    update(state, dt) {
      if (state.screen !== "playing") {
        return;
      }
      updateSpores(state, dt);
      updateAirNetwork(state, dt);
      updateHearths(state, dt);
      updateSentries(state, dt);
      updateTutorial(state);
      updateObjectiveProgress(state, dt);
      updateFeedbackEvents(state, dt);
    }
  };
})(window);
