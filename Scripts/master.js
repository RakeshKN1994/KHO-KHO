const EnglishLanguage = 'en';

window.addEventListener('DOMContentLoaded', initPage);

function initPage() {
  initElements();
  populateStageDropdown(stageSelect);
  bindChangeListeners();
  setTitle();
}

function initElements() {
  stageSelect  = document.getElementById('stage');
  teamSelectA  = document.getElementById('team1');
  teamSelectB  = document.getElementById('team2');
  tossSelect   = document.getElementById('tossWonBy');
  choiceSelect = document.getElementById('choice');
  timerSelect  = document.getElementById('timer');
}

function populateStageDropdown(stageSelect) {
  clearDropdown(stageSelect, translations.selectStage?.[EnglishLanguage] || 'SELECT STAGE');

  Object.entries(translations.stages).forEach(([key, names]) => {
    stageSelect.appendChild(createOption(key, names[EnglishLanguage]));
  });
}

function bindChangeListeners() {
  stageSelect.addEventListener('change', handleStageChange);

  [teamSelectA, teamSelectB].forEach(select =>
    select.addEventListener('change', () => handleTeamChange(select))
  );

  tossSelect.addEventListener('change', handleTossChange);

  document.getElementById("exitBtn").addEventListener("click", async () => {
    const matchResults = JSON.parse(localStorage.getItem("matchResults") || "[]");

    if (matchResults.length > 0) {
      const result = await window.electronAPI.saveMatchesSummary(matchResults);
      if (result.success) {
        console.log("✅ Results saved to:", result.filePath);
      } else {
        console.error("❌ Error saving results:", result.error);
      }
    }
    window.electronAPI.closeWindow();
  });
}

function setTitle() {
  document.getElementById('tournamentTitle').textContent = 'SOKKE OPEN KHO-KHO TOURNAMENT';
}

function populateTimerDropdown(timerSelect, placeholder = 'SELECT TIMER') {
  clearDropdown(timerSelect, placeholder);

  if (stageSelect.value === '') return;

  const timers = [ { value: '9', label: '9 MINUTES' }, { value: '7', label: '7 MINUTES' }, { value: '5', label: '5 MINUTES' } ];

  timers.forEach(timer => {
    timerSelect.appendChild(createOption(timer.value, timer.label));
  });
}

function handleStageChange() {
  const stage = stageSelect.value;
  populateTimerDropdown(timerSelect);
  populateTeamDropdown(teamSelectA, stage, 'SELECT TEAM 1');
  populateTeamDropdown(teamSelectB, stage, 'SELECT TEAM 2');
  clearDropdown(tossSelect, 'TOSS WON BY');
  clearDropdown(choiceSelect, 'SELECT CHOICE');
}

function handleTeamChange(select) {
  const a = teamSelectA.value;
  const b = teamSelectB.value;

  if (a === b) {
    alert('Team A and Team B cannot be the same.');
    select.value = '';
    clearDropdown(tossSelect, 'TOSS WON BY');
    clearDropdown(choiceSelect, 'SELECT CHOICE');
    return;
  }
  populateTossDropdown(a, b, tossSelect, choiceSelect);
}

function handleTossChange() {
  populateChoiceDropdown(tossSelect.value, choiceSelect);
}

function createOption(value, text) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = text;
  return option;
}

function clearDropdown(select, placeholder) {
  select.innerHTML = '';
  select.appendChild(createOption('', placeholder));
}

function isMatchSetupValid(fields) {
  return fields.every(f => f !== '' && f !== undefined);
}

function populateTeamDropdown(dropdown, stage, placeholder) {
  clearDropdown(dropdown, placeholder);

  if (knockoutStageTeams[stage]) {
    knockoutStageTeams[stage].forEach(team => {
      dropdown.appendChild(createOption(team, team));
    });
    return;
  }

  if (groupStageTeams[stage]) {
    groupStageTeams[stage].forEach(team => {
      dropdown.appendChild(createOption(team, team));
    });
    return;
  }
}

function populateTossDropdown(team1, team2, tossSelect, choiceSelect) {
  clearDropdown(tossSelect, 'TOSS WON BY');
  clearDropdown(choiceSelect, 'SELECT CHOICE');
  if (team1) tossSelect.appendChild(createOption(team1, team1));
  if (team2 && team2 !== team1) tossSelect.appendChild(createOption(team2, team2));
}

function populateChoiceDropdown(winner, choiceSelect) {
  clearDropdown(choiceSelect, 'SELECT CHOICE');
  if (!winner) return;
  ['ATTACK', 'DEFENCE'].forEach(choice =>
    choiceSelect.appendChild(createOption(choice, choice))
  );
}

function startMatch() { handleMatch('startMatch'); }
function nextMatch() { handleMatch('nextMatch'); }

function handleMatch(action) {
  const stage = stageSelect.value;
  const { value: timer } = timerSelect;
  const { value: team1 } = teamSelectA;
  const { value: team2 } = teamSelectB;
  const { value: tossWinner } = tossSelect;
  const { value: choice } = choiceSelect;

  const required = action === 'startMatch'
    ? [stage, team1, team2, tossWinner, choice]
    : [stage, team1, team2];

  if (!isMatchSetupValid(required)) {
    alert('Please fill in all match setup details.');
    return;
  }

  localStorage.setItem('matchSetup', JSON.stringify({
    stage, team1, team2, tossWinner, choice, timer
  }));

  openWindow(action === 'startMatch' ? 'Pages/scoreboard.html' : 'Pages/nextmatch.html');
}

function openWindow(page) {
  window.electronAPI.openPage(page);
}
