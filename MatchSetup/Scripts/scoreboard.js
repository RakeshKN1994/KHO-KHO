let currentLanguage = "en";
const translations = {
  tournamentTitle: {
    en: "OPEN STATE KHO-KHO TOURNAMENT, SOKKE - 2025",
    kn: "ಮುಕ್ತ ರಾಜ್ಯ ಮಟ್ಟದ ಖೋ-ಖೋ ಟೂರ್ನಮೆಂಟ್, ಸೊಕ್ಕೆ - ೨೦೨೫"
  },

  stages: {
    GROUP : { en: "GROUP"  , kn: "ಗುಂಪು"   }
  },

  teamsT : {
    "SOKKE": "ಸೊಕ್ಕೆ",
    "GURUSIDDAPURA": "ಗುರುಸಿದ್ದಾಪುರ",
    "GADIMAKUNTE": "ಗಡಿಮಾಕುಂಟೆ",
    "GOLLARAHALLI": "ಗೊಲ್ಲರಹಳ್ಳಿ",
    "KANAMADUGU": "ಕಾನಾಮಡುಗು",
    "KANIVEHALLI": "ಕಣಿವೆಹಳ್ಳಿ",
    "KASTHURIPURA": "ಕಸ್ತೂರಿಪುರ",
    "KONAPURA": "ಕೋನಾಪುರ",
    "KOTTURU": "ಕೊಟ್ಟೂರು",
    "NAGARAKATTE": "ನಾಗರಕಟ್ಟೆ",
    "RANEBENNURU": "ರಾಣೆಬೆನ್ನೂರು",
    "SUNKADAKALLU": "ಸುಂಕದಕಲ್ಲು"
  },
  teamRoles: {
    attack: {
      en: "ATTACK",
      kn: "ಆಕ್ರಮಣ"
    },
    defence: {
      en: "DEFENCE",
      kn: "ರಕ್ಷಣೆ"
    }
  },
  turn: {
    en: (n) => `TURN ${n}`,
    kn: (n) => `ಸರದಿ ${n}`
  },
  innings1: {
    en: "1st INNINGS",
    kn: "ಇನಿಂಗ್ಸ್ 1"
  },
  innings2: {
    en: "2nd INNINGS",
    kn: "ಇನಿಂಗ್ಸ್ 2"
  },

  results: {
    en: "RESULTS",
    kn: "ಫಲಿತಾಂಶಗಳು"
  },

  matchResult: {
    matchWon: {
      en: (team) => `MATCH WON BY ${team}`,
      kn: (team) => `ಮ್ಯಾಚ್ ಗೆದ್ದವರು ${team}`
    },
    matchTied: {
      en: "MATCH TIED",
      kn: "ಪಂದ್ಯ ಸಮ"
    }
  },
  timeUp: {
    en: "TIME UP",
    kn: "ಸಮಯ ಮುಕ್ತಾಯ"
  },
  breakOver: {
    en: "BREAK OVER",
    kn: "ವಿರಾಮ ಮುಕ್ತಾಯ"
  },
  breakTime: {
    en: "BREAK",
    kn: "ವಿರಾಮ"
  },
  matchComplete: {
    en: "MATCH COMPLETE",
    kn: "ಪಂದ್ಯ ಮುಕ್ತಾಯ"
  }
};

const matchSetup = JSON.parse(localStorage.getItem("matchSetup") || "{}");
const inningsScore = { team1: { innings1: 0, innings2: 0 }, team2: { innings1: 0, innings2: 0 } };
const matchResult = {
  matchWon: {
    en: (team) => `MATCH WON BY ${team}`
  },
  matchTied: {
    en: "MATCH TIED",
  }
};

const matchState = {
  phase: "MAIN",
  currentTurn: 1,
  selectedTeam: null,
  turnLabel: document.getElementById("turnLabel"),
  breakLabel: document.getElementById("breakLabel"),
};

const timerState = {
  timerElement: document.getElementById("timer"),
  mainDuration: 7 * 60, // default 7 minutes
  currentTime: 7 * 60,
  isRunning: false,
  timerInterval: null
};

function updateTimerUI() {
  const minutes = Math.floor(timerState.currentTime / 60).toString().padStart(2, "0");
  const seconds = (timerState.currentTime % 60).toString().padStart(2, "0");
  timerState.timerElement.textContent = `${minutes}:${seconds}`;

    // ✅ Broadcast live timer to localStorage
  const liveAction = JSON.parse(localStorage.getItem("liveAction") || "{}");
  liveAction.currentTime = timerState.currentTime;
  localStorage.setItem("liveAction", JSON.stringify(liveAction));
}

// === PRELOAD AUDIO FILES ===
const countdownAudio = new Audio("../../Utils/Assets/Sounds/malecountdown.wav");
countdownAudio.volume = 1.0;
const longwhistle = new Audio("../../Utils/Assets/Sounds/longwhistle.wav");
longwhistle.volume = 1.0;
const sirenAudio = new Audio("../../Utils/Assets/Sounds/siren.mp3");
sirenAudio.volume = 1.0;
const buzzer = new Audio("../../Utils/Assets/Sounds/buzzer.mp3");
buzzer.volume = 1.0;

// English & Kannada minute audios
const minuteAudios = {
  en: {},
  kn: {},
};

// Preload all minute audios (adjust max minutes as needed)
for (let i = 1; i <= 8; i++) {
  minuteAudios.en[i] = new Audio(`../../Utils/Assets/Sounds/${i}minsEng.mp3`);
  minuteAudios.kn[i] = new Audio(`../../Utils/Assets/Sounds/${i}minsKan.mp3`);
  minuteAudios.en[i].volume = 1.0;
  minuteAudios.kn[i].volume = 1.0;
}

// === HELPER FUNCTIONS ===
function playAudioSafely(audio) {
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

function playMinuteAudios(minutesLeft) {
  const enAudio = minuteAudios.en[minutesLeft];
  const knAudio = minuteAudios.kn[minutesLeft];

  // English now
  playAudioSafely(enAudio);

  // Kannada after 1 second delay
  setTimeout(() => {
    playAudioSafely(knAudio);
  }, 2000);
}

function startTimer() {
  if (timerState.timerInterval || timerState.currentTime <= 0) return;

  timerState.timerInterval = setInterval(() => {
    if (timerState.currentTime > 0) {
      timerState.currentTime--;
      updateTimerUI();

      const secondsLeft = timerState.currentTime;
      if (matchState.phase === "MAIN") {
        if (secondsLeft > 0 && secondsLeft % 60 === 0) {
          const minutesLeft = Math.ceil(secondsLeft / 60);
          playMinuteAudios(minutesLeft);
        }

      if (secondsLeft === 5) {
        playAudioSafely(countdownAudio);

        // Wait for heartbeat to finish, then play long whistle
        countdownAudio.onended = () => {
          playAudioSafely(longwhistle);
          longwhistle.onended = () => {
            playAudioSafely(sirenAudio);
          };
        };
      }
      }
    } else {
      clearInterval(timerState.timerInterval);
      timerState.timerInterval = null;
      liveAction = JSON.parse(localStorage.getItem("liveAction") || "{}");
      liveAction.timer = "timeup";
      localStorage.setItem("liveAction", JSON.stringify(liveAction));
      handlePhaseTransition();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerState.timerInterval);
  timerState.timerInterval = null;
}

function toggleTimer() {
  if (matchState.currentTurn > 4) return;
  if (timerState.isRunning) {
    pauseTimer();
  } else {
    if (timerState.currentTime <= 0) {
      timerState.currentTime = matchState.phase === "MAIN" ? timerState.mainDuration : getBreakDuration(matchState.currentTurn);
      updateTimerUI();
    }
    startTimer();
  }

  timerState.isRunning = !timerState.isRunning;
}

function showOverlay(messageKey, callback) {
  const overlay = document.getElementById("overlay");
  const overlayText = document.getElementById("overlay-text");

  // Get the message content
  const message = typeof messageKey === "function" ? messageKey() : messageKey;

  // Support multi-line summary
  overlayText.textContent = "";
  overlayText.innerText =   translations[message]?.[currentLanguage] || message;;

  overlay.classList.add("show");

  const duration =
    typeof messageKey === "function" && messageKey.name === "getWinnerText"
      ? 30000
      : 6000;

  setTimeout(() => {
    overlay.classList.remove("show");
    if (typeof callback === "function") callback();
  }, duration);
}

function getWinnerText() {
  const scoreteam1 = parseInt(document.getElementById("scoreteam1").textContent);
  const scoreteam2 = parseInt(document.getElementById("scoreteam2").textContent);
  const name1 = document.querySelector(".team-names .team-name1").textContent.trim();
  const name2 = document.querySelector(".team-names .team-name2").textContent.trim();

  const result = matchResult;

  let summary = `${name1}: ${scoreteam1} \n${name2}: ${scoreteam2} \n`;

  if (scoreteam1 > scoreteam2) {
    summary += result.matchWon[tournamentConfig.currentLanguage](name1);
  } else if (scoreteam2 > scoreteam1) {
    summary += result.matchWon[tournamentConfig.currentLanguage](name2);
  } else {
    summary += result.matchTied[tournamentConfig.currentLanguage];
  }

  return summary;
}

function handlePhaseTransition() {
  timerState.isRunning = false;

  if (matchState.phase === "MAIN") {
    showOverlay("timeUp", () => {
      if (matchState.currentTurn >= 4) {
        handleMatchCompletion();
      } else {
        matchState.phase = "BREAK";
        timerState.currentTime = getBreakDuration(matchState.currentTurn);
        updateTimerUI();
        updateBreakLabel();
        toggleTimer();
        updateInningsLabel();
      }
    });
  } else {
    buzzer.play();
    showOverlay("breakOver", () => {
      matchState.currentTurn++;
      if (matchState.currentTurn > 4) {
        showOverlay(getWinnerText);
        matchState.turnLabel.textContent = "Match Complete";
        return;
      }
      matchState.phase = "MAIN";
      updateTurnLabel();
      timerState.currentTime = timerState.mainDuration;
      matchState.breakLabel.textContent = "";
      updateTimerUI();

      matchState.selectedTeam = getNextTeam(matchState.selectedTeam || "team1");
      highlightSelectedTeam(matchState.selectedTeam);
      updateTeamRoles(matchState.selectedTeam);
      updateInningsLabel();
      isTurnStarted = false; // reset for next turn
    });
  }
}

// Remove this when you don't want to edit timer anymore manually
function parseTimerText(text) {
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    const [, m, s] = match;
    timerState.currentTime = parseInt(m) * 60 + parseInt(s);
  }
}

// Remove this when you don't want to edit timer anymore manually
timerState.timerElement.addEventListener("blur", () => {
  parseTimerText(timerState.timerElement.textContent.trim());
  pauseTimer();
  isRunning = false;
  updateTimerUI();
});

function highlightSelectedTeam(team) {
  document.getElementById("scorecontainer1").style.outline = team === "team1" ? "4px solid #f35512ff" : "none";
  document.getElementById("scorecontainer2").style.outline = team === "team2" ? "4px solid #f35512ff" : "none";
}

function updateTeamRoles() {
  const roleEl1 = document.querySelector(".team-roles .role1");
  const roleEl2 = document.querySelector(".team-roles .role2");

  roleEl1.className = "role1";
  roleEl2.className = "role2";

  if (matchState.selectedTeam === "team1") {
    roleEl1.textContent = translations.teamRoles.attack[currentLanguage];
    roleEl1.classList.add("attack");

    roleEl2.textContent = translations.teamRoles.defence[currentLanguage];
    roleEl2.classList.add("defence");
  } else {
    roleEl2.textContent = translations.teamRoles.attack[currentLanguage];
    roleEl2.classList.add("attack");

    roleEl1.textContent = translations.teamRoles.defence[currentLanguage];
    roleEl1.classList.add("defence");
  }
}

function updateInningsLabel() {
  document.querySelector('button[data-team="team1"][data-innings="1"]').textContent =
    translations.innings1[currentLanguage];

  document.querySelector('button[data-team="team1"][data-innings="2"]').textContent =
    translations.innings2[currentLanguage];

  document.querySelector('button[data-team="team2"][data-innings="1"]').textContent =
    translations.innings1[currentLanguage];

  document.querySelector('button[data-team="team2"][data-innings="2"]').textContent =
    translations.innings2[currentLanguage];
}

function applyTranslations() {
  toggleLanguage();
  updateTournamentTitle();
  updateStageLabel();
  updateTeamNames();
  updateTimerUI();
  updateTeamRoles(matchState.selectedTeam);
  updateTurnLabel();
  updateBreakLabel();
  updateInningsLabel();
}

function determineattack() {
  const isTossWinnerTeam1 = matchSetup.tossWinner === matchSetup.team1;
  const isAttack          = matchSetup.choice === "ATTACK";
  matchState.selectedTeam = ((isTossWinnerTeam1 && isAttack) || (!isTossWinnerTeam1 && !isAttack)) ? "team1" : "team2";
  highlightSelectedTeam(matchState.selectedTeam);
}

document.addEventListener("DOMContentLoaded", () => {
  determineattack();
  applyTranslations();
  const parsedTimer = parseInt(matchSetup.timer || "7");
  if (!isNaN(parsedTimer)) {
    timerState.mainDuration = parsedTimer * 60;
    timerState.currentTime = timerState.mainDuration;
    updateTimerUI();
  }
});

function getMatchResultObject() {

  if (currentLanguage === 'kn') {
    applyTranslations();
  }

  const stage = document.querySelector("#stageLabel").textContent.trim();
  const nameteam1 = document.querySelector(".team-names .team-name1").textContent.trim();
  const nameteam2 = document.querySelector(".team-names .team-name2").textContent.trim();
  const team1Scores = getTeamScores("team1");
  const team2Scores = getTeamScores("team2");
  const matchWinner = decideWinner(nameteam1, team1Scores, nameteam2, team2Scores);

  return {
    stage,
    timer: matchSetup.timer,
    tossWinner: matchSetup.tossWinner,
    choice: matchSetup.choice,
    team1: nameteam1,
    team2: nameteam2,
    winner: matchWinner,
    scoreteam1: team1Scores,
    scoreteam2: team2Scores,
    winByInnings: matchState.currentTurn === 3 && matchWinner != "TIE"
  };
}

function decideWinner(team1Name, team1Scores, team2Name, team2Scores) {
  if (team1Scores.total > team2Scores.total) return team1Name;
  if (team2Scores.total > team1Scores.total) return team2Name;
  return "TIE";
}

function getTeamScores(teamId) {
  return {
    total: parseInt(document.getElementById(`score${teamId}`).textContent) || 0,
    innings1: parseInt(document.getElementById(`innings1${teamId}`)?.textContent || 0),
    innings2: parseInt(document.getElementById(`innings2${teamId}`)?.textContent || 0),
  };
}

function handleMatchCompletion() {
  updateInningsLabel();
  pauseTimer();
  showOverlay(getWinnerText);
  matchState.turnLabel.textContent = "Match Complete";
  const match = getMatchResultObject();
  if (!match) return;

  if (!isMatchAlreadyRecorded(match)) {
    saveMatchResult(match);
  }
  setTimeout(() => {
    window.electronAPI.closeWindow();
  }, 10000);
}

function isMatchAlreadyRecorded(match) {
  return getMatchResults().some(
    m =>
      m.stage === match.stage &&
      ((m.team1 === match.team1 && m.team2 === match.team2) ||
       (m.team1 === match.team2 && m.team2 === match.team1))
  );
}

function saveMatchResult(match) {
  const matchResults = getMatchResults();
  const matchForStorage = {
    ...match,
    scoreteam1: JSON.stringify(match.scoreteam1),
    scoreteam2: JSON.stringify(match.scoreteam2),
  };
  matchResults.push(matchForStorage);
  localStorage.setItem("matchResults", JSON.stringify(matchResults));
}

function isGroupStage(stage) {
  stage === "GROUP";
}

function getMatchResults() {
  return JSON.parse(localStorage.getItem("matchResults") || "[]");
}

function updateTurnLabel() {
  if (
    matchState.turnLabel.textContent === "MATCH COMPLETE" ||
    matchState.turnLabel.textContent === translations.matchComplete.kn
  ) {
    matchState.turnLabel.textContent = translations.matchComplete[currentLanguage];
  } else {
    matchState.turnLabel.textContent = translations.turn[currentLanguage](matchState.currentTurn);
  }
}

function updateBreakLabel() {
  matchState.breakLabel.textContent =
    matchState.phase === "BREAK"
      ? translations.breakTime[currentLanguage]
      : "";
}

function getBreakDuration(turn) {
  return turn === 1 || turn === 3 ? 2 * 60 : turn === 2 ? 3 * 60 : 0;
}

function toggleLanguage() {
  currentLanguage = currentLanguage === "en" ? "kn" : "en";
}

function updateTournamentTitle() {
  document.getElementById("tournamentTitle").textContent =  translations.tournamentTitle[currentLanguage];
}

function updateStageLabel() {
  const stageKey = matchSetup.stage;
  const groupKey = matchSetup.groupOrPool;

  const stage = translations.stages[stageKey]?.[currentLanguage] || stageKey;
  const group = currentLanguage === 'en' ? "GROUP A" : "ಗುಂಪು ಎ";

  document.getElementById("stageLabel").textContent = `${stage} - ${group}`;
}

function updateTeamNames() {
  const team1Element = document.querySelector(".team-names .team-name1");
  const team2Element = document.querySelector(".team-names .team-name2");

  if (!team1Element || !team2Element) return;

  // English names taken from matchSetup
  const team1EN = matchSetup?.team1 || "";
  const team2EN = matchSetup?.team2 || "";

  if (currentLanguage === "en") {
    // Show English
    team1Element.textContent = team1EN;
    team2Element.textContent = team2EN;
  } else {
    // Kannada (use translation map)
    team1Element.textContent = translations.teamsT[team1EN] || team1EN;
    team2Element.textContent = translations.teamsT[team2EN] || team2EN;
  }
}

function getNextTeam(current) {
  return current === "team1" ? "team2" : "team1";
}

let isTurnStarted = false; // track if current turn has started

function playCountdownAndStartTimer() {
  const video = document.getElementById("countdownVideo");
  const startWhistle = new Audio("../../Utils/Assets/Sounds/startwhistle.mp3");
  startWhistle.volume = 1.0;

  if (!video) return;

  video.style.display = "block";
  video.currentTime = 0;

  video.play();

  video.onended = () => {
    video.currentTime = 0;
    video.style.display = "none";
    startWhistle.play();
    toggleTimer(); // start the timer after video ends
    isTurnStarted = true;
  };
}

window.addEventListener("storage", (e) => {
  if (e.key === "liveAction") {
    const liveAction = JSON.parse(localStorage.getItem("liveAction") || "{}");
    if (liveAction.scoreAction) {
      const innings = matchState.currentTurn <= 2 ? "innings1" : "innings2";

      switch (liveAction.scoreAction) {
        case "increaseteam1":
          inningsScore.team1[innings]++;
          break;

        case "decreaseteam1":
          if (inningsScore.team1[innings] > 0) inningsScore.team1[innings]--;
          break;

        case "increaseteam2":
          inningsScore.team2[innings]++;
          break;

        case "decreaseteam2":
          if (inningsScore.team2[innings] > 0) inningsScore.team2[innings]--;
          break;
      }

      document.getElementById("innings1team1").textContent = inningsScore.team1.innings1;
      document.getElementById("innings2team1").textContent = inningsScore.team1.innings2;
      document.getElementById("scoreteam1").textContent =
      inningsScore.team1.innings1 + inningsScore.team1.innings2;

      document.getElementById("innings1team2").textContent = inningsScore.team2.innings1;
      document.getElementById("innings2team2").textContent = inningsScore.team2.innings2;
      document.getElementById("scoreteam2").textContent =
      inningsScore.team2.innings1 + inningsScore.team2.innings2;

      liveAction.scoreAction = "";
    }

    // ✅ Update timer
    if (liveAction.timer === "start") {
      if (!isTurnStarted) {
        playCountdownAndStartTimer();
      }
      else {
        startTimer();
      }
    } else if (liveAction.timer === "pause") {
      pauseTimer();
    }

    // ✅ Handle match end
    if (liveAction.match === "end") {
      handleMatchCompletion();
    }

    if (liveAction.lang === "altLang") {
      applyTranslations();
      liveAction.lang = ""; // Reset after action
    }

    if (liveAction.role === "altRole") {
      matchState.selectedTeam = getNextTeam(matchState.selectedTeam);
      highlightSelectedTeam(matchState.selectedTeam);
      updateTeamRoles(matchState.selectedTeam);
      liveAction.role = ""; // Reset after action
    }

    if (typeof liveAction.setTimer === "number") {
      timerState.currentTime = liveAction.setTimer;
      updateTimerUI();
      liveAction.setTimer = undefined; // clear after applying
      localStorage.setItem("liveAction", JSON.stringify(liveAction));
    }

    localStorage.setItem("liveAction", JSON.stringify(liveAction));
  }
});
