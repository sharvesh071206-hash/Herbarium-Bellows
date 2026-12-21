(function (global) {
  "use strict";

  const HB = (global.HB = global.HB || {});

  HB.CONSTANTS = {
    CANVAS_WIDTH: 1120,
    CANVAS_HEIGHT: 640,
    STORAGE_KEY: "herbarium_bellows_progress_v1"
  };

  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(HB.CONSTANTS.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          level1Completed: Boolean(parsed.level1Completed),
          level2Completed: Boolean(parsed.level2Completed)
        };
      }
    } catch (_err) {
      // Ignore storage errors in restricted environments
    }
    return {
      level1Completed: false,
      level2Completed: false
    };
  }

  function saveProgress(progress) {
    try {
      global.localStorage.setItem(
        HB.CONSTANTS.STORAGE_KEY,
        JSON.stringify({
          level1Completed: Boolean(progress.level1Completed),
          level2Completed: Boolean(progress.level2Completed)
        })
      );
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function createInitialState() {
    return {
      screen: "title", // 'title' | 'playing' | 'win' | 'lose'
      showControlsModal: false,
      currentLevelId: 1,
      time: 0,
      selectedBellowsId: null,
      bellows: [],
      airPaths: [],
      hearths: [],
      sentries: [],
      spores: [],
      hud: {
        sentryAlert: 0, // 0..100
        sentryState: "calm", // 'calm' | 'suspicious' | 'alert'
        sporeActivity: 0, // 0..100
        stabilityProgress: 0, // 0..100
        stabilityRequiredSeconds: 12,
        stabilityElapsed: 0,
        unsafeTimer: 0,
        unsafeLimit: 18,
        statusMessage: ""
      },
      tutorial: {
        active: false,
        stepIndex: 0,
        completed: false
      },
      progress: loadProgress(),
      loseReason: "",
      feedbackEvents: []
    };
  }

  HB.state = createInitialState();
  HB.createInitialState = createInitialState;
  HB.saveProgress = saveProgress;
})(window);
