const EnglishLanguage = 'en';

window.addEventListener('DOMContentLoaded', initPage);

function initPage() {
  initElements();
  populateStageDropdown();
  bindEventListeners();
}

let stageSelect, groupOrPoolSelect, matchSelect, tossSelect, choiceSelect, timerSelect;

// -------------------- INITIAL SETUP --------------------
function initElements() {
  stageSelect       = document.getElementById('stage');
  groupOrPoolSelect = document.getElementById('grouporpool');
  matchSelect       = document.getElementById('match');
  tossSelect        = document.getElementById('tossWonBy');
  choiceSelect      = document.getElementById('choice');
  timerSelect       = document.getElementById('timer');
}

// -------------------- DROPDOWNS --------------------
function populateStageDropdown() {
  clearDropdown(stageSelect, 'SELECT STAGE');

  tournamentConfig.stages.forEach(stage => {
    stageSelect.appendChild(createOption(stage));
  });
}

function populateGroupOrPoolDropdown() {
  clearDropdown(groupOrPoolSelect, 'SELECT GROUP OR POOL');

  const stage = stageSelect.value;
  if (stage === 'GROUP' && tournamentConfig.groups) {
    Object.keys(tournamentConfig.groups).forEach(group => {
      groupOrPoolSelect.appendChild(createOption(group));
    });
  }
  else if (tournamentConfig.pools) {
    Object.keys(tournamentConfig.pools).forEach(pool => {
      groupOrPoolSelect.appendChild(createOption(pool));
    });
  }
}

function populateMatchDropdown(stage, groupOrPool) {
  clearDropdown(matchSelect, 'SELECT MATCH');

  let fixtureList = [];

  if (stage === 'GROUP' && tournamentConfig.groups[groupOrPool]) {
    fixtureList = tournamentConfig.groups[groupOrPool].GROUP_FIXTURES;
  }
  else if (tournamentConfig.pools[groupOrPool]) {
    const pool = tournamentConfig.pools[groupOrPool];
    const key = `${stage}FIXTURES`; // e.g. "QuarterFinalFIXTURES"
    fixtureList = pool[key] || [];
  }

  fixtureList.forEach(match => {
    const matchLabel = `${match.team1} vs ${match.team2}`;
    matchSelect.appendChild(createOption(matchLabel));
  });
}

function populateTossDropdown(team1, team2) {
  clearDropdown(tossSelect, 'TOSS WON BY');
  if (team1) tossSelect.appendChild(createOption(team1));
  if (team2 && team2 !== team1) tossSelect.appendChild(createOption(team2));
}

function populateChoiceDropdown() {
  clearDropdown(choiceSelect, 'SELECT CHOICE');
  ['ATTACK', 'DEFENCE'].forEach(choice =>
    choiceSelect.appendChild(createOption(choice))
  );
}

function populateTimerDropdown() {
  clearDropdown(timerSelect, 'SELECT TIMER');
  const timers = [
    { value: '9', label: '9 MINUTES' },
    { value: '7', label: '7 MINUTES' },
    { value: '5', label: '5 MINUTES' }
  ];
  timers.forEach(t => timerSelect.appendChild(createOption(t.value, t.label)));
}

// -------------------- EVENT HANDLERS --------------------
function bindEventListeners() {
  stageSelect.addEventListener('change', () => {
    populateGroupOrPoolDropdown();
    populateTimerDropdown();
    clearDropdown(matchSelect, 'SELECT MATCH');
    clearDropdown(tossSelect, 'TOSS WON BY');
    clearDropdown(choiceSelect, 'SELECT CHOICE');
  });

  groupOrPoolSelect.addEventListener('change', () => {
    populateMatchDropdown(stageSelect.value, groupOrPoolSelect.value);
  });

  matchSelect.addEventListener('change', () => {
    const matchLabel = matchSelect.value;
    if (!matchLabel.includes('vs')) return;
    const [team1, team2] = matchLabel.split('vs').map(s => s.trim());
    populateTossDropdown(team1, team2);
  });

  tossSelect.addEventListener('change', populateChoiceDropdown);

  document.getElementById("exitBtn").addEventListener("click", saveAndExit);
}

// -------------------- MATCH CONTROL --------------------
function handleMatch(action) {
  const stage = stageSelect.value;
  const groupOrPool = groupOrPoolSelect.value;
  const timer = timerSelect.value;
  const matchLabel = matchSelect.value;
  const tossWinner = tossSelect.value;
  const choice = choiceSelect.value;

  if (!matchLabel.includes('vs')) {
    alert('Select a valid match.');
    return;
  }

  const [team1, team2] = matchLabel.split('vs').map(s => s.trim());
  const required = action === 'startMatch'
    ? [stage, team1, team2, tossWinner, choice]
    : [stage, team1, team2];

  if (!isMatchSetupValid(required)) {
    alert('Please fill in all match setup details.');
    return;
  }

  localStorage.setItem('matchSetup', JSON.stringify({
    stage, groupOrPool, team1, team2, tossWinner, choice, timer
  }));

  if (action === 'startMatch') {
    openWindow('../MatchSetup/Pages/scoreboard.html');
    window.electronAPI.openScoreBoardControllerWindow(
      '../MatchSetup/Pages/scoreboardcontrol.html'
    );
  } else {
    openWindow('../MatchSetup/Pages/nextmatch.html');
  }
}

function startMatch() { handleMatch('startMatch'); }
function nextMatch() { handleMatch('nextMatch'); }

async function saveAndExit() {
  const matchResults = JSON.parse(localStorage.getItem("matchResults") || "[]");
  if (matchResults.length > 0) {
    const result = await window.electronAPI.saveMatchesSummary(matchResults);
    if (!result.success) console.error("❌ Error saving results:", result.error);
  }
  window.electronAPI.closeWindow();
}

// -------------------- HELPERS --------------------
function clearDropdown(select, placeholder) {
  select.innerHTML = '';
  select.appendChild(createOption('', placeholder));
}

function createOption(value, text = value) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = text;
  return option;
}

function isMatchSetupValid(fields) {
  return fields.every(f => f && f.trim() !== '');
}

function openWindow(page) {
  window.electronAPI.openPage(page);
}
