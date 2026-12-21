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
          x: 370,
          y: 205,
          pressure: 55,
          directionIndex: 0,
          directions: [
            { label: "Amber Crucible", angle: -0.04, pathId: "P1" },
            { label: "Vented (Idle)", angle: Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#f3c97a"
        },
        {
          id: "B2",
          label: "South Moss Bellows",
          number: 2,
          x: 370,
          y: 440,
          pressure: 25,
          directionIndex: 1,
          directions: [
            { label: "Orchid Kiln", angle: 0.02, pathId: "P2" },
            { label: "Vented (Idle)", angle: -Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#64cf8c"
        }
      ],
      hearths: [
        {
          id: "H1",
          label: "Amber Crucible",
          x: 910,
          y: 195,
          temp: 74,
          minTemp: 68,
          maxTemp: 84,
          coolingRate: 0.065,
          status: "stable",
          pulse: 0
        },
        {
          id: "H2",
          label: "Orchid Kiln",
          x: 910,
          y: 445,
          temp: 56,
          minTemp: 70,
          maxTemp: 86,
          coolingRate: 0.065,
          status: "cool",
          pulse: 0
        }
      ],
      airPaths: [
        { id: "P1", fromId: "B1", toId: "H1", contamination: 0, activeFlow: 0.55, curveOffset: -24 },
        { id: "P2", fromId: "B2", toId: "H2", contamination: 0, activeFlow: 0, curveOffset: 24 }
      ],
      sentries: [],
      spores: []
    },
    2: {
      id: 2,
      name: "Grand Iron & Orchid Wing",
      stabilityRequiredSeconds: 14,
      unsafeLimit: 20,
      bellows: [
        {
          id: "B1",
          label: "North Fern Bellows",
          number: 1,
          x: 345,
          y: 165,
          pressure: 60,
          directionIndex: 0,
          directions: [
            { label: "Crown Furnace", angle: -0.05, pathId: "P1" },
            { label: "Orchid Boiler", angle: 0.42, pathId: "P2" },
            { label: "Vented (Idle)", angle: Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#f3c97a"
        },
        {
          id: "B2",
          label: "West Briar Bellows",
          number: 2,
          x: 345,
          y: 470,
          pressure: 35,
          directionIndex: 2,
          directions: [
            { label: "Resin Still", angle: 0.04, pathId: "P3" },
            { label: "Orchid Boiler", angle: -0.45, pathId: "P4" },
            { label: "Vented (Idle)", angle: -Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#64cf8c"
        },
        {
          id: "B3",
          label: "Mid-North Valve",
          number: 3,
          x: 615,
          y: 165,
          pressure: 45,
          directionIndex: 1,
          directions: [
            { label: "Crown Furnace", angle: -0.05, pathId: "P5" },
            { label: "Vented (Idle)", angle: Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#58b9d1"
        },
        {
          id: "B4",
          label: "Mid-South Valve",
          number: 4,
          x: 615,
          y: 470,
          pressure: 50,
          directionIndex: 0,
          directions: [
            { label: "Resin Still", angle: 0.05, pathId: "P6" },
            { label: "Vented (Idle)", angle: -Math.PI * 0.5, pathId: null }
          ],
          flowerColor: "#f2a94b"
        }
      ],
      hearths: [
        {
          id: "H1",
          label: "Crown Furnace",
          x: 945,
          y: 155,
          temp: 75,
          minTemp: 72,
          maxTemp: 86,
          coolingRate: 0.068,
          status: "stable",
          pulse: 0
        },
        {
          id: "H2",
          label: "Orchid Boiler",
          x: 945,
          y: 318,
          temp: 58,
          minTemp: 66,
          maxTemp: 80,
          coolingRate: 0.062,
          status: "cool",
          pulse: 0
        },
        {
          id: "H3",
          label: "Resin Still",
          x: 945,
          y: 482,
          temp: 68,
          minTemp: 74,
          maxTemp: 88,
          coolingRate: 0.068,
          status: "cool",
          pulse: 0
        }
      ],
      airPaths: [
        { id: "P1", fromId: "B1", toId: "H1", contamination: 0, activeFlow: 0.6, curveOffset: -36 },
        { id: "P2", fromId: "B1", toId: "H2", contamination: 0, activeFlow: 0, curveOffset: -18 },
        { id: "P3", fromId: "B2", toId: "H3", contamination: 0, activeFlow: 0, curveOffset: 36 },
        { id: "P4", fromId: "B2", toId: "H2", contamination: 0, activeFlow: 0, curveOffset: 18 },
        { id: "P5", fromId: "B3", toId: "H1", contamination: 0, activeFlow: 0, curveOffset: -12 },
        { id: "P6", fromId: "B4", toId: "H3", contamination: 0, activeFlow: 0.5, curveOffset: 12 }
      ],
      sentries: [
        { id: "S1", x: 430, y: 318, minX: 310, maxX: 640, dir: 1, speed: 54, hearingRadius: 125 },
        { id: "S2", x: 760, y: 318, minX: 520, maxX: 845, dir: -1, speed: 62, hearingRadius: 125 }
      ],
      spores: [
        { id: "SP1", baseX: 640, baseY: 230, x: 640, y: 230, ampX: 165, ampY: 85, yFreq: 1.2, speed: 0.42, phase: 0.2, radius: 62 },
        { id: "SP2", baseX: 670, baseY: 410, x: 670, y: 410, ampX: 155, ampY: 80, yFreq: 1.4, speed: 0.36, phase: 2.8, radius: 60 }
      ]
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
      state.tutorial = {
        active: def.id === 1,
        stepIndex: 0,
        completed: false
      };
    }
  };
})(window);
