document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
  startTranslationLoop();
  setupTrophyClick();
});

function applyTranslations() {
  document.getElementById("tournamentTitle").textContent = translations.tournamentTitle?.[currentLanguage] || "";

  knockoutStageTeams.QUARTERFINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`quarterfinalTeam${index + 1}`);
    if (teamElement) teamElement.textContent = translations.teams?.[team]?.[currentLanguage] || team;
  });

  knockoutStageTeams.SEMIFINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`semifinalTeam${index + 1}`);
    if (teamElement) teamElement.textContent = translations.teams?.[team]?.[currentLanguage] || team;
  });

  knockoutStageTeams.FINAL.forEach((team, index) => {
    const teamElement = document.getElementById(`finalTeam${index + 1}`);
    if (teamElement) teamElement.textContent = translations.teams?.[team]?.[currentLanguage] || team;
  });
}

function startTranslationLoop() {
  setInterval(() => {
    currentLanguage = currentLanguage === "en" ? "kn" : "en";
    applyTranslations();
  }, 10000);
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