// Load team names from match setup
const setup = JSON.parse(localStorage.getItem("matchSetup") || "{}");

// Initialize liveAction object
let liveAction = {
  scoreAction: "",
  timer: "",
  match: "",
  role: "",
  lang: "",
  teams: {
    team1: setup.team1 || "Team 1",
    team2: setup.team2 || "Team 2"
  }
};

