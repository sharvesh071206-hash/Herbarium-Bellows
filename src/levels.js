(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  const LEVEL_DEFS = {
    1: {
      id: 1,
      name: "Glasshouse Apothecary",
      stabilityRequiredSeconds: 10,
      unsafeLimit: 24,
      bellows: [
        {
          id: "B1",
          label: "West Fern Bellows",
          number: 1,
          x: 350,
          y: 210,
          pressure: 55,
          directionIndex: 0,
          directions: [
            { label: "North Hearth", angle: -0.15, pathId: "P1" },
            { label: "Vented (Idle)", angle: Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#f3c97a"
        },
        {
          id: "B2",
          label: "South Moss Bellows",
          number: 2,
          x: 350,
          y: 435,
          pressure: 35,
          directionIndex: 1,
          directions: [
            { label: "South Hearth", angle: 0.12, pathId: "P2" },
            { label: "Vented (Idle)", angle: -Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#64cf8c"
        }
      ],
      hearths: [
        {
          id: "H1",
          label: "Amber Crucible",
          x: 920,
          y: 195,
          temp: 64,
          minTemp: 68,
          maxTemp: 84,
          ambientCooling: 5.5,
          status: "cool",
          pulse: 0
        },
        {
          id: "H2",
          label: "Orchid Kiln",
          x: 920,
          y: 445,
          temp: 58,
          minTemp: 70,
          maxTemp: 86,
          ambientCooling: 6.0,
          status: "cool",
          pulse: 0
        }
      ],
      airPaths: [
        { id: "P1", fromId: "B1", toId: "H1", contamination: 0, activeFlow: 0.55 },
        { id: "P2", fromId: "B2", toId: "H2", contamination: 0, activeFlow: 0 }
      ],
      sentries: [],
      spores: []
    },
    2: {
      id: 2,
      name: "Grand Iron & Orchid Wing",
      stabilityRequiredSeconds: 14,
      unsafeLimit: 18,
      bellows: [],
      hearths: [],
      airPaths: [],
      sentries: [],
      spores: []
    }
  };

  HB.levels = {
    load(levelId) {
      const def = LEVEL_DEFS[levelId] || LEVEL_DEFS[1];
      const state = HB.state;
      state.currentLevelId = def.id;
      state.bellows = def.bellows.map((b) => {
        const cloned = JSON.parse(JSON.stringify(b));
        cloned.currentTargetLabel = cloned.directions[cloned.directionIndex]?.label || "Idle";
        return cloned;
      });
      state.hearths = def.hearths.map((h) => JSON.parse(JSON.stringify(h)));
      state.airPaths = def.airPaths.map((p) => JSON.parse(JSON.stringify(p)));
      state.sentries = def.sentries.map((s) => JSON.parse(JSON.stringify(s)));
      state.spores = def.spores.map((sp) => JSON.parse(JSON.stringify(sp)));
      state.selectedBellowsId = state.bellows[0] ? state.bellows[0].id : null;
      state.hud.sentryAlert = 0;
      state.hud.sentryState = "calm";
      state.hud.sporeActivity = 0;
      state.hud.stabilityProgress = 0;
      state.hud.stabilityElapsed = 0;
      state.hud.stabilityRequiredSeconds = def.stabilityRequiredSeconds;
      state.hud.unsafeTimer = 0;
      state.hud.unsafeLimit = def.unsafeLimit;
      state.loseReason = "";
      state.feedbackEvents = [];
    }
  };
})(window);
