tournamentConfig.currentLanguage = "kn";

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
  startTranslationLoop();
  setupTrophyClick();
});

function applyTranslations() {
  document.getElementById("tournamentTitle").textContent = translations.tournamentTitle?.[tournamentConfig.currentLanguage] || "";

  knockoutStageTeams.QUARTERFINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`quarterfinalTeam${index + 1}`);
    if (teamElement && tournamentConfig.currentLanguage === 'kn') {
      teamElement.textContent = translations.teamsT?.[team] || team;
    }
    else if (teamElement) {
      teamElement.textContent = team;
    }
  });

  knockoutStageTeams.SEMIFINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`semifinalTeam${index + 1}`);
    if (teamElement && tournamentConfig.currentLanguage === 'kn') {
      teamElement.textContent = translations.teamsT?.[team] || team;
    } else if (teamElement) {
      teamElement.textContent = team;
    }
  });

  knockoutStageTeams.FINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`finalTeam${index + 1}`);
    if (teamElement && tournamentConfig.currentLanguage === 'kn') {
      teamElement.textContent = translations.teamsT?.[team] || team;
    } else if (teamElement) {
      teamElement.textContent = team;
    }
  });
}

function startTranslationLoop() {
  setInterval(() => {
    tournamentConfig.currentLanguage = tournamentConfig.currentLanguage === "en" ? "kn" : "en";
    applyTranslations();
  }, 15000);
}

function setupTrophyClick() {
  document.getElementById("trophy")?.addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("paused");
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI.closeWindow();
  }
});