let languageToggleInterval;

const applyTranslations = () => {
  currentLanguage = currentLanguage === "en" ? "kn" : "en";
  const { stage, team1, team2, tossWinner, choice } = JSON.parse(localStorage.getItem("matchSetup") || "{}");

  document.getElementById("tournamentTitle").textContent = translations.tournamentTitle?.[currentLanguage];
  document.getElementById("nextMatchTitle").textContent  = translations.nextMatchTitle?.[currentLanguage];
  document.getElementById("stage").textContent           = translations.stages?.[stage]?.[currentLanguage];
  document.getElementById("team1").textContent           = translations.teams?.[team1]?.[currentLanguage] || "Team 1";
  document.getElementById("team2").textContent           = translations.teams?.[team2]?.[currentLanguage] || "Team 2";
  document.getElementById("tossWonBy").textContent       = `${translations.tossWonBy[currentLanguage]}: ${translations.teams[tossWinner][currentLanguage]}`;
  document.getElementById("choice").textContent          = `${translations.decision.choice[currentLanguage]}: ${translations.decision[choice.toLowerCase()][currentLanguage]}`;

  setTimeout(() => {
    showSquadOverlay(team1, team2);
    setTimeout(() => {
      const overlay = document.getElementById("squadOverlay");
      overlay.style.display = "none";
    }, 20000);
  }, 1000);

};

function showSquadOverlay(team1Key, team2Key) {
  const overlay = document.getElementById("squadOverlay");
  overlay.style.display = "block";

  const team1Squad = squads[team1Key] || [];
  const team2Squad = squads[team2Key] || [];

  renderSquad(
    "squadteam1List",
    "squadteam1Name",
    team1Squad,
    translations.teams?.[team1Key]?.[currentLanguage] || team1Key
  );
  renderSquad(
    "squadteam2List",
    "squadteam2Name",
    team2Squad,
    translations.teams?.[team2Key]?.[currentLanguage] || team2Key
  );
}

function renderSquad(teamListId, teamNameId, squadData, fallbackName) {
  const container = document.getElementById(teamListId);
  const teamNameElement = document.getElementById(teamNameId);

  teamNameElement.textContent = fallbackName;
  container.innerHTML = "";

  for (let i = 0; i < 11; i++) {
    const player = squadData[i];
    const btn = document.createElement("button");
    btn.className = "player-btn";

    if (player) {
      const displayName = player.name?.[currentLanguage] || player.name?.en || "";
      btn.innerHTML = `
        <span class="player-name">${displayName}</span>
        <span class="player-number">#${player.number}</span>
      `;
    }
    container.appendChild(btn);
  }
}

function startTranslationLoop() {
  applyTranslations();

  setInterval(() => {
    applyTranslations();
  }, 30000);
}

window.addEventListener("DOMContentLoaded", () => {
  startTranslationLoop();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI.closeWindow();
  }
});
