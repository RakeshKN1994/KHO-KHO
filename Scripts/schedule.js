const GroupFixtures = [
  { group: "GROUP A", team1: "UJJAPPAVADERAHALLI", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP A", team1: "RASTHE MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP A", team1: "MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP A", team1: "RASTHE MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP A", team1: "RASTHE MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP A", team1: "MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" }
];

const QuarterFinalFixtures = [
  { group: "GROUP A", team1: "UJJINI", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP C", team1: "TEAM NAME", team2: "TEAM NAME" },
  { group: "GROUP D", team1: "TEAM NAME", team2: "TEAM NAME" }
];

const SemiFinalFixtures = [
  { group: "GROUP A", team1: "MACHIKERE", team2: "KASTHURIPURA" },
  { group: "GROUP B", team1: "TEAM NAME", team2: "TEAM NAME" }
];

const FinalFixtures = [
  { group: "GROUP A", team1: "MACHIKERE", team2: "KASTHURIPURA" }
];

function renderMatches(fixtures, containerId, hasGroup = false) {
  const container = document.getElementById(containerId);
  container.innerHTML = ""; // <-- clear existing rows
  let count = 0;

  for (const key in fixtures) {
    const match = fixtures[key];
    const row = document.createElement("div");
    row.className = "match-row";

    // Counter
    const counter = document.createElement("div");
    counter.className = "counter";
    counter.textContent = ++count;
    row.appendChild(counter);

    // Group column (empty for knockout)
    const group = document.createElement("div");
    group.className = "group-name";
    if(hasGroup) {
      group.textContent = translations.stages[match.group.replace(/\s+/g, "").toUpperCase()]?.[currentLanguage] || match.group;      row.appendChild(group);
    }
    // Team 1
    const team1 = document.createElement("div");
    team1.className = "team-name";
    team1.textContent = translations.teams[match.team1.toUpperCase()]?.[currentLanguage] || match.team1;
    row.appendChild(team1);

    // VS
    const vs = document.createElement("div");
    vs.className = "vs";
    vs.textContent = "vs";
    row.appendChild(vs);

    // Team 2
    const team2 = document.createElement("div");
    team2.className = "team-name";
    team2.textContent = translations.teams[match.team2.toUpperCase()]?.[currentLanguage] || match.team2;
    row.appendChild(team2);

    container.appendChild(row);
  }
}

function translateStages() {
  // Left section: Group Stage
  const groupStageTitle = document.querySelector('.left-section .title');
  groupStageTitle.textContent = translations.stages.GROUP[currentLanguage];

  // Right section: Knockouts
  const quarterFinalTitle = document.querySelector('#quarterFinalList').previousElementSibling;
  const semiFinalTitle = document.querySelector('#semiFinalList').previousElementSibling;
  const finalTitle = document.querySelector('#finalList').previousElementSibling;

  quarterFinalTitle.textContent = translations.stages.QUARTERFINAL[currentLanguage];
  semiFinalTitle.textContent = translations.stages.SEMIFINAL[currentLanguage];
  finalTitle.textContent = translations.stages.FINAL[currentLanguage];
}


function applyTranslations() {
  currentLanguage = currentLanguage === "en" ? "kn" : "en";
  translateStages();
  renderMatches(GroupFixtures, "groupStageList", true);
  renderMatches(QuarterFinalFixtures, "quarterFinalList");
  renderMatches(SemiFinalFixtures, "semiFinalList");
  renderMatches(FinalFixtures, "finalList");
}

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI.closeWindow();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.altKey) {
    applyTranslations();
  }
});