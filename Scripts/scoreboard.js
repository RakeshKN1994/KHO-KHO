const timerElement = document.getElementById("timer");
const timerValue = parseInt(localStorage.getItem("timer") || "9");
let mainDuration = isNaN(timerValue) ? 9 * 60 : timerValue * 60;
let currentTime = mainDuration;
let timerInterval = null;
let isRunning = false;
let phase = "main";
let currentTurn = 1;
let selectedTeam = null;
const turnLabel = document.getElementById("turnLabel");
const breakLabel = document.getElementById("breakLabel");
const matchSetup = JSON.parse(localStorage.getItem("matchSetup") || "{}");
const inningsScore = { team1: { innings1: 0, innings2: 0 }, team2: { innings1: 0, innings2: 0 }};

function updateTimerUI(reset = false) {
  if (reset) {
    const parsedTimer = parseInt(matchSetup.timer || "9");
    if (!isNaN(parsedTimer)) {
      mainDuration = parsedTimer * 60;
      currentTime = mainDuration;
    }
  }

  const minutes = Math.floor(currentTime / 60).toString().padStart(2, "0");
  const seconds = (currentTime % 60).toString().padStart(2, "0");
  timerElement.textContent = `${minutes}:${seconds}`;
}

function startTimer() {
  if (timerInterval || currentTime <= 0) return;
  timerInterval = setInterval(() => {
    if (currentTime > 0) {
      currentTime--;
      updateTimerUI();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      handlePhaseTransition();
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function toggleTimer() {
  if (currentTurn > 4) return;

  if (isRunning) {
    pauseTimer();
  } else {
    if (currentTime <= 0) {
      currentTime = phase === "main" ? mainDuration : getBreakDuration(currentTurn);
      updateTimerUI();
    }
    startTimer();
  }

  isRunning = !isRunning;
}

function showOverlay(messageKey, callback) {
  const overlay = document.getElementById("overlay");
  const overlayText = document.getElementById("overlay-text");

  overlayText.textContent = typeof messageKey === "function" ? messageKey() : translations[messageKey]?.[currentLanguage] || messageKey;
  overlay.classList.add("show");

  setTimeout(() => {
    overlay.classList.remove("show");
    if (typeof callback === "function") callback();
  }, 3000);
}

function getWinnerText() {
  const scoreteam1 = parseInt(document.getElementById("scoreteam1").textContent);
  const scoreteam2 = parseInt(document.getElementById("scoreteam2").textContent);
  const name1 = document.querySelector("#team1 .team-name").textContent.trim();
  const name2 = document.querySelector("#team2 .team-name").textContent.trim();

  const result = translations.matchResult;

  if (scoreteam1 > scoreteam2) {
    return result.matchWon[currentLanguage](name1);
  } else if (scoreteam2 > scoreteam1) {
    return result.matchWon[currentLanguage](name2);
  } else {
    return result.matchTied[currentLanguage];
  }
}

function handlePhaseTransition() {
  isRunning = false;

  if (phase === "main") {
    showOverlay("timeUp", () => {
      if (currentTurn >= 4) {
        handleMatchCompletion();
      } else {
        phase = "break";
        currentTime = getBreakDuration(currentTurn);
        updateTimerUI();
        updateBreakLabel();
        toggleTimer();
      }
    });
  } else {
    showOverlay("breakOver", () => {
      currentTurn++;
      if (currentTurn > 4) {
        showOverlay(getWinnerText);
        turnLabel.textContent = translations.matchComplete[currentLanguage];
        return;
      }
      phase = "main";
      updateTurnLabel();
      currentTime = mainDuration;
      breakLabel.textContent = "";
      updateTimerUI();

      selectedTeam = getNextTeam(selectedTeam || "team1");
      highlightSelectedTeam(selectedTeam);
      updateTeamRoles(selectedTeam);
    });
  }
}

function parseTimerText(text) {
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    const [, m, s] = match;
    currentTime = parseInt(m) * 60 + parseInt(s);
  }
}

timerElement.addEventListener("blur", () => {
  parseTimerText(timerElement.textContent.trim());
  pauseTimer();
  isRunning = false;
  updateTimerUI();
});

function changeScore(action) {
  if(phase == "main") {
    const innings = currentTurn <= 2 ? "innings1" : "innings2";

    (action === "increase") ? inningsScore[selectedTeam][innings]++ : inningsScore[selectedTeam][innings]--;
    if(inningsScore[selectedTeam][innings] < 0) inningsScore[selectedTeam][innings] = 0;
    document.getElementById(`innings1${selectedTeam}`).textContent = inningsScore[selectedTeam].innings1;
    document.getElementById(`innings2${selectedTeam}`).textContent = inningsScore[selectedTeam].innings2;
    document.getElementById(`score${selectedTeam}`   ).textContent = inningsScore[selectedTeam].innings1 + inningsScore[selectedTeam].innings2;
  }
}

document.addEventListener("keydown", (e) => {
  if (e.altKey) {
    applyTranslations();
  }

  switch (e.key) {
    case "ArrowUp":
      changeScore("increase");
      break;
    case "ArrowDown":
      changeScore("decrease");
      break;
    case " ":
      toggleTimer();
      break;
  }
});

function highlightSelectedTeam(team) {
  document.getElementById("scorecontainer1").style.outline = team === "team1" ? "4px solid #f39c12" : "none";
  document.getElementById("scorecontainer2").style.outline = team === "team2" ? "4px solid #f39c12" : "none";
}

function updateTeamRoles() {
  const t = translations.teamRoles;
  const roleteam1 = document.querySelector("#team1 .team-role");
  const roleteam2 = document.querySelector("#team2 .team-role");

  // Reset classes
  roleteam1.className = "team-role";
  roleteam2.className = "team-role";

  if (selectedTeam === "team1") {
    roleteam1.textContent = t.attacker[currentLanguage];
    roleteam1.classList.add("attacker-role");

    roleteam2.textContent = t.defender[currentLanguage];
    roleteam2.classList.add("defender-role");
  } else {
    roleteam1.textContent = t.defender[currentLanguage];
    roleteam1.classList.add("defender-role");

    roleteam2.textContent = t.attacker[currentLanguage];
    roleteam2.classList.add("attacker-role");
  }
}

function updateInningsLabel() {
  document.querySelector('button[data-team="team1"][data-innings="1"]').textContent = translations.innings1[currentLanguage];
  document.querySelector('button[data-team="team1"][data-innings="2"]').textContent = translations.innings2[currentLanguage];
  document.querySelector('button[data-team="team2"][data-innings="1"]').textContent = translations.innings1[currentLanguage];
  document.querySelector('button[data-team="team2"][data-innings="2"]').textContent = translations.innings2[currentLanguage];
}

function applyTranslations() {
  toggleLanguage();
  updateTournamentTitle();
  updateStageLabel();
  updateTeamNames();
  updateTimerUI();
  updateTeamRoles(selectedTeam);
  updateTurnLabel();
  updateBreakLabel();
  updateInningsLabel();
}

function determineAttacker() {
  const isTossWinnerTeam1 = matchSetup.tossWinner === matchSetup.team1;
  const isAttack          = matchSetup.choice === "ATTACK";

  selectedTeam = (isTossWinnerTeam1 && isAttack) || (!isTossWinnerTeam1 && !isAttack) ? "team1" : "team2";
  highlightSelectedTeam(selectedTeam);
}

document.addEventListener("DOMContentLoaded", () => {
  determineAttacker();
  applyTranslations();
});

function getMatchResultObject() {

  if (currentLanguage === 'kn') {
    applyTranslations();
  }

  const group = document.querySelector("#stageLabel").textContent.trim().replace(/\s/g, '');
  const nameteam1 = document.querySelector("#team1 .team-name").textContent.trim();
  const nameteam2 = document.querySelector("#team2 .team-name").textContent.trim();

  const team1Scores = {
    total: parseInt(document.getElementById("scoreteam1").textContent) || 0,
    innings1: parseInt(document.getElementById("innings1team1")?.textContent || 0),
    innings2: parseInt(document.getElementById("innings2team1")?.textContent || 0),
  };

  const team2Scores = {
    total: parseInt(document.getElementById("scoreteam2").textContent) || 0,
    innings1: parseInt(document.getElementById("innings1team2")?.textContent || 0),
    innings2: parseInt(document.getElementById("innings2team2")?.textContent || 0),
  };

  const matchWinner =
    team1Scores.total > team2Scores.total
      ? nameteam1
      : team2Scores.total > team1Scores.total
      ? nameteam2
      : "TIE";

  return {
    group,
    timer: matchSetup.timer,
    tossWinner: matchSetup.tossWinner,
    choice: matchSetup.choice,
    team1: nameteam1,
    team2: nameteam2,
    winner: matchWinner,
    scoreteam1: team1Scores,
    scoreteam2: team2Scores,
    winByInnings: currentTurn < 4 && matchWinner != "TIE"
  };
}

document.addEventListener("keydown", handleEscapeKey);

function handleEscapeKey(e) {
  if (e.key !== "Escape") return;
  handleMatchCompletion();
}

function handleMatchCompletion() {
  showOverlay(getWinnerText);
  turnLabel.textContent = translations.matchComplete[currentLanguage];
  const match = getMatchResultObject();
  if (!match) return;

  if (!isMatchAlreadyRecorded(match)) {
    saveMatchResult(match);

    if (isGroupStage(match.group)) {
      setTimeout(() => {
        window.electronAPI.closeWindow();
        window.electronAPI.openPage("Pages/pointstable.html");
      }, 10000);
    } else {
      setTimeout(() => {
        window.electronAPI.closeWindow();
      }, 10000);
    }
  } else {
    setTimeout(() => {
      window.electronAPI.closeWindow();
    }, 10000);
  }
}

function isMatchAlreadyRecorded(match) {
  return getMatchResults().some(
    m =>
      m.group === match.group &&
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

function isGroupStage(group) {
  return ["GROUPA", "GROUPB", "GROUPC", "GROUPD"].includes(group);
}

function getMatchResults() {
  return JSON.parse(localStorage.getItem("matchResults") || "[]");
}

function updateTurnLabel() {
  if(turnLabel.textContent === "MATCH COMPLETE" || turnLabel.textContent === "ಪಂದ್ಯ ಮುಕ್ತಾಯ") {
    turnLabel.textContent = translations.matchComplete[currentLanguage];
  }
  else {
    turnLabel.textContent = translations.turn[currentLanguage](currentTurn);
  }
}

function updateBreakLabel() {
  breakLabel.textContent = phase === "break" ? translations.breakTime[currentLanguage] : "";
}

function getBreakDuration(turn) {
  return turn === 1 || turn === 3 ? 2 * 60 : turn === 2 ? 3 * 60 : 0;
}

function toggleLanguage() {
  currentLanguage = currentLanguage === "en" ? "kn" : "en";
}

function updateTournamentTitle() {
  document.getElementById("tournamentTitle").textContent =
    translations.tournamentTitle?.[currentLanguage] || "SOKKE OPEN KHO-KHO TOURNAMENT";
}

function updateStageLabel() {
  document.getElementById("stageLabel").textContent =
    translations.stages?.[matchSetup.stage]?.[currentLanguage] || matchSetup.stage || "GROUP A";
}

function updateTeamNames() {
  document.querySelector("#team1 .team-name").textContent =
    translations.teams?.[matchSetup.team1]?.[currentLanguage] || matchSetup.team1 || "Kadubeesanahalli";

  document.querySelector("#team2 .team-name").textContent =
    translations.teams?.[matchSetup.team2]?.[currentLanguage] || matchSetup.team2 || "Devarabeesanahalli";
}

function getNextTeam(current) {
  return current === "team1" ? "team2" : "team1";
}