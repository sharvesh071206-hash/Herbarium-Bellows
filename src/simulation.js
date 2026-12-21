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

  function updateFeedbackEvents(state, dt) {
    state.feedbackEvents = state.feedbackEvents.filter((ev) => {
      ev.ttl -= dt;
      return ev.ttl > 0;
    });
  }

  function updateHearths(state, dt) {
    state.hearths.forEach((hearth) => {
      // Gradual ambient heat loss
      const cooling = (hearth.ambientCooling || 5) * 0.35;
      // Sum active airflow from connected paths
      let incomingHeat = 0;
      state.airPaths.forEach((path) => {
        if (path.toId === hearth.id) {
          incomingHeat += (path.activeFlow || 0) * 8.5;
        }
      });

      const delta = (incomingHeat - cooling) * dt;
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
      updateAirNetwork(state, dt);
      updateHearths(state, dt);
      updateSentries(state, dt);
      updateFeedbackEvents(state, dt);
    }
  };
})(window);
