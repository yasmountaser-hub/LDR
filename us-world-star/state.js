// Shared game state using localStorage for persistence

const STORAGE_KEY = 'usworld_state_v2';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function save(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function defaultState() {
  return {
    setup: false,
    myName: '',
    partnerName: '',
    myCharacter: 'femme',
    partnerCharacter: 'tomboy',
    coupleCode: '',
    mood: { mood: 'happy', emoji: '☀️', label: 'Happy' },
    partnerMood: { mood: 'calm', emoji: '🌿', label: 'Calm' },
    garden: { plants: [], rain: false },
    creature: { name: 'Luna', happiness: 80, hunger: 70, energy: 60, level: 1, xp: 0 },
    quests: { completed: [], current: null, streak: 0 },
    messages: [],
    hugsSent: 0,
    lastHug: null,
    games: {
      tictactoe: { wins: [0,0], draws: 0 },
      connect4: { wins: [0,0] },
      checkers: { wins: [0,0] },
      chess: { wins: [0,0] },
      ludo: { wins: [0,0] }
    },
    journal: [],
    memoryJar: [],
    musicShares: [],
    musicScores: {},
    habits: {},
    habitStreaks: {},
    unlockedAreas: ['garden'],
    outfit: 0,
    stats: { daysPlayed: 0, questsDone: 0, hugsGiven: 0 }
  };
}

let _state = load() || defaultState();

// Migrate old state
if (!_state.journal) _state.journal = [];
if (!_state.memoryJar) _state.memoryJar = [];
if (!_state.musicShares) _state.musicShares = [];
if (!_state.musicScores) _state.musicScores = {};
if (!_state.habits) _state.habits = {};
if (!_state.habitStreaks) _state.habitStreaks = {};

export const GameState = {
  isSetup() { return _state.setup; },
  get(key) { return _state[key]; },
  set(key, val) { _state[key] = val; save(_state); },
  update(key, updater) { _state[key] = updater(_state[key]); save(_state); },

  getMyMood() { return _state.mood; },
  getPartnerMood() { return _state.partnerMood; },
  setMood(mood) { _state.mood = mood; save(_state); },
  setPartnerMood(mood) { _state.partnerMood = mood; save(_state); },

  getMyCharacter() { return _state.myCharacter; },
  getPartnerCharacter() { return _state.partnerCharacter; },
  getMyName() { return _state.myName || 'You'; },
  getPartnerName() { return _state.partnerName || 'Partner'; },

  generateCoupleCode() {
    const code = Math.random().toString(36).substr(2, 8).toUpperCase();
    _state.coupleCode = code;
    save(_state);
    return code;
  },
  getCoupleCode() { return _state.coupleCode; },
  setInviteCode(code) { _state.coupleCode = code; save(_state); },

  setupCouple(data) {
    Object.assign(_state, data);
    _state.setup = true;
    if (!_state.coupleCode) _state.coupleCode = this.generateCoupleCode();
    save(_state);
  },

  addPlant(plant) { _state.garden.plants.push(plant); save(_state); },
  getGarden() { return _state.garden; },

  getCreature() { return _state.creature; },
  feedCreature() {
    _state.creature.hunger = Math.min(100, _state.creature.hunger + 20);
    _state.creature.happiness = Math.min(100, _state.creature.happiness + 10);
    _state.creature.xp += 5;
    if (_state.creature.xp >= 100) { _state.creature.level++; _state.creature.xp = 0; }
    save(_state);
  },
  petCreature() { _state.creature.happiness = Math.min(100, _state.creature.happiness + 15); _state.creature.xp += 3; save(_state); },
  playCreature() { _state.creature.happiness = Math.min(100, _state.creature.happiness + 20); _state.creature.energy = Math.max(0, _state.creature.energy - 15); _state.creature.xp += 8; save(_state); },

  getMessages() { return _state.messages || []; },
  addMessage(msg) {
    if (!_state.messages) _state.messages = [];
    _state.messages.push({ ...msg, id: Date.now(), read: false });
    save(_state);
  },
  markMessagesRead() { if (_state.messages) _state.messages.forEach(m => m.read = true); save(_state); },

  // Journal
  getJournal() { return _state.journal || []; },
  addJournalEntry(entry) {
    if (!_state.journal) _state.journal = [];
    _state.journal.unshift({ ...entry, id: Date.now() });
    save(_state);
  },
  deleteJournalEntry(id) {
    _state.journal = (_state.journal || []).filter(e => e.id !== id);
    save(_state);
  },

  // Memory Jar
  getMemoryJar() { return _state.memoryJar || []; },
  addMemory(mem) {
    if (!_state.memoryJar) _state.memoryJar = [];
    _state.memoryJar.unshift({ ...mem, id: Date.now() });
    save(_state);
  },
  deleteMemory(id) {
    _state.memoryJar = (_state.memoryJar || []).filter(m => m.id !== id);
    save(_state);
  },

  // Music
  getMusicShares() { return _state.musicShares || []; },
  addMusicShare(share) {
    if (!_state.musicShares) _state.musicShares = [];
    _state.musicShares.unshift({ ...share, id: Date.now(), likes: 0 });
    save(_state);
  },
  likeMusicShare(id) {
    const s = (_state.musicShares || []).find(m => m.id === id);
    if (s) { s.likes = (s.likes || 0) + 1; save(_state); }
  },
  getMusicScores() { return _state.musicScores || {}; },
  addMusicScore(name, pts) {
    if (!_state.musicScores) _state.musicScores = {};
    _state.musicScores[name] = (_state.musicScores[name] || 0) + pts;
    save(_state);
  },

  // Habits
  getHabits() { return _state.habits || {}; },
  toggleHabit(id) {
    if (!_state.habits) _state.habits = {};
    const today = new Date().toDateString();
    const key = `${id}_${today}`;
    _state.habits[key] = !_state.habits[key];
    save(_state);
    return _state.habits[key];
  },
  isHabitDone(id) {
    const today = new Date().toDateString();
    return !!(_state.habits || {})[`${id}_${today}`];
  },
  getHabitStreak(id) {
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = `${id}_${d.toDateString()}`;
      if (!(_state.habits || {})[key]) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  },

  getQuests() { return _state.quests; },
  completeQuest(id) {
    if (!_state.quests.completed.includes(id)) {
      _state.quests.completed.push(id);
      _state.quests.streak++;
      _state.stats.questsDone++;
    }
    save(_state);
  },

  sendHug() { _state.hugsSent++; _state.lastHug = Date.now(); _state.stats.hugsGiven++; save(_state); },

  getStats() { return _state.stats; },
  reset() { _state = defaultState(); save(_state); }
};

// Character image URLs
export const CHARS = {
  femme: 'https://vtelpopqybfytrgzkomj.supabase.co/storage/v1/object/public/game-assets/public/6ef0631a-e71e-4a06-99ec-528e01c42a24/25006c01-d355-4d66-979e-036e92b0550d/77f3b8e2-1b66-419b-8466-111ad1c440cd.png',
  tomboy: 'https://vtelpopqybfytrgzkomj.supabase.co/storage/v1/object/public/game-assets/public/6ef0631a-e71e-4a06-99ec-528e01c42a24/25006c01-d355-4d66-979e-036e92b0550d/66794eaf-c3d5-4808-9664-852348a028ea.png',
  cat: 'https://vtelpopqybfytrgzkomj.supabase.co/storage/v1/object/public/game-assets/public/6ef0631a-e71e-4a06-99ec-528e01c42a24/25006c01-d355-4d66-979e-036e92b0550d/e382a1fa-664a-4fed-9d18-dca8010c05c6.png',
  gardenBg: 'https://vtelpopqybfytrgzkomj.supabase.co/storage/v1/object/public/game-assets/public/6ef0631a-e71e-4a06-99ec-528e01c42a24/25006c01-d355-4d66-979e-036e92b0550d/02bdb182-52c0-435f-b4c6-50507d9bba34.png',
  nightBg: 'https://vtelpopqybfytrgzkomj.supabase.co/storage/v1/object/public/game-assets/public/6ef0631a-e71e-4a06-99ec-528e01c42a24/25006c01-d355-4d66-979e-036e92b0550d/67ec5d1d-c857-439f-8eea-84740cf23e9a.png'
};

export const MOODS = [
  { mood: 'happy', emoji: '☀️', label: 'Happy', color: '#FFD700', world: 'Sunshine fills the world' },
  { mood: 'calm', emoji: '🌿', label: 'Calm', color: '#4CAF50', world: 'Lavender grows everywhere' },
  { mood: 'excited', emoji: '🌻', label: 'Excited', color: '#FF9800', world: 'Sunflowers burst into bloom' },
  { mood: 'in_love', emoji: '🦋', label: 'In Love', color: '#FF6B9D', world: 'Fireflies dance in the air' },
  { mood: 'tired', emoji: '🌙', label: 'Tired', color: '#9C88FF', world: 'Dusk settles peacefully' },
  { mood: 'sad', emoji: '🌧️', label: 'Sad', color: '#5C9CD4', world: 'Gentle rain nourishes the earth' },
  { mood: 'anxious', emoji: '🌀', label: 'Anxious', color: '#78909C', world: 'Wind stirs the leaves' }
];

export const QUESTS = [
  { id: 'q1', text: 'Send a photo of something blue', emoji: '💙', reward: 'New outfit style', xp: 30 },
  { id: 'q2', text: 'Describe your weather in one word', emoji: '☁️', reward: 'Garden plant unlock', xp: 20 },
  { id: 'q3', text: 'Pick a song for each other', emoji: '🎵', reward: 'Music player unlock', xp: 25 },
  { id: 'q4', text: 'Share one thing you\'re grateful for today', emoji: '🙏', reward: 'Creature gift', xp: 35 },
  { id: 'q5', text: 'Tell your partner your favorite memory together', emoji: '📸', reward: 'Memory jar item', xp: 40 },
  { id: 'q6', text: 'Send a compliment right now', emoji: '💌', reward: 'Bonus garden boost', xp: 25 },
  { id: 'q7', text: 'Draw something silly (5 seconds)', emoji: '🎨', reward: 'Mini-game unlock', xp: 30 },
  { id: 'q8', text: 'Share your mood with an emoji chain', emoji: '😊', reward: 'World color theme', xp: 15 },
];
