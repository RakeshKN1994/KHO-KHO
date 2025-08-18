const groupMap = {
  GROUPA: 0,
  GROUPB: 1,
  GROUPC: 2,
  GROUPD: 3
};

function createTeamStats() {
  return { Matches: 0, Won: 0, Lost: 0, Tie: 0, Points: 0 };
}

function translatePointsTableHeaders(table) {
  const headersConfig = translations.pointsTableHeaders;
  const headerKeys = Object.keys(headersConfig);

  table.querySelectorAll("thead th").forEach((th, index) => {
    const key = headerKeys[index];
    if (!key) return;
    th.textContent = headersConfig[key]?.[currentLanguage] || key;
  });
}

function translateStageHeadings() {
  document.querySelectorAll('.table-container').forEach(container => {
    const heading = container.querySelector('h2');
    if (!heading) return;

    if (!heading.dataset.groupKey) {
      heading.dataset.groupKey = heading.textContent.replace(/\s/g, '');
    }

    const groupKey = heading.dataset.groupKey;
    heading.textContent = translations.stages?.[groupKey]?.[currentLanguage] || heading.textContent;
  });
}

function translateTitles() {
  tournamentTitle.textContent = translations.tournamentTitle?.[currentLanguage] || tournamentTitle.textContent;
  pointsTableTitle.textContent = translations.pointsTableTitle?.[currentLanguage] || pointsTableTitle.textContent;
}

function initializeGroupStats() {
  const stats = {};

  for (const groupKey of Object.keys(groupStageTeams)) {
    stats[groupKey] = {};
    const teams = groupStageTeams[groupKey] || [];
    for (const team of teams) {
      stats[groupKey][team] = createTeamStats();
    }
  }
  return stats;
}

function updateStatsFromResults(groupStats, matchResults) {
  matchResults.forEach(({ group, team1, team2, winner }) => {
    if (!groupMap.hasOwnProperty(group)) return;

    const statsA = groupStats[group]?.[team1];
    const statsB = groupStats[group]?.[team2];
    if (!statsA || !statsB) return;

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
  return Object.keys(groupStats[groupKey]).sort(
    (a, b) => groupStats[groupKey][b].Points - groupStats[groupKey][a].Points
  );
}

function renderPointsTable(table, groupStats, groupKey, latestMatch) {
  translatePointsTableHeaders(table);

  const rows = table.querySelectorAll('tbody tr');
  const sortedTeams = sortTeamsByPoints(groupStats, groupKey);

  sortedTeams.forEach((teamName, index) => {
    const stats = groupStats[groupKey][teamName];
    const row = rows[index];
    if (!row) return;

    // Reset highlight each update
    row.classList.remove("highlight-latest");

    // Update row content
    row.children[0].textContent = translations.teams?.[teamName]?.[currentLanguage] || teamName;
    row.children[1].textContent = stats.Matches;
    row.children[2].textContent = stats.Won;
    row.children[3].textContent = stats.Lost;
    row.children[4].textContent = stats.Tie;
    row.children[5].textContent = stats.Points;

    if (latestMatch && latestMatch.group === groupKey &&
      (teamName === latestMatch.team1 || teamName === latestMatch.team2)
    ) {
      console.log(`Highlighting team: ${teamName} in group: ${groupKey}`);
      row.classList.add("highlight-latest");
    }
  });
}

function processAndDisplayPoints() {
  currentLanguage = currentLanguage === "en" ? "kn" : "en";
  translateTitles();
  translateStageHeadings();

  const matchResults = JSON.parse(localStorage.getItem("matchResults") || "[]");
  const groupStats = initializeGroupStats();

  updateStatsFromResults(groupStats, matchResults);

  // ✅ Find last entry in matchResults
  const latestMatch = matchResults.length ? matchResults[matchResults.length - 1] : null;
  const tableContainers = document.querySelectorAll('.table-container');
  Object.entries(groupMap).forEach(([groupKey, tableIndex]) => {
    const table = tableContainers[tableIndex]?.querySelector('table');
    if (table) {
      renderPointsTable(table, groupStats, groupKey, latestMatch);
    }
  });
}

function startTranslationLoop() {
  processAndDisplayPoints();
  setInterval(() => {
    processAndDisplayPoints();
  }, 10000);
}

document.addEventListener("DOMContentLoaded", startTranslationLoop);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI.closeWindow();
  }
});
