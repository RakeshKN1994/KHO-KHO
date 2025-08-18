const groupMap = {
  GROUPA: 0,
  GROUPB: 1,
  GROUPC: 2,
  GROUPD: 3
};

const pointsTableHeaders = {
  teamName: { en: "TEAM NAME", kn: "ತಂಡದ ಹೆಸರು" },
  matches: { en: "MATCHES", kn: "ಪಂದ್ಯಗಳು" },
  won: { en: "WON", kn: "ಗೆಲುವು" },
  lost: { en: "LOST", kn: "ಸೋಲು" },
  tied: { en: "TIED", kn: "ಸಮ" },
  points: { en: "POINTS", kn: "ಅಂಕಗಳು" }
};

// ✅ Helper to normalize and extract group key
function extractGroupKey(rawStage) {
  if (!rawStage) return null;
  // Handles "GROUP - GROUP B" → "GROUPB"
  const match = rawStage.match(/GROUP\s*-\s*(GROUP\s*[A-D])/i);
  const clean = match ? match[1] : rawStage;
  return clean.replace(/\s+/g, "").toUpperCase(); // "GROUP B" → "GROUPB"
}

function createTeamStats() {
  return { Matches: 0, Won: 0, Lost: 0, Tie: 0, Points: 0 };
}

function translatePointsTableHeaders(table) {
  const headersConfig = pointsTableHeaders;
  const headerKeys = Object.keys(headersConfig);

  table.querySelectorAll("thead th").forEach((th, index) => {
    const key = headerKeys[index];
    if (!key) return;
    th.textContent =
      headersConfig[key]?.[tournamentConfig.currentLanguage] || key;
  });
}

function translateStageHeadings() {
  document.querySelectorAll(".table-container").forEach((container) => {
    const heading = container.querySelector("h2");
    if (!heading) return;

    if (!heading.dataset.groupKey) {
      heading.dataset.groupKey = heading.textContent.trim();
    }

    const groupKey = heading.dataset.groupKey;
    heading.textContent = groupKey; // keep "GROUP A", "GROUP B", etc.
  });
}

function translateTitles() {
  tournamentTitle.textContent = tournamentConfig.tournamentName;
  pointsTableTitle.textContent =
    tournamentConfig.currentLanguage === "kn" ? "ಅಂಕಪಟ್ಟಿ" : "POINTS TABLE";
}

function initializeGroupStats() {
  const stats = {};
  const groups = tournamentConfig.groups || {};

  for (const groupKey of Object.keys(groups)) {
    stats[groupKey.replace(/\s+/g, "").toUpperCase()] = {};
    const teams = groups[groupKey]?.TEAMS || [];
    for (const team of teams) {
      stats[groupKey.replace(/\s+/g, "").toUpperCase()][team] = createTeamStats();
    }
  }
  return stats;
}

function updateStatsFromResults(groupStats, matchResults) {
  matchResults.forEach(({ stage, team1, team2, winner }) => {
    const cleanGroup = extractGroupKey(stage);
    if (!groupStats[cleanGroup]) {
      console.warn(`⚠️ Unknown group in results: ${stage}`);
      return;
    }
console.log("Updating stats for group:", cleanGroup, "Teams:", team1, team2);
    const statsA = groupStats[cleanGroup][team1];
    const statsB = groupStats[cleanGroup][team2];
    if (!statsA || !statsB) return;
console.log("Stats A:", statsA, "Stats B:", statsB);
    statsA.Matches++;
    statsB.Matches++;

    if (winner === "TIE") {
      statsA.Tie++;
      statsB.Tie++;
      statsA.Points++;
      statsB.Points++;
    } else if (winner === team1) {
      statsA.Won++;
      statsA.Points += 2;
      statsB.Lost++;
    } else if (winner === team2) {
      statsB.Won++;
      statsB.Points += 2;
      statsA.Lost++;
    }
  });
}

function sortTeamsByPoints(groupStats, groupKey) {
  const groupData = groupStats[groupKey];
  if (!groupData) return [];
  return Object.keys(groupData).sort(
    (a, b) => groupData[b].Points - groupData[a].Points
  );
}

function renderPointsTable(table, groupStats, groupKey, latestMatch) {
  translatePointsTableHeaders(table);

  const rows = table.querySelectorAll("tbody tr");
  const sortedTeams = sortTeamsByPoints(groupStats, groupKey);

  sortedTeams.forEach((teamName, index) => {
    const stats = groupStats[groupKey][teamName];
    const row = rows[index];
    if (!row) return;

    row.classList.remove("highlight-latest");

    row.children[0].textContent = teamName;
    row.children[1].textContent = stats.Matches;
    row.children[2].textContent = stats.Won;
    row.children[3].textContent = stats.Lost;
    row.children[4].textContent = stats.Tie;
    row.children[5].textContent = stats.Points;

    const latestGroup = extractGroupKey(latestMatch?.stage);
    if (
      latestMatch &&
      latestGroup === groupKey &&
      (teamName === latestMatch.team1 || teamName === latestMatch.team2)
    ) {
      row.classList.add("highlight-latest");
    }
  });
}

function processAndDisplayPoints() {
  translateTitles();
  translateStageHeadings();

  const matchResults = JSON.parse(localStorage.getItem("matchResults") || "[]");
  const groupStats = initializeGroupStats();
console.log("Group Stats:", groupStats);
  updateStatsFromResults(groupStats, matchResults);

  const latestMatch = matchResults.length
    ? matchResults[matchResults.length - 1]
    : null;

  const tableContainers = document.querySelectorAll(".table-container");
  Object.entries(groupMap).forEach(([groupKey, tableIndex]) => {
    const table = tableContainers[tableIndex]?.querySelector("table");
    if (table) {
      renderPointsTable(table, groupStats, groupKey, latestMatch);
    }
  });
}

function startTranslationLoop() {
  processAndDisplayPoints();
  setInterval(processAndDisplayPoints, 10000);
}

document.addEventListener("DOMContentLoaded", startTranslationLoop);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI?.closeWindow?.();
  }
});
