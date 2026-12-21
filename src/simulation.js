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
      updateHearths(state, dt);
    }
  };
})(window);
