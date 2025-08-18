// ===============================
// RUN AFTER DOM LOAD
// ===============================
window.addEventListener("DOMContentLoaded", () => {
  loadNextMatchDetails();

  // Step 1 → Show Team 1 Squad
  setTimeout(() => {
    console.log("Showing Team 1 Squad...");
    showTeam1Squad();
  }, 10000); // after 10 sec

  // Step 2 → Show Team 2 Squad
  setTimeout(() => {
    console.log("Showing Team 2 Squad...");
    showTeam2Squad();
  }, 20000); // after 20 sec

  // Step 3 → Hide Overlay
  setTimeout(() => {
    console.log("Hiding Squad Overlay...");
    hideSquadOverlay();
  }, 30000); // after 30 sec
});

// ===============================
// LOAD MATCH DETAILS
// ===============================
function loadNextMatchDetails() {
  try {
    const matchData = JSON.parse(localStorage.getItem("matchSetup"));

    if (!matchData) {
      console.warn("⚠️ No match setup found in localStorage.");
      return;
    }

    // Stage
    document.getElementById("stage").textContent = matchData.groupOrPool;

    // Team Names
    document.getElementById("team1").textContent = matchData.team1;
    document.getElementById("team2").textContent = matchData.team2;

    // Shield Text


    // Toss Text
    const tossText = document.getElementById("tossText");
    if (matchData.tossWinner && matchData.choice) {
      tossText.textContent = `${matchData.tossWinner} won the toss and chose to ${matchData.choice}`;
    } else {
      tossText.textContent = "TOSS DETAILS UNAVAILABLE";
    }

    // Load squads
    loadSquads(matchData.team1, matchData.team2);

    // Background Music (optional)
    const bgMusic = document.getElementById("bgMusic");
    if (bgMusic) {
      bgMusic.volume = 0.3;
      bgMusic.play().catch(() => {});
    }

  } catch (err) {
    console.error("❌ Error loading match details:", err);
  }
}

// ===============================
// SQUAD DATA
// ===============================
const squads = {
  "SOKKE": [
    { name: "K AKASH", number: 1 },
    { name: "A PRADEEPA", number: 2 },
    { name: "P ABHI", number: 3 },
    { name: "K SHIVU", number: 4 },
    { name: "K GURURAJA", number: 5 },
    { name: "M DEVA", number: 6 },
    { name: "G CHANDRAPPA", number: 7 },
    { name: "G K MANIKANTHA", number: 8 },
    { name: "K GONEPPA", number: 9 },
    { name: "T OBALESH", number: 10 },
    { name: "E SWAMY", number: 11 },
    { name: "N VIJAYAKUMARA", number: 12 }
  ],

  "GURUSIDDAPURA": [
    { name: "MAHANTESHA D N", number: 2 },
    { name: "SANDEEP A M", number: 3 },
    { name: "NANDEESH M O", number: 33 },
    { name: "SANJU", number: 2 },
    { name: "HANUMANTHA N", number: 18 },
    { name: "BHARATH M", number: 33 },
    { name: "SANJAY A M", number: 10 },
    { name: "BASAVARAJ N M", number: 7 },
    { name: "MALLIKARJUN N O", number: 32 },
    { name: "ANJI N", number: 17 },
    { name: "VINAYAKA K N", number: 1 },
    { name: "SIDDESHA R A", number: 4 }
  ]
};

// ===============================
// LOAD SQUADS INTO HTML
// ===============================
function loadSquads(team1, team2) {
  // TEAM 1
  const t1Squad = squads[team1] || null;
  const t1List = document.getElementById("squadteam1List");
  const t1Name = document.getElementById("squadteam1Name");

  t1Name.textContent = team1;

  if (t1Squad) {
    t1List.innerHTML = t1Squad.map(p => `
      <div class="player-card">
        <span class="player-number">${p.number}</span>
        <span class="player-name">${p.name}</span>
      </div>
    `).join("");
  } else {
    t1List.innerHTML = `<div class="no-data">NO DATA AVAILABLE</div>`;
  }

  // TEAM 2
  const t2Squad = squads[team2] || null;
  const t2List = document.getElementById("squadteam2List");
  const t2Name = document.getElementById("squadteam2Name");

  t2Name.textContent = team2;

  if (t2Squad) {
    t2List.innerHTML = t2Squad.map(p => `
      <div class="player-card">
        <span class="player-number">${p.number}</span>
        <span class="player-name">${p.name}</span>
      </div>
    `).join("");
  } else {
    t2List.innerHTML = `<div class="no-data">NO DATA AVAILABLE</div>`;
  }
}

// ===============================
// SHOW TEAM 1 SQUAD
// ===============================
function showTeam1Squad() {
  const overlay = document.getElementById("squadOverlay");

  document.getElementById("team1Squad").style.display = "block";
  document.getElementById("team2Squad").style.display = "none";

  overlay.style.opacity = "1";
  overlay.style.pointerEvents = "auto";
}

// ===============================
// SHOW TEAM 2 SQUAD
// ===============================
function showTeam2Squad() {
  const overlay = document.getElementById("squadOverlay");

  document.getElementById("team1Squad").style.display = "none";
  document.getElementById("team2Squad").style.display = "block";

  overlay.style.opacity = "1";
  overlay.style.pointerEvents = "auto";
}

// ===============================
// HIDE OVERLAY
// ===============================
function hideSquadOverlay() {
  const overlay = document.getElementById("squadOverlay");

  overlay.style.opacity = "0";
  overlay.style.pointerEvents = "none";

  document.getElementById("team1Squad").style.display = "none";
  document.getElementById("team2Squad").style.display = "none";
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    window.electronAPI.closeWindow();
  }
});