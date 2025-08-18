let currentLanguage = "en";

const translations = {
  tournamentTitle: {
    en: "SOKKE OPEN KHO-KHO TOURNAMENT",
    kn: "ಸೊಕ್ಕೆ ಮುಕ್ತ ಖೋ-ಖೋ ಪಂದ್ಯಾವಳಿ"
  },
  nextMatchTitle: {
    en: "NEXT MATCH",
    kn: "ಮುಂದಿನ ಪಂದ್ಯ"
  },
  pointsTableTitle: {
    en: "POINTS TABLE",
    kn: "ಅಂಕ ಪಟ್ಟಿ"
  },
  stages: {
    GROUP:  { en: "GROUP",   kn: "ಗುಂಪು" },
    GROUPA: { en: "GROUP A", kn: "ಗುಂಪು ಎ" },
    GROUPB: { en: "GROUP B", kn: "ಗುಂಪು ಬಿ" },
    GROUPC: { en: "GROUP C", kn: "ಗುಂಪು ಸಿ" },
    GROUPD: { en: "GROUP D", kn: "ಗುಂಪು ಡಿ" },
    QUARTERFINAL: { en: "QUARTER-FINAL", kn: "ಕ್ವಾರ್ಟರ್-ಫೈನಲ್" },
    SEMIFINAL: { en: "SEMI-FINAL", kn: "ಸೆಮಿ-ಫೈನಲ್" },
    FINAL: { en: "FINAL", kn: "ಫೈನಲ್" }
  },
  tossWonBy: {
    en: "TOSS WON BY",
    kn: "ಟಾಸ್ ಗೆದ್ದವರು"
  },
  decision: {
    choice:  { en: "CHOICE", kn: "ಆಯ್ಕೆ" },
    attack:  { en: "ATTACK", kn: "ಆಕ್ರಮಣ" },
    defence: { en: "DEFENCE", kn: "ರಕ್ಷಣಾ" }
  },
  teams: {
    SOKKE:       { en: "SOKKE",       kn: "ಸೊಕ್ಕೆ" },
    MYDURU:      { en: "MYDURU",      kn: "ಮೈದೂರು" },
    HARALU:      { en: "HARALU",      kn: "ಹರಾಳು" },
    CHIGATERI:   { en: "CHIGATERI",   kn: "ಚಿಗಟೇರಿ" },
    MADRALLI:    { en: "MADRALLI",    kn: "ಮದ್ರಳ್ಳಿ" },
    UJJINI:      { en: "UJJINI",      kn: "ಉಜ್ಜಿನಿ" },
    KASTURIPURA: { en: "KASTURIPURA", kn: "ಕಸ್ತೂರಿಪುರ" },
    LAKKAMPURA:  { en: "LAKKAMPURA",  kn: "ಲಕ್ಕಂಪುರ" },
    GANAGATTE:   { en: "GANAGATTE",   kn: "ಗಣಗಟ್ಟೆ" },
    KAMBATHALLI: { en: "KAMBATHALLI", kn: "ಕಂಬತಳ್ಳಿ" },
    BELLODI:     { en: "BELLODI",     kn: "ಬೆಳ್ಳೋಡಿ" },
    GADIMAKUNTE: { en: "GADIMAKUNTE", kn: "ಗಡಿಮಕುಂಟೆ" },
    YARLAKATTE:  { en: "YARLAKATTE",  kn: "ಯರ್ಲಕಟ್ಟೆ" },
    MACHIKERE:   { en: "MACHIKERE",   kn: "ಮಚಿಕೇರಿ" },
    TAVARAGI:    { en: "TAVARAGI",    kn: "ತವರಗಿ" },
    ITAGI:       { en: "ITAGI",       kn: "ಇಟಗಿ" }
  },
  player: {
    en: "PLAYER",
    kn: "ಆಟಗಾರ",
  },
  number: {
    en: "NUMBER",
    kn: "ಸಂಖ್ಯೆ"
  },
  pointsTableHeaders: {
    teamName: {en: "TEAM NAME", kn: "ತಂಡದ ಹೆಸರು"},
    matches: {en: "MATCHES", kn: "ಪಂದ್ಯಗಳು"},
    won: {en: "WON", kn: "ಗೆಲುವು"},
    lost: {en: "LOST", kn: "ಸೋಲು"},
    tied: {en: "TIED", kn: "ಸಮ"},
    points: {en: "POINTS", kn: "ಅಂಕಗಳು"}
  },
  teamRoles: {
    attacker: {
      en: "ATTACKER",
      kn: "ಆಕ್ರಮಣಕಾರ"
    },
    defender: {
      en: "DEFENDER",
      kn: "ರಕ್ಷಣಾಕಾರ"
    }
  },
  turn: {
    en: (n) => `TURN ${n}`,
    kn: (n) => `ಸರದಿ ${n}`
  },
  innings1: {
    en: "INNINGS 1",
    kn: "ಅವಧಿ 1"
  },
  innings2: {
    en: "INNINGS 2",
    kn: "ಅವಧಿ 2"
  },
  matchResult: {
    matchWon: {
      en: (team) => `MATCH WON BY ${team}`,
      kn: (team) => `ಮ್ಯಾಚ್ ಗೆದ್ದವರು ${team}`
    },
    matchTied: {
      en: "MATCH TIED",
      kn: "ಪಂದ್ಯ ಸಮ"
    }
  },
  timeUp: {
    en: "TIME UP",
    kn: "ಸಮಯ ಮುಕ್ತಾಯ"
  },
  breakOver: {
    en: "BREAK OVER",
    kn: "ವಿರಾಮ ಮುಕ್ತಾಯ"
  },
  breakTime: {
    en: "BREAK",
    kn: "ವಿರಾಮ"
  },
  matchComplete: {
    en: "MATCH COMPLETE",
    kn: "ಪಂದ್ಯ ಮುಕ್ತಾಯ"
  }
};
